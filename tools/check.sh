#!/bin/sh
# Every mechanical gate this repo has, in one command. A working copy, the
# pre-commit hook and CI all run this same script, so none of the three can come
# to disagree about what passing means.
set -eu

tools="$(dirname "$0")"
# The checks over the skills and the tree, and the stand-in for `gh` the eval cases
# of the pull request skills run against.
crates="skill-check fake-gh"

if ! command -v cargo >/dev/null 2>&1; then
    echo "check: cargo is not on PATH, so nothing was checked." >&2
    echo "The version comes from .tool-versions, which asdf resolves in a shell" >&2
    echo "started in this directory. A git client launched outside such a shell" >&2
    echo "may not see it." >&2
    exit 1
fi

for crate in $crates; do
    manifest="$tools/$crate/Cargo.toml"

    echo "==> $crate: formatting"
    cargo fmt --manifest-path "$manifest" --check

    echo "==> $crate: lints"
    cargo clippy --locked --manifest-path "$manifest" --all-targets -- -D warnings

    echo "==> $crate: tests"
    cargo test --locked --manifest-path "$manifest"
done

# The scripts some skills ship, written in TypeScript and run by Node as they are,
# since Node strips the types itself. Node checks no type, so tsc does it here.
root="$tools/.."

if ! command -v node >/dev/null 2>&1; then
    echo "check: node is not on PATH, so the skills' scripts were not checked." >&2
    echo "The version comes from .tool-versions, as for cargo above." >&2
    exit 1
fi

if [ ! -x "$root/node_modules/.bin/tsc" ]; then
    echo "check: TypeScript is not installed. Run \`npm ci\` at the repo root." >&2
    exit 1
fi

echo "==> skill scripts: types"
"$root/node_modules/.bin/tsc" -p "$root"

# node --test passes on a pattern matching no file, which would hide a moved suite.
if [ -z "$(find "$root/tools/script-tests" -name '*.test.ts' 2>/dev/null)" ]; then
    echo "check: no test of the skills' scripts under tools/script-tests/." >&2
    exit 1
fi

echo "==> skill scripts: tests"
node --test "$root/tools/script-tests/**/*.test.ts"
