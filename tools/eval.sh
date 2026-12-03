#!/bin/sh
# The one way to run a skill's eval cases through `claude plugin eval`.
#
#   tools/eval.sh <skill> [options]
#
# Options after the skill reach the command as they are, and a single-valued one given
# there overrides the default set here, such as `--model haiku --runs 1 --case <glob>`
# while a case is being written.
set -eu

if [ $# -lt 1 ]; then
    echo "usage: tools/eval.sh <skill> [options]" >&2
    exit 64
fi
skill="$1"
shift

repo="$(cd "$(dirname "$0")/.." && pwd -P)"

# Every run gets a temporary home, where the asdf shims cannot find their installs and
# cargo exits 126. Resolved at launch from the repo, where .tool-versions applies, so
# no machine-local path is written down.
if ! cargo="$(cd "$repo" && asdf which cargo 2>/dev/null)"; then
    echo "eval: asdf could not resolve cargo for this repo, so nothing was run." >&2
    echo "The Rust version comes from .tool-versions, which asdf has to have installed." >&2
    exit 1
fi
toolchain="$(dirname "$(dirname "$cargo")")"
# The same holds for node, which runs the scripts a skill ships, such as the check
# `planning-cards` makes of its plan.
if ! node="$(cd "$repo" && asdf which node 2>/dev/null)"; then
    echo "eval: asdf could not resolve node for this repo, so nothing was run." >&2
    echo "The Node version comes from .tool-versions, which asdf has to have installed." >&2
    exit 1
fi
# The sandbox Bash runs in cannot read the home, except the directories on PATH. rustc
# loads its own library from lib/, so lib/ goes on PATH too, or nothing compiles.
PATH="$(dirname "$node"):$toolchain/bin:$toolchain/lib:$PATH"
# What runs in place of `gh` and of Apple's `git`, in a directory git ignores here, put
# first on PATH. Here rather than in the copy below, since the sandbox skips an executable
# whose directory sits in a temporary one, or anywhere outside the home.
bin="$repo/evals/results/.bin"
mkdir -p "$bin"

# The stand-in for `gh` the pull request suites run against, so no real `gh` answers in
# its place. Copied under its own name, since a run that sees `fake-gh` in the path of
# the `gh` it calls takes itself to be in a test and stops.
cargo build --quiet --locked --manifest-path "$repo/tools/fake-gh/Cargo.toml"
cp "$repo/tools/fake-gh/target/debug/gh" "$bin/gh"

# Apple's /usr/bin/git is a shim that asks xcrun for the real git, and xcrun needs a
# cache the sandbox denies, so every git command exits 72. The real git runs, but the
# sandbox skips its directory, being outside the home: three scripts hand each command
# to it. git push runs the other two by name.
if [ "$(command -v git)" = /usr/bin/git ] &&
    developer="$(xcode-select -p 2>/dev/null)" && [ -x "$developer/usr/bin/git" ]; then
    for command in git git-receive-pack git-upload-pack; do
        printf '#!/bin/sh\nexec "%s" "$@"\n' "$developer/usr/bin/$command" >"$bin/$command"
        chmod +x "$bin/$command"
    done
fi
PATH="$bin:$PATH"
export PATH

# The command refuses a plugin holding a file with two names, which cargo's build output
# is full of. So it evaluates a copy of what git sees, uncommitted edits included, and
# the results come back here. The copy follows symbolic links, since the command wants a
# case's `mocks` to be a real directory, and the cases sharing one mock link it.
copy="$(cd "$(mktemp -d)" && pwd -P)"
trap 'rm -rf "$copy"' EXIT
(
    cd "$repo"
    git ls-files -z --cached --others --exclude-standard |
        xargs -0 sh -c 'for f; do [ ! -e "$f" ] || printf "%s\0" "$f"; done' sh |
        tar -h --null -T - -cf - |
        tar -xf - -C "$copy"
)
# A later-turn case resumes a recorded conversation, where the loaded skill names its
# directory `<plugin-root>`, and that directory is now the copy.
find "$copy/evals" -name history.jsonl | while IFS= read -r history; do
    sed "s|<plugin-root>|$copy|g" "$history" >"$history.new"
    mv "$history.new" "$history"
done
# A case may load a plugin installed on this machine beside the one under test, such as
# a skill `writing-cards` follows where it is installed, by naming
# `.eval-plugins/<plugin-name>` in its `plugins`. The command loads plugins from inside
# the one under test only, so the installed copy goes into the copy evaluated, at the
# version this machine runs, and nothing of it is committed here.
installed="$HOME/.claude/plugins/installed_plugins.json"
grep -rhoE '\.eval-plugins/[A-Za-z0-9_-]+' "$copy/evals/$skill" 2>/dev/null |
    sort -u | while IFS= read -r wanted; do
    name="${wanted#.eval-plugins/}"
    path="$(jq -r --arg name "$name" \
        '.plugins | to_entries[] | select(.key | startswith($name + "@")) | .value[0].installPath' \
        "$installed" 2>/dev/null | head -n 1)"
    if [ -z "$path" ] || [ ! -d "$path" ]; then
        echo "eval: plugin $name is not installed, so the cases loading it fail to load." >&2
        continue
    fi
    mkdir -p "$copy/.eval-plugins"
    cp -R "$path" "$copy/.eval-plugins/$name"
done
results="$repo/evals/results/$(date -u +%Y-%m-%dT%H-%M-%SZ)"

# The target comes first: --allow-tools and --tag take several values, and would read
# a target placed after them as one more. No exec, so the trap removes the copy. Read
# is granted on the copy because a skill's reference files sit there, outside the
# workspace, where a run refuses it. Read is granted on each run's temporary directory
# too, where a skill keeps what it writes outside the working tree, since a command
# naming a file there, such as `gh pr edit --body-file`, is refused otherwise. Agent is
# granted because a skill may dispatch a reviewer, as `addressing-pull-request-reviews`
# does before publishing. Read and Edit are granted on the collected reviews under each
# run's home, where `walking-through-and-reviewing-pull-requests` keeps the review it
# builds, Read, Edit and Write on the team's settings `writing-cards` notes there, and
# on the settings and working files `planning-cards` keeps there; outside the
# workspace, a run refuses them otherwise. `find` and `jq` are granted because
# `reviewing-pull-requests` names them, to look for the repo's docs and to read what
# `gh` answers, and `node`, `mkdir` and `rm` because `planning-cards` runs its check with
# the first, makes the folder of its drawn diagrams with the second, and deletes its
# working file with the third once the plan is published. Its diagrams are not drawn in
# a run: Mermaid's tool drives Chrome, which the sandbox stops at launch. --keep-temp leaves each run's
# directory under /private/tmp/e-*, its workspace and trace included, since a grader's failure is explained only by reading
# what the run wrote, and a run cleaned up has to be paid for again; macOS clears it.
run_home='//private/tmp/e-*/home'
collected="$run_home/.local/state/reviews/**"
settings="$run_home/.local/state/writing-cards/**"
planning="$run_home/.local/state/planning-cards/**"
claude plugin eval "$copy" \
    --output-dir "$results" \
    --report "$results/report.html" \
    --no-publish \
    --keep-temp \
    --scaffold \
    --trust-plugin \
    --model opus \
    --judge-model sonnet \
    --max-cost-usd 16 \
    --allow-tools Edit Write Agent 'Bash(cargo:*)' 'Bash(git:*)' 'Bash(gh:*)' 'Bash(find:*)' 'Bash(jq:*)' 'Bash(node:*)' 'Bash(mkdir:*)' 'Bash(rm:*)' "Read(/$copy/**)" 'Read(//private/tmp/e-*/tmp/**)' "Read($collected)" "Edit($collected)" "Read($settings)" "Edit($settings)" "Write($settings)" "Read($planning)" "Edit($planning)" "Write($planning)" \
    --tag "$skill" \
    "$@"
