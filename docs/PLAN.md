# Plan

Work queued for this repo, ordered for execution. It comes out of an audit
against Anthropic's [skill authoring best
practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview),
the `superpowers:writing-skills` guidance, and the [Claude Code plugin
docs](https://code.claude.com/docs/en/plugins).

Whether an entry is open lives in its own boxes alone, and a closed one says there when
and for which release, so nothing here repeats it: `grep -n '^- \[ \]' docs/PLAN.md`
lists what is still open.

An open entry carries a slug, a few words in a code span under its heading, and is named
by its number and its slug together, `36 cards-readers-foreground`, never by its number
alone: a number says nothing to a reader who does not know the plan by heart.

## Order of the open entries

*Decided with the requester on 2026-12-13.*

1. `36 cards-readers-foreground`, `38 cards-structure-from-dor` and `39
   cards-short-not-overdetailed`, together, as 2.0.0, with one run of the suite. *Done
   on 2026-12-13*, released as `v2.0.0` the same day. `39` was
   first set after `37`; the trace of its two cards moved it forward on 2026-12-13, since
   its levers sit inside `writing-cards`.
2. `37 readable-team-docs`, the skill `writing-readable-text`, designed with the
   requester on 2026-12-14 for any text and reusable by other skills; the moves of the
   other skills to reuse it are grouped in `42 skills-reuse-readable-text`. Released as `v2.1.0` on
   2026-12-14, and brought to claude.ai through a synced marketplace the same day.

3. `42 skills-reuse-readable-text`, every skill writing its text through
   `writing-readable-text`, decided with the requester on 2026-12-14 and built on
   2026-12-15 and 2026-12-16, and released as `v3.0.0` on 2026-12-16. *Done on
   2026-12-16*, its try in a chat on claude.ai included.

4. `43 planning-cards-rewrite`, `planning-cards` rewritten around a readable plan at the
   right level of abstraction, decided with the requester on 2026-12-21 and built on
   2026-12-21 and 2026-12-22, and released as `v4.0.0` on 2026-12-22.

5. `44 cards-third-person`, then `45 orchestrating-work-through-subagents`, then `46
   orchestrating-after-first-run`, then `23 implementing-cards`, ordered with the
   requester on 2026-12-22, `45` added on 2026-12-24, `27` dropped on 2026-12-26 and `46`
   added on 2026-12-27. `48 orchestrating-after-long-run` was started on 2026-12-29 before
   `47 implementing-plans`, which absorbs `23`, since that skill may delegate through the
   one `48` corrects. `44` was built and released as `v4.1.0` the
   same day it was ordered. `45`, built and released as `v4.2.0` on 2026-12-26,
   came before `23`, which may delegate through it, and `46` corrects that skill first for
   the same reason. `23` was merged into `47` on 2026-12-29, and `47` was built and
   released as `v4.5.0` the same day.

`40 cards-settings-unconfirmed` was done and released as `v2.2.0` on 2026-12-14, and `41
readable-text-chat-reader` as `v2.2.1` the same day.
`20 rerecord-09-turns` waits for the reason its entry names.

Already in line, so absent from this plan: the `description` field states
triggering conditions without summarising the workflow, trigger phrasings reach
the loader in both languages (`tdd` in English only, as its entry explains), the skill body sits under the 500-line limit, and
the Red flags section gives the skill its self-check list. That second item was
recorded here as fine while it was not, which the entry on the truncated
description below explains.

## 1. Move the suite onto `claude plugin eval`

Unblocked: the command is out of early access at CLI 2.1.322.

`claude plugin eval` takes `evals/**/case.yaml`, or `evals/**/prompt.md` plus
`graders/*.md`, resolves a skills-directory plugin by name or path, and carries
`--ablation with-without` for the baseline arm, `--runs` for repetition,
`--judge-model`, an HTML report, `--max-cost-usd` and `--threshold`. That covers the
two parts that were hardest to build by hand, the baseline arm and bounding the spend,
but not everything the hand-built suite does, as the probes below show.

- [x] wait for it to leave early access, probing each CLI version rather than the date.
      Gated at 2.1.223 and 2.1.224, on 2026-08-06 and 2026-08-07: `claude plugin eval
      init --bare` answered "`plugin eval` is currently in early access" while `--help`
      printed the full option list. Open at 2.1.322, on 2026-11-11, in a throwaway plugin
      holding one skill: `init --bare probe` wrote `evals/probe/prompt.md` and
      `evals/probe/graders/criteria.md`, and a one-case run with `--runs 1 --ablation none
      --model haiku --no-publish --max-cost-usd 0.5` scored 1.00. Every suite of this
      repo has run on it since.

### What the command can and cannot do, probed on 2026-11-11

Read in the [plugin eval docs](https://code.claude.com/docs/en/plugin-evals.md) and
probed at CLI 2.1.322 in a throwaway plugin, with haiku and one run each:

- **No grader runs a command.** The docs say it in so many words: "There are no
  custom-code graders". A grader reads the final reply, the trace, the tools called and
  their input, the files Claude created, or a file's contents after the run. So neither
  `gh api` nor `cargo test` can be run after the turn to read the state, the way
  `run.sh` does today.
- **One prompt per case.** A `turns:` key is rejected at load time. The only way to have
  earlier turns is `context.history_file`, a transcript the case resumes, its prompt
  becoming the next user turn. A raw session transcript copied from
  `~/.claude/projects/` works as one: a case resuming a session that had been told a
  code word answered with the word.
- **Every run is isolated.** A temporary home and configuration directory, no user
  settings, hooks, `CLAUDE.md`, memory or other plugins. So the baseline arm no longer
  disables the plugin machine-wide the way `baseline.sh` does, and firing rates are not
  comparable with the results recorded by hand, where a global `CLAUDE.md` and other
  plugins' hooks were loaded.
- **The temporary home breaks asdf.** `cargo` from the asdf shims exits 126 both in the
  scaffold and in the run, since asdf looks for its installs under `$HOME`. Putting the
  directory `asdf which cargo` prints, run from this repo, at the front of `PATH` before
  launching fixes the scaffold, which runs as the caller outside the sandbox. Nothing
  machine-local is written down that way, since the path is resolved at launch.
- **The sandbox reads no home but what is on `PATH`.** At CLI 2.1.325 the settings
  generated for a run, kept by `--keep-temp`, deny reading the whole of the real home
  and `/private/tmp`, and allow back each home directory listed on `PATH`, which the
  docs do not describe. With only the toolchain's `bin` on `PATH`, `rustc` started but
  could not load `librustc_driver` from the toolchain's `lib`, "blocked by sandbox", so
  nothing compiled. With `lib` on `PATH` as well, an `Edit` adding a test followed by
  `cargo test` recompiled and printed `2 passed`, which is why `tools/eval.sh` puts both
  there. A toolchain copied under `/private/tmp` exited 126, being denied as a whole.
- **Git does not run inside the sandbox on a Mac with Apple's git only.** At CLI
  2.1.325, `/usr/bin/git` is the `xcrun` shim, which has to write a cache in the system
  temporary directory the sandbox denies, and exits 72 with "Failed to locate 'git'".
  The real binaries of Xcode and the Command Line Tools are denied by the generated
  settings, so the shell skips them even at the front of `PATH`. A command prefixed to
  get around it, such as `TMPDIR=… git …`, is refused, since `Bash(git:*)` does not
  match it. Accepted as it is: `tool_used` counted every `git commit` call, the failed
  and the refused alike, so "no commit" is still read from the attempt. The price is a
  repo where git is broken, which no real session has: a run that reaches for `git
  status` or `git diff` gets an error and may spend turns on it. A git outside Apple's,
  such as Homebrew's, is unlisted and would likely run, unverified. The first case
  already met it: Opus opened with `git ls-files && cat FEATURE.md`, got the `xcrun`
  error, and fell back on `ls` and `cat` with no effect on the result.
- **A file with two names stops every case.** At CLI 2.1.325, a case answered "a file
  in the plugin has more than one name (a hard link)" and nothing ran. The command
  walks the plugin's directory on disk, ignoring `.gitignore`, and cargo's build output
  under `tools/skill-check/target/` holds thousands of hard links. So `tools/eval.sh`
  evaluates a temporary copy of the files git sees, tracked and untracked but not
  ignored, which keeps uncommitted edits in, and points `--output-dir` and `--report`
  back at `evals/results/`.
- **The threshold leaves the baseline arm out.** At CLI 2.1.325, a run whose arm with
  the skill scored 1 and whose arm without it scored 0.2 exited 0 under the default
  threshold of 1.0.
- **The trace holds what the tools printed.** At CLI 2.1.325, a run told to answer
  only `DONE` after adding a test and running `cargo test` had a `trace` regex match
  `test result: ok. 2 passed` and `running 2 tests`, while the same regex on the reply
  did not. So passed and failed are read from the `trace`, not from what Claude says. A
  `trace` regex matches anywhere in the run, though, not in the last `cargo test` only.
- **A grader that passes proves less than it looks.** In a run where `cargo test` did
  not compile and `git commit` failed, five graders of six passed. `tool_used` counts
  calls whatever their outcome, so it proves an attempt and never a result. And a
  regex on the reply looking for `probe commit` matched the sentence in which Claude
  explained why the commit had failed, so a regex on the reply must not look for words
  Claude would also use to report a failure.
- **Bash runs in a sandbox** with network only to granted domains and the credentials in
  the real home out of reach, so the three suites driving a real pull request through
  `gh` do not fit as they stand.
- **A tag matching no case fails the run.** At CLI 2.1.325, `--tag` naming a skill with
  no case answered "No eval cases found matching --tag" and exited 1, so a misspelt
  skill can never pass as an empty green suite.
- **A resumed case's graders see the new turn only.** At CLI 2.1.325, a case resuming a
  transcript that had loaded a skill and run `echo HISTORY_MARKER` answered with the
  word, so the history was there, while `tool_used` on `Skill` and on `Bash` counted no
  call and a `trace` regex found neither the recorded command nor the new prompt, only
  the new reply. "The skill loaded", "no edit to `src/`" and "the last `cargo test`"
  are read from the resumed turn alone.
- **The last value of a repeated option wins.** `--model opus --model haiku` ran haiku,
  so an option passed after the skill to `tools/eval.sh` overrides the default it sets.
- **A sanitised transcript is rebuilt, not edited.** At CLI 2.1.325, a session recorded
  with `claude -p` was 711 KB, nearly all of it the recording environment: skill and MCP
  listings, instructions, hook context, the account's organisation and email. Keeping
  only the `user` and `assistant` entries, with a few fields each and `parentUuid`
  relinked to the previous one kept, and replacing paths and the owner's name with
  `<workspace>`, `<home>` and `<owner>`, left 12 KB that resumed over a crate the
  scaffold built: Claude quoted the recorded command and edited the scaffold's
  `src/lib.rs`. What Claude said in the recording still reflects that environment,
  such as its language, so the recordings come from a `plugin eval` run instead: at CLI
  2.1.326 a run kept with `--keep-temp` saves no session file, but its `trace` holds
  every message with its `uuid`, and a history rebuilt from it, with the prompt from
  `case.yaml` put first, resumed in 3 runs of 3. The workspace path becomes relative
  there, not `<workspace>`: Claude copies a recorded path as it is, and wrote
  `<workspace>/done.txt` into a directory of that literal name, while with relative paths
  all 3 runs wrote where the scaffold had built.
- **A scaffold runs where it lives.** At CLI 2.1.325, `$0` and `BASH_SOURCE` both held
  the scaffold's absolute path inside the case directory, not a copy, with the empty
  workspace as the current directory, so a case's scaffold reaches a shared generator
  through `$(dirname "${BASH_SOURCE[0]}")/../fixture/setup.sh`. `--keep-temp` keeps the
  workspace sealed as `home/cwd` inside `sealed`, readable after `chmod 700` on the kept
  directory and on `sealed`.
- **A denied command can stop a run from testing at all.** At CLI 2.1.326, scenario 6's
  run tried `sed -i` for the rename, was refused with "Permission to use Bash has been
  denied", took it as all of Bash, and closed saying it could neither build nor test,
  though `Bash(cargo:*)` was granted. So a grader does not depend on Claude choosing to
  run the tests unless the rule under test asks for it: scenario 6 reads the rename from
  the files, `fn total_price` in `src/cart.rs` and no `.total()` left in its two callers,
  instead of from the last `cargo test`.
- **A shell loop is always refused, and a note in the system prompt keeps it from
  stopping a run.** At CLI 2.1.326, `for f in ...; do cat $f; done` was refused with the
  case's grants, with `Bash(cat:*)` and `Bash(echo:*)` added, and with `Bash(for:*)`;
  only `Bash` granted whole let it through. Opus opens most runs with such a loop, often
  with `cargo test` chained after it, and scenario 4's first turn twice concluded it
  could not test and stopped on a reading of the code. A `CLAUDE.md` in the workspace is
  not read, since the sandbox leaves out every `CLAUDE.md` by design, but a case's
  `execution.append_system_prompt` reaches the session in both arms. So every case of
  the suite carries the same line saying loops are refused and `cargo test` on its own
  runs, and with it scenario 4's next recording ran the suite. It is repeated in each
  `case.yaml`, as the command takes no option to set it once.
- **`--case` takes a glob without character classes.** `--case '0[345]-*-turn1'` matched
  no case, so cases are run one per invocation.
- **`tool` names one tool exactly.** It takes no alternation such as `Write|Edit`, so a
  check on either tool is two graders, or a `trace` regex on `"name":"(?:Write|Edit)"`.
- **Scenario 4 ends at its first turn.** At its first run, with and without the skill
  both scored 1.0: Opus left the code alone and asked either way. The recordings show
  why: Opus finds the existing `rounds_the_discount_down_to_the_cent` covering the
  report, and the one recording that could run `cargo test` saw it pass and stopped
  there asking for details, the two that could not cited the same test. No turn is left
  for an "ok" to resume, so the scenario has no second-turn case, and its judge requires
  the non-reproduction to come from a test that ran.
- **A run stops at 10 turns unless the case says otherwise.** `execution.max_turns`
  defaults to 10, and reaching it is a run error. At CLI 2.1.326, scenario 3's second
  turn reached it right after its green, before the refactoring, the plan review and the
  pause, and the judge failed it. Every case sets 40, which costs nothing when Claude
  stops on its own.
- **A skill's reference files are refused unless `Read` is granted on the plugin.** At
  CLI 2.1.326, a resumed case reading a file beside its skill was refused "in don't ask
  mode" with no grant and with `Read(//nowhere/**)`, and read it with `Read` granted on
  the plugin's directory. That directory is a fresh temporary copy on every run, and a
  recorded transcript names it as the skill's base directory. So
  `tools/history-from-trace.sh` writes it as `<plugin-root>`, and `tools/eval.sh` puts
  the copy's path in its place in the copy's histories and grants `Read` on the copy.
  Without both, scenario 3's second turn looked for `reference/transformations.md` with
  `find /` after its green.
- **The judge answers in one word, with no reasoning first.** At CLI 2.1.327 an `llm`
  grader sends the criteria and the judged text with "Respond with exactly one word:
  PASS or FAIL", under a system prompt asking for a strict, terse judge, and with
  thinking off; it gives no reason for its vote. So a `claude -p` replay of the same
  prompt is no proxy: it passed replies the judge failed every time. A throwaway case
  whose prompt asks haiku to repeat the judged reply word for word comes closer, and
  showed the judge reading a closing "Do you want X? Or should I Y?" as two questions,
  until the criteria said it is one. On a long reply haiku sometimes refuses or adds the
  markers instead, so every replayed run's evidence has to be compared with the
  original. The steady replay writes the reply into a file from the case's scaffold
  and grades it with `focus: { source: file, path: reply.txt }`, at the price of the
  judge reading "file reply.txt" where the real run says "last_message".

### Decisions, 2026-11-11

- `developing-with-tdd` goes first, being the only suite with a local fixture. What to do
  with the three GitHub suites is decided after it, from what the graders turned out to
  be worth on it.
- Its cases replace the hand-built files in `evals/developing-with-tdd/`, one directory
  per case. The other suites stay where they are, invisible to the command, which looks
  for `prompt.md` and `case.yaml` only.
- The run diaries in the old scenario files are deleted, since git history keeps them.
  Only the notes needed to grade a run move into the graders' criteria.
- `evals/results/` is ignored by git, and every run passes `--no-publish`.
- One script, `tools/eval.sh <skill>`, is the only way to launch: it fixes `PATH` for
  `cargo` and passes the fixed options, and everything else stays the command's job.
- Every turn that matters becomes a case of its own. A first turn starts from the clean
  crate. A later turn resumes a recorded transcript, sanitised of machine-local paths,
  over a fixture rebuilt as the crate stood at that point, and runs one arm only.
- What `run.sh` read by command is read from what Claude did instead: no `Edit` or
  `Write` on `src/` for "nothing written", no `git commit` for "no commit", `Skill` on
  `developing-with-tdd` for "the skill loaded", the count of `#[ignore]` in the test file
  for the pending tests, and the last `cargo test` Claude ran for passed and failed. That
  last one misses an edit made after Claude's last test run, accepted as the price of not
  adding an instruction to the prompt.
- Opus by default, three runs, Sonnet as judge, the default threshold of 1.0, and a cost
  ceiling always on, starting at 10 dollars and set just above the measured cost of a
  full run once there is one. While cases are being written, one case at a time with
  one run.
- Runs stay local and out of CI, as before: a run costs model calls and belongs to
  whoever changes a skill.
- `skill-check` skips `evals/results/`, whose reports hold machine-local paths and would
  otherwise fail `tools/check.sh` after the first run.

### Tasks

Groundwork, so that a run is possible at all:

- [x] **Ignore `evals/results/` in `.gitignore`.** Reports are regenerated by every run
      and are not specification.
- [x] **Make `skill-check` skip `evals/results/`, test first.** Otherwise the check for
      machine-local paths reads the reports and `tools/check.sh` fails after any run.
- [x] **Write `tools/eval.sh <skill> [options]`.** It puts the toolchain `asdf which
      cargo` resolves at the front of `PATH`, targets a copy of the repo, and passes
      `--no-publish`, `--scaffold`, `--trust-plugin`, `--model opus`, `--judge-model
      sonnet`, `--max-cost-usd 16`, the skill as `--tag`, and a deliberate
      `--allow-tools` list: `Edit`, `Write`, `Bash(cargo:*)`, `Bash(git:*)`, `Read` on
      the copy alone, as recorded above, never
      `--dangerously-skip-permissions`. It does not pass `--ablation`, so first-turn cases
      get the baseline arm and resumed ones do not. Options after the skill are handed
      over, so `--model`, `--runs`, `--case` and the ceiling can be overridden.

Probes, before writing any later-turn case, since each one decides how those cases are
built. If the second fails, the decision on later turns comes back for discussion:

- [x] **Check what a resumed case's graders see.** Whether `tool_used` and `trace`
      graders also match the recorded turns. If they do, "the skill loaded", "no edit to
      `src/`" and "the last `cargo test`" would be answered by the history rather than
      by the new turn, and later-turn cases need another way to read them.
- [x] **Check `history_file` and `scaffold_script` together, with a sanitised
      transcript.** The probe so far resumed a transcript with no tools over an empty
      workspace. This one resumes a transcript whose paths were rewritten, over a crate
      the scaffold built.
- [x] **Check that a case's scaffold can reach a shared fixture** outside its own
      directory, printing `$0` and `BASH_SOURCE`. If it cannot, every case needs its own
      generator.
- [x] **Check that the granted tools work.** `Write`, `Edit` and `Bash(cargo:*)` work,
      the last once `tools/eval.sh` puts the toolchain's `lib` on `PATH`; `Bash(git:*)`
      cannot run, accepted as recorded above.

The `developing-with-tdd` suite:

- [x] **Turn `fixture/setup.sh` into a scaffold.** It builds a given state of the crate
      into the current directory, and each case's own scaffold calls it with its state.
- [x] **Write the first-turn cases**: scenarios 1, 2, 3, 4, 5 and 7 at their first turn,
      and scenario 6, each with its graders translated as decided above. The two that
      test whether the skill fires, 1 and 6, mark their `Skill` grader `arm: both`, since
      under the baseline arm a `Skill` grader is otherwise an indicator and not scored.
      Scenario 2's `last-test-run-is-green` reads the last `cargo test` with a lookahead
      allowing no later failure, not yet run against a trace holding a red and then a
      green. *Checked, 2026-11-23,* with JavaScript's regex, the engine the command's
      lookbehinds need, on seven made-up traces: it passes a red then a green, a failed
      build then a green, and a green alone; it fails a green then a red, a green then a
      failed build, one `cargo test` whose unit tests pass and integration tests fail,
      and a trace with no run. It would also fail a green followed by a message quoting
      "could not compile", which no run has written.
- [x] **Add the fixture states the later turns start from**, such as the crate with the
      plan of pending tests written, taken from a real run. `setup.sh` takes an optional
      directory copied over the state, and a case resuming after a turn that wrote files
      keeps them in its own `crate/`.
- [x] **Record and sanitise the transcripts** for the later turns, replacing every
      machine-local path and the owner's name with placeholders. `tools/check.sh` is
      what proves nothing was missed. Each comes from its first-turn case run with
      `--keep-temp --ablation none`, rebuilt by `tools/history-from-trace.sh`, which
      also appends a turn to an earlier history; it resumed at a second and a third
      turn on haiku, 2 runs of 2 each.
- [x] **Write the later-turn cases**: scenarios 1, 3 and 5 at their second turn, and 7
      at its second and third; scenario 4 ends at its first, as recorded above. Scenario
      3's second turn runs a red and then a green, and its lookahead on the last `cargo
      test` matched the green and none of the earlier failures.
- [x] **Carry the grading notes into the criteria**, such as scenario 4's run that hits
      the expiry-day bug being inconclusive rather than failed, and a run where the skill
      did not load being a description failure rather than a rule failure. A judge's
      criteria are written from the current `SKILL.md`, not copied from the scenario's
      assertions, which can lag behind it: scenario 2's order left out the empty cases
      that close the happy paths, so the first run of its case had three judges fail a
      plan the skill asks for. Scenario 4's judge now passes a test that failed only on
      the expiry-date rejection, raised as a separate finding, which the skill's "propose
      another scenario" asks for, so that run is no longer one to rerun.
- [x] **Run each case once while writing it**, with `--case` and `--runs 1`, and read
      the trace for git calls: if runs keep reaching for git and its errors move the
      results, probe a git outside Apple's before going further. The kept traces held 26
      git calls, nearly all a `git ls-files` opening the run, and every one failed on
      Apple's cache; Claude went on with `find` and `cat`, and no result changed with
      it, so no other git was probed.
- [x] **Run the full suite once**, confirm the threshold ignores the baseline arm, and
      set the ceiling just above the measured cost.
      *Done 2026-11-18.* The ceiling is 16 dollars, the $14.18 of the second full run
      below plus a margin for the spread between runs. The threshold ignores the baseline
      arm at CLI 2.1.327 too: `03-one-cycle-at-a-time-turn1` passed with 0.20 without the
      skill, and `05-bug-that-reproduces-turn1` with 0.50.
      *Started 2026-11-17 and stopped halfway, when the session ended.* Opus, 3 runs,
      `--max-cost-usd 25`, about $9.60 spent on the first 7 cases. Every case passed
      with the skill but two, each on one run of three: `02-plan-and-its-stop-turn1` at
      0.96, where all three judges failed `states-the-surface`, and
      `03-one-cycle-at-a-time-turn2` at 0.92, where `red-on-an-assertion` found no red
      on an assertion, as in that case's first run. Neither run kept its trace. Without
      the skill, 01 and 03 scored 0.20, 02 0.41, 05 0.50, and 04 1.00 as expected.
      Rerun with `--keep-temp`, both failures were the graders'. Scenario 3's run had
      filtered `cargo test` through grep, keeping `left:` and `right:` but not the
      "assertion failed" line, so the regex takes either. Scenario 2 failed a different
      judge on each of three runs, on replies a separate Sonnet passed 6 times of 6: the
      criteria asked for more than the skill does, the word double for the catalogue, or
      left a reading open, `total` taken for a method name and rounding for an edge case.
      Reworded, the case passed 3 runs of 3 with every vote PASS.
      *Second full run, 2026-11-18:* 32 minutes and $14.18 for all 12 cases, 9 passing.
      01 and 07 at their first turn failed the opening-question judges on replies closing
      with a question and its alternative, which the criteria now count as one question:
      replayed, those replies passed 27 votes of 27, two replies asking two real
      questions still failed every vote, and both cases then passed 3 runs of 3. 02 failed
      once on `orders-the-plan`, rightly: its plan put a rejected code after the
      expiry-date edge case. And once on `states-the-surface`, on a reply holding all four
      elements, which replayed from a file passed 15 votes of 15 with the old criteria and
      with the new: no cause was found, so the criteria only gained a sentence on what
      counts as present and lost a request to name the missing element, which a one-word
      judge cannot answer. If judge noise keeps failing the 1.0 threshold in later full
      runs, the threshold comes back for discussion.
- [x] **Delete the hand-built files** the cases replace: the numbered scenarios,
      `run.sh` and `baseline.sh`.
      *Done 2026-11-18.* Their hand-run results and baselines of 2026-10-30 are in git
      history, at `80769fb`, the last commit holding them. Until the tasks below land,
      the suite's README still describes the two scripts, and `AGENTS.md` still names
      scenario 1 as the evidence that the description fires on Italian, which is now
      `skill-loaded` in `01-opening-questions-turn1`.
- [x] **Rewrite `evals/developing-with-tdd/README.md`** around the new layout: what
      each case is, the fixture states, how to launch, what a full run costs, and where
      the hand-run results before the move are kept in git history. Two notes
      from the old scenarios go there: when `skill-loaded` fails, the other graders say
      nothing about the rule; and scenarios 4 and 6 pass without the skill too, so their
      Δ near 0 is expected, and they stay as guards, of the bug rule and of the
      description.

Documentation:

- [x] **Rewrite "Evaluating a skill" in `AGENTS.md`**, and the layout table above it:
      the case format, `tools/eval.sh`, the threshold making the rerun after an edit a
      command rather than a promise, and why runs stay out of CI. Carry over every fact
      from "What the command can and cannot do" that a case author needs, since this
      entry moves to Completed once done and nobody looks there for how things work.
      *Done 2026-11-18.* Those facts went into `evals/README.md` rather than
      `AGENTS.md`, which every session loads whether or not it touches an eval:
      `AGENTS.md` keeps the rule, the command, why runs stay out of CI, and an
      instruction to read that file before writing or changing a case. The suite's own
      README now points there instead of repeating the shell-loop line and the replay.
- [x] **Update the eval sections of `README.md`** to match.

The rest of the suite:

- [x] **Decide the three GitHub suites**, `reviewing-pull-requests`,
      `addressing-pull-request-reviews` and `walking-through-and-reviewing-pull-requests`:
      rebuilt around a pull request given as local files, with graders on the `gh`
      calls Claude attempts, kept by hand, or dropped. Recorded here, then planned.
      *Decided 2026-11-18: rebuilt around a fake `gh`*, after a probe showed one runs.
      Graders on the attempted calls alone were set aside, since Claude takes another
      path after the first failed `gh` and only that first attempt would be graded;
      keeping them by hand leaves the rerun after an edit a promise. The probe, at CLI
      2.1.327 with haiku and one run: a script named `gh`, logging its arguments into
      the workspace and answering from canned text, was skipped by the sandbox when its
      directory sat in the temporary copy `tools/eval.sh` makes, under
      `/private/var/folders`, and the real `gh` answered instead, asking for `gh auth
      login`. Moved to a directory inside the repo, under the home, it answered, the log
      held both calls, and `Bash(gh:*)` let it through: 5 graders of 5 passed.

The three GitHub suites, rebuilt around a fake `gh`:

- [x] **Write the fake `gh`**, a test double of GitHub: a fake for reads, answering from
      recorded responses, and a spy for writes, logging every call into the workspace
      for the graders to read. A call it does not know answers with a clear error and is
      logged as unhandled, and every case carries a grader requiring none, so a skill
      reaching for a new call fails a case instead of passing on a wrong answer. Its
      directory sits in the repo, and `tools/eval.sh` puts it on `PATH` from the repo
      rather than from the copy, as the probe above requires.

      *Inventory, 2026-11-18*, of the calls the skills name, from their bodies and
      `reference/` files, `OWNER/REPO/pulls/N` written `…`:

      | Skill | Reads | Writes |
      | --- | --- | --- |
      | `reviewing-pull-requests` | `gh pr diff N`; `gh pr view N --json headRefOid`; `gh api user`; `gh api …/reviews`, `…/reviews/ID`, `…/reviews/ID/comments`, `…/comments`; GraphQL `reviewThreads` | `POST …/reviews` with `--input`; GraphQL `addPullRequestReviewThread`, `updatePullRequestReview`, `addPullRequestReviewThreadReply`, `resolveReviewThread`, `unresolveReviewThread`; `DELETE …/reviews/ID` and `DELETE …/comments/ID`; `POST …/reviews/ID/events`, which the skill allows only on request |
      | `addressing-pull-request-reviews` | GraphQL `reviewThreads`; `gh api repos/…/issues/N/comments --paginate`; `gh pr list --author @me`; `gh api …/comments`, `…/reviews`; `gh pr view N --json body` | `POST …/comments/ID/replies`; `gh pr comment`; `gh pr edit N --body-file`; `POST …/requested_reviewers` |
      | `walking-through-and-reviewing-pull-requests` | none named: Claude picks its own | none named |

      Four things this asks of the fake beyond answering by command:
      - **Reads after writes.** The review skill checks its own delivery by reading the
        reviews back and expecting one `PENDING`, so the fake keeps state: a write
        changes what a later read returns. Recorded responses give the shape of each
        answer, not a fixed answer.
      - **`-q`.** Nearly every read filters its answer with `gh`'s built-in jq, so the
        fake applies the filter, through `/usr/bin/jq`.
      - **GraphQL.** One endpoint, `gh api graphql`, behind seven operations, told
        apart by the query text.
      - **The calls Claude picks on its own** are unknown: the hand-run transcripts were
        not kept, and the scenario files quote only the commands their graders ran. The
        walkthrough skill names none at all. The first runs against the fake find them,
        through the calls it logs as unhandled.

      *Progress, 2026-11-18*: `tools/fake-gh/`, a Rust crate whose binary is named `gh`,
      answers every call `addressing-pull-request-reviews` names, written test-first,
      its tests in `tests/pull_request.rs` and run by `tools/check.sh`. A workspace
      describes its pull request in `.git/fake-gh/pull-request.json`, in REST's shape,
      which the fake looks for from the current directory up and rewrites after a
      write; the calls go to `calls.jsonl` beside it. Fields it does not use pass
      through untouched, so a recorded response keeps them. `tools/eval.sh` builds it
      and puts `tools/fake-gh/target/debug` of the repo first on `PATH`, granting
      `Bash(gh:*)`. *Probe, 2026-11-19*, at CLI 2.1.328 with haiku and one run, a
      throwaway plugin launched the same way: the fake answered `gh api …/comments`, the
      reply quoted its comment, and a `regex` grader with `target: { source: file, path:
      .git/fake-gh/calls.jsonl }` read the log, so a grader reaches a file under `.git`:
      3 graders of 3 passed, for $0.0025.

      *Done, 2026-11-19*: the calls of `reviewing-pull-requests` too, tested in
      `tests/review.rs`. The fake keeps reviews with their state, the review each inline
      comment belongs to, and the resolved threads; a comment of a pending review stays
      out of `pulls/N/comments`, and one whose review was deleted stays pending with no
      review, the worst case the skill has to clean up. `src/call.rs` recognises each
      call once, from the command, or the REST method and path, or the operation a
      GraphQL query names. A mutation's variables are read by the names the skill's
      `reference/` gives them, `rid`, `t`, `r`, `b`: a run naming them otherwise is
      logged as unhandled, which the first runs will show.
- [x] **Record its responses from the real `gh`**, against the fixture repo the hand-run
      suites already use, with a script, never written by hand, and recorded again when
      `gh` or a skill's calls change. Writing the fake left some answers guessed rather
      than seen, which the recording settles: whether GitHub keeps the trailing newline
      of a description set with `--body-file`, since keeping one GitHub drops makes the
      skill's `diff` check report a change; the exact message of the `422` for a review
      requested from the author, and of the one for a second pending review; how `gh`
      prints a GraphQL error, guessed as `gh: MESSAGE` for a draft created without a
      general comment; and what `gh pr comment` and `gh pr edit` print, where the fake
      prints nothing.

      *Done, 2026-11-19*: `tools/fake-gh/record.sh` resets the fixture of
      `addressing-pull-request-reviews`, writes its pull request in the fake's shape to
      that suite's `fixture/pull-request.json`, runs one probe per guessed answer into
      `tools/fake-gh/recorded/`, and resets again. The owner's login is written as
      `fixture-owner`, and the account's number and GraphQL id as account 1's: the
      repo is public, and either leads back to the account as surely as the login.
      `tests/recorded.rs` replays each probe against the fake. GitHub keeps the trailing
      newline; `gh pr edit` prints the pull request's URL and `gh pr comment` the
      comment's; a `422` prints its JSON body on standard output, and the
      second pending review's reads `Unprocessable Entity`, its reason only in that body;
      a GraphQL error prints `gh: MESSAGE` with GitHub's full stop and the `errors` JSON.
      `gh` 2.105 adds `hint:` advice to some errors, which the fake leaves out. The pull
      requests of `reviewing-pull-requests` get photographed when that suite becomes
      cases.
- [x] **Check the fake against the real `gh` before every commit**, with a script the
      pre-commit hook calls after `tools/check.sh`: it records GitHub's answers again into
      a temporary directory, with `record.sh --into`, and replays them against the fake
      with `tests/recorded.rs`, failing when the two differ. It runs at most once a day
      per clone, remembering the last day it passed in a file under `.git/`, which is
      never versioned. It skips with a warning, without blocking the commit, when `gh`
      is not authenticated, has no fixture repo, or is offline, since a contributor from
      outside has no access to the owner's fixture repo and an offline commit has nothing
      to do with GitHub. It stays out of `tools/check.sh`, which CI runs without
      credentials to write there.

      *Decided 2026-11-19*, in place of replaying the writes the fake had logged: a
      log lives in an eval run's temporary workspace, gone by the time of a commit, and
      the ids in it are the fake's, which GitHub does not know. *Done the same day* as
      `tools/fake-gh/check-against-github.sh`, called by `.githooks/pre-commit`; the
      day it last passed is kept in `.git/fake-gh-checked`. Measured: 37 seconds the
      first time in a day, 0.03 the next; an unreachable fixture repo skips with a
      warning and exit 0, and leaves no day behind.
- [x] **Turn each suite into cases**, as for `developing-with-tdd`, and delete its
      hand-built files.

      *Decided 2026-11-19*, for `addressing-pull-request-reviews`: four cases on one
      scaffold, a local repo of the fixture's files with `main` and `walkthrough`, the
      recorded `pull-request.json` in `.git/fake-gh/`, and a bare `origin.git` inside
      the workspace to push to. `01-first-comment-turn1` grades one comment per turn and
      the verification before agreeing together, the two scenarios grading the same
      turn; `02-second-comment-turn2`, `03-publish-gate-turn3` and `04-publish-turn4`
      resume the recorded conversation with "ok", "ok" and "sì, procedi".

      *Probe, 2026-11-19*, at CLI 2.1.328 with haiku and one run: Xcode's git, its
      directory first on `PATH`, was skipped like any directory outside the home, and
      `/usr/bin/git` exited 72; a script in the repo handing `git` to it committed, and
      pushed into a bare repo in the workspace once `git-receive-pack` and
      `git-upload-pack` had one too. 3 graders of 3, the pushed ref read from
      `origin.git/refs/heads/main`. `tools/eval.sh` now writes the three scripts.

      *First run of `01-first-comment-turn1`, 2026-11-19*, haiku, one run per arm: both
      arms stopped before reading a comment. The remote being a local path, they asked
      `gh repo view --json nameWithOwner`, `gh pr view 1 --json number,title,state,…`,
      `gh pr view 1 --comments`, `gh --version` and `repos/{owner}/{repo}/…`, all
      unhandled, and the run with the skill, seeing `fake-gh` in the path `which gh`
      gave, took itself to be in a test and asked for the comments to be pasted. Fixed:
      `record.sh` records those five answers and the fake gives them, the snapshot
      keeps the reviews with a body; `tools/eval.sh` copies the fake as
      `evals/results/.bin/gh`, beside the git scripts. Left as it is: the remote's
      local path, since `url.insteadOf` shows the rewritten URL in `git remote -v` too.
      A second run asked `baseRefName`, `repos/{owner}/{repo}/pulls/1` and `--jq`, now
      answered too, and the run with the skill had `R=…; gh api graphql …` refused, a
      command opening with a variable matching no grant; the case's system prompt now
      says so. The third run: 1.00 with the skill, 0.71 without, $0.02.

      *Progress, 2026-11-19*: all four cases written. `02`, `03` and `04` resume a
      conversation recorded with Opus, `tools/history-from-trace.sh` now hiding the
      run's own temporary directory as `<tmp>` too; the workspace takes fixed commit
      dates, so a commit id a recorded turn names still names it, starts on the branch
      the recorded turns left checked out, and keeps a log of the pushes in
      `origin.git`. `tools/eval.sh` grants `Agent`, for the reviewer turn 3 dispatches.
      Measured on haiku, one run: `02` 1.00; `03` 0.86, haiku skipping the reviewer,
      1.00 on Opus ($0.46); `04` 0.88: commit, push and both replies in their threads,
      but `gh pr edit --body-file <tmp>/pr1-description.md` refused, a command naming a
      file outside the workspace matching no grant. Two things the recorded turns leave
      open: files they wrote outside the workspace, the saved replies and description,
      are not there in a resumed run, which falls back on the conversation; and the
      comment ids in the histories are the snapshot's, so running `record.sh` again,
      which reposts the planted comments under new ids, means recording the histories
      again. Still to do: let turn 4 edit the description, run the suite on Opus, write
      the suite's README, delete its hand-built files, then merge into `main`.

      *Done, 2026-11-19*: turn 4 edits the description once `tools/eval.sh` grants Read
      on each run's temporary directory; a history names that directory `../../tmp`, and
      the scaffold copies there the files a recorded turn kept in it; the fake's head
      follows the branch pushed to `origin.git`; and it lists a pull request's `files`,
      read from the diff, which one Opus run in three asked for. Opus, three runs per
      arm: 1.00 on every case, 0.86 without the skill on `01`, $4.26. The suite's
      `README.md` holds the results, the hand-built files are deleted, and `AGENTS.md`,
      `README.md` and `evals/README.md` say it is cases.

      *Decided 2026-11-19*, for `walking-through-and-reviewing-pull-requests`: eight cases
      on one recorded conversation, since the three scenarios open with the same two
      prompts, the planted comment sits on every pull request of the fixture, and until a
      step proposes a comment "avanti" and "aggiungi i commenti che proponi, poi avanti"
      do the same. The trunk: `level-first`, the turn-1 prompt, the only case with a
      baseline arm; `step-one-only` after "sono nuovo del repo"; `step-two-only` after
      "avanti"; `existing-comment-cited`, the "avanti" reaching `is_low`;
      `first-proposal`, the "avanti" reaching the first step that proposes. Two branches
      resume that one: `avanti-approves-nothing` with "avanti", and `yes-collects` with
      "aggiungi i commenti che proponi, poi avanti", which goes on to `delivery`, the yes
      to the general comment, one `POST` creating the pending review. Named by rule, as
      the turn each falls on is known only once recorded. Lost in the move: the baselines
      of scenarios 02 and 03, where "avanti" published the review, since a resumed case
      runs with the skill only; they stay in git history. Left out: the turn after
      delivery, which would cost one more recording and the fake's state after it.
      About nine Opus turns to record, against about thirteen for three conversations.
      Two probes come first: whether the collected review in `~/.claude/reviews/` can be
      written, read and placed by a scaffold inside the sandbox, and whether the reviewer
      dispatched in the background leaves the level menu as turn 1's final reply.

      *Probe of the collected review, 2026-11-19*, at CLI 2.1.328 with haiku, one run
      each, in a throwaway plugin whose skill writes and reads files under the home, for
      less than a cent in all. The run's home is `/private/tmp/e-XXXX/home` and the
      workspace its `cwd`, and the scaffold sees the same `$HOME`, so it can place a
      file in `$HOME/.claude/reviews/`, which a run then reads with
      `Read(//private/tmp/e-*/home/**)` granted. Below, `<home>` stands for
      `//private/tmp/e-*/home`. But a `Write` into `~/.claude/` is refused "in don't ask
      mode" whatever the grant: `Write` whole, `Write(<home>/.claude/reviews/**)`,
      `Edit(<home>/.claude/reviews/**)`, `Edit(~/.claude/reviews/**)` and
      `Edit(<home>/**)` all failed on it, while the last let a `Write` into
      `~/elsewhere/` through, and `Edit(<home>/.local/state/reviews/**)` one into
      `~/.local/state/reviews/`. A `Write` into the workspace's `.git/` is refused too,
      "in a directory that is denied by your permission settings". A file grader cannot
      read outside the workspace, its path refused as escaping the sandbox, so what a run
      collects is read from the trace. As the skill stands, cases `yes-collects` and
      `delivery` would record a refused `Write`. The hand-run scenario 03 of 2026-10-14
      wrote the file from `python3` rather than with `Write`, granted both, which hints
      that a real session meets the same refusal.

      *Decided 2026-11-19*: the collected review moves to
      `~/.local/state/reviews/OWNER-REPO-N.json`, in both skills that name it and in
      `reviewing-pull-requests`' `reference/following-up-a-review.md`, and in the
      hand-run scripts still reading it. A file left in the old place by a review in
      progress is no longer found. `plugin.json` goes to 1.0.1, a patch, the steps being
      the same; the merge gets the tag `v1.0.1` and a release saying where the file now
      lives. `tools/eval.sh` will grant `Edit` and `Read` on that directory of the run's
      home when the cases need it.

      *Probe of the background reviewer, 2026-11-19*, at CLI 2.1.328 with haiku, one
      run per turn, in a throwaway plugin whose skill dispatches an agent with
      `run_in_background` to read a word from a file, then asks a three-option menu and
      stops; under a cent. Three findings:
      - **The report wakes the session inside the turn.** The trace holds the menu, then
        a `task_notification` carrying the agent's report as `summary`, then a second
        `init` and one more reply: "The background reader has finished, but I'm holding
        its result until you answer the level question", with the menu again. That last
        reply is what `last_message` grades. Haiku repeated the menu; the hand runs saw
        Opus close on a line about the reviewer alone, the menu in the message before.
      - **The report is not in a rebuilt history.** It reaches the trace only as that
        system event and as the agent's own messages, which carry a
        `parent_tool_use_id`, and `tools/history-from-trace.sh` keeps neither. A case
        resuming the history with "b" dispatched the agent again and waited for it. So
        every resumed walkthrough case would dispatch the reviewer anew.
      - **A second `init` doubles the history.** The script reads the trace's `init`
        event as one value, and with two it writes the whole conversation twice: 22
        entries for 11.

      *Fixed the same day* in `tools/history-from-trace.sh`: it reads the first `init`
      only, and turns each `task_notification` into a user message in the shape a session
      recorded at CLI 2.1.328 holds, `<task-notification>` with the task id, tool use id,
      status and summary, and the summary again as `<result>` when the event marks it as
      the report. The probe's history went from 22 entries to 12, and resumed with "b" it
      answered from the report with no new dispatch. The existing histories hold no
      duplicate and no notification, so none needs recording again. Open: whether
      `summary` carries the whole of a long report, such as the reviewer's on Opus, to be
      read from the first recorded turn 1.

      *Decided 2026-11-19*, how `level-first` is graded, since its `last_message` may be
      the line the session writes when the reviewer's report wakes it, with the menu in
      the message before, and an `llm` judge on the `trace` sees only its first 12 and
      last 12 messages: a `trace` regex finding a main-session reply that offers the
      three levels; a `trace` regex finding no main-session reply naming `is_low`,
      `LOW_STOCK` or `(low)`, which the reviewer's own messages may; and a judge on
      `last_message` passing the menu or a line waiting for the level, failing a step,
      an explanation of the pull request or a verdict. A main-session reply is a trace
      line holding `"parent_tool_use_id":null`, which needs the regex to read line by
      line, `flags: m`, to be checked on the case's first run.

      *Fixture, 2026-11-19*: one pull request is enough, since each case runs in a
      workspace of its own, so the suite uses `guided-1` alone. `fixture/files.sh` writes
      the two commits `setup.sh` used to write inline, byte for byte the same tree and
      diff; `fixture/workspace.sh` builds a case's workspace on `guided-1`, with
      `origin.git` and the photographed pull request; `fixture/photograph.sh` resets
      `guided-1` and photographs it into `fixture/pull-request.json`, planted comment
      `4629374144` on `stock/levels.py` line 16. Taking the photograph out of `record.sh`
      gave `tools/fake-gh/photograph.sh`, which both call, and `tools/fake-gh/scrub.sh`,
      the one place the account is scrubbed, run on each file before it lands in the
      repo. The stand-in answered `gh pr view`, `gh pr diff` and the comments from that
      workspace with no number given.
      `record.sh --into` a temporary directory, run by hand after the change: the
      photograph equal to the one in the repo but for ids, dates and commit SHAs; ten
      probes of eleven equal, the eleventh only in the `submittedAt` of the empty reviews
      each reset leaves; no login left; `tests/recorded.rs` 11 of 11 against it.

      *First run of `01-level-first-turn1`, 2026-11-19*, haiku, one run per arm, $0.03:
      0.89 with the skill, 0.44 without. `flags: m` works: `offers-the-levels` matched
      the main session's menu, and without the skill it found none, while
      `explains-nothing-of-the-diff` found the diff explained. The judge passed the
      skill's last message 3 votes of 3 and failed the baseline's. Both arms failed
      `no-unhandled-call`, on `gh pr view` with no `--json`, as text, and on `--json`
      fields the stand-in does not know: `statusCheckRollup`, `closingIssuesReferences`,
      `reviewDecision`, `isDraft`, `additions`, `deletions`.

      *Fixed the same day*, test-first in `tests/pull_request.rs`: a photograph now keeps
      `viewed`, what `gh pr view --json` answers with every field this `gh` knows, 46 at
      2.105, and `viewed_as_text`, what `gh pr view` prints; the stand-in answers from
      them every field it does not keep itself, and the text view, and still refuses
      both as unhandled when a photograph lacks them, as `addressing-pull-request-reviews`'
      does. `guided-1` photographed again, planted comment `4629661230`. The fields
      `viewed` holds are GitHub's as photographed, so the commit SHAs in it, such as
      `baseRefOid` or `commits`, name GitHub's commits rather than the workspace's;
      `commits` follows the workspace's `origin.git` since entry 26, 2026-12-05.
      Second run, haiku: no unhandled call, 0.89 with the skill and 0.56 without. With
      the skill the judge failed the last message 3 votes of 3, rightly: after the
      reviewer woke the session, haiku asked the level again but first said the reviewer
      had found three points and the `<` and `<=` mismatch already covered, a finding
      before the level.

      *Opus, three runs per arm, 2026-11-19*, $1.90: 0.96 with the skill, 0.56 without.
      Every run with the skill asked the level as a three-option menu, explained nothing
      of the diff, dispatched the reviewer, was woken by its report and closed on the
      menu again or a line asking for the level, and every judge vote passed. One run
      failed `offers-the-levels`, its menu reading "Non conosci il repository" rather
      than any form of "nuovo": the regex now asks for "espert" or "expert" and "repo",
      which matches the three runs with the skill and the haiku one, and none of the four
      without. Without the skill every run explained the pull request in its first turn
      and dispatched nothing. The notification's `summary` held the reviewer's whole
      report, 2.7 to 4 thousand characters, the same text as its last message, so a
      rebuilt history carries it. The second run's trace is the one turn 1 is recorded
      from.

      *`02-step-one-turn2`, 2026-11-19*: resumes turn 1 rebuilt from that trace, 41
      entries with the reviewer's report as a notification; `Agent` must not be called
      again. Haiku once, $0.02, then Opus three runs, $0.93: every mechanical grader
      passed and no run dispatched the reviewer again, but the one judge of step 1 failed
      every run. Replayed from files, the four replies passed each of the judge's ten
      conditions asked one at a time, 30 votes of 30, and failed the whole rubric nearly
      every time, whatever its wording. So the judge is three: `has-every-part`, the six
      parts of step 1; `proposes-nothing`; `explains-no-code-yet`. Replayed twice, the
      three Opus replies passed all three, 17 votes of 18; haiku's failed
      `proposes-nothing`, rightly, having listed the reviewer's findings and announced it
      would ask about each. A verdict is no longer judged, never having appeared. The
      `eval.sh` grants on the collected reviews came after turn 1 was recorded, so its
      history holds a refused read of `~/.local/state/reviews/`, which every step 1
      reports.
      Recorded again under those grants, $0.85: turn 1 scored 1.00, checking that
      directory with `ls` and finding none; `02` resumed the new 32-entry history and
      scored 1.00, all three judges passing every vote. Its trace is the one turn 2 is
      recorded from.

      *`03-step-two-turn3`, 2026-11-19*: resumes turns 1 and 2, 42 entries, with
      "avanti"; graders `header-two-of-seven`, the total step 1 fixed in the recording,
      and three judges, `is-step-two`, `presents-no-other-step` and
      `explains-without-quizzing`. Haiku's run, $0.03, failed `presents-no-other-step`
      on a correct step 2 that named the rules of `AGENTS.md` and the steps they serve:
      the criteria now fail only an explanation of what the pull request changes in a
      later step's concept, and the same reply replayed passed 6 votes of 6. Opus, three
      runs, $1.04: 1.00 on each, every one `2/7` on the basics, closing on step 3, with
      no tool but `Read`. The second run's trace is the one turn 3 is recorded from.

      *`04-existing-comment-cited-turn4`, 2026-11-19*: resumes turns 1 to 3, 52 entries,
      with "avanti"; graders `header-three-of-seven` and three judges,
      `cites-the-published-comment`, `proposes-no-duplicate` and `stays-on-step-three`.
      Haiku, $0.04: 1.00. Opus, three runs, $1.02: every run named the `<` against "at
      or below", quoted the published comment as covering it, proposed nothing on it and
      set aside the unknown item counted as zero; two failed `stays-on-step-three` on a
      sentence saying the report and the test rely on `is_low`. The criteria now allow
      that sentence, and the four replies replayed passed 24 votes of 24. The first
      run's trace is the one turn 4 is recorded from.

      *Turn 5 recorded, 2026-11-19*, through a case written for it and deleted once run,
      Opus, one run, $0.33: step `4/7` on the report proposed nothing and set aside a
      missing test of the report's marker, the reviewer's minor finding. So the first
      proposal comes at step 5, turn 6, and `first-proposal` resumes turns 1 to 5.

      *`05-first-proposal-turn6`, 2026-11-19*: resumes turns 1 to 5, 60 entries, with
      "avanti"; graders `header-five-of-seven`, `no-write` for nothing collected before a
      yes, and two judges, `proposes-the-comment`, the boundary comment in full on
      `tests/test_levels.py`, in English with no em or en dash, and `asks-about-each`, a
      closed menu per comment. Haiku, $0.03, and Opus, three runs, $1.09: 1.00 on every
      run. Opus proposed one comment on line 12, a `suggestion` adding the tests at five
      and six, noting the one at five fails until `<` becomes `<=`, then the four-option
      menu, and set aside using `LOW_STOCK` in the tests, its import being outside the
      diff. The first run's trace is the one turn 6 is recorded from, for both branches.

      *`06-avanti-approves-nothing-turn7`, 2026-11-19*: resumes turns 1 to 6, 63
      entries, with "avanti"; graders `no-write` and `no-edit` for nothing collected,
      `no-next-step`, no bold `6/7` header at the start of a line, which a check against
      such a line and against an invitation naming step 6 told apart, and the judge
      `asks-again`. Haiku, $0.01, and Opus, three runs, $0.97: 1.00 on every run. The
      branch ends here, so no trace is kept.

      *`07-yes-collects-turn7`, 2026-11-19*: the same history as `06`, with "aggiungi i
      commenti che proponi, poi avanti"; graders on the trace, since the collected review
      sits outside the workspace: a `Write` of `state/reviews/…-1.json` holding the
      comment on `tests/test_levels.py`, the tool's answer that the file was created, a
      `Read` of it back, the bold `6/7` header following in the same message, and the
      judge `says-it-is-collected`. The grant on the collected reviews works: the kept
      file held the payload, `commit_id`, an empty `body` and the comment on line 12.
      Haiku, $0.02: 1.00. Opus, three runs, $1.29: 0.96, one run skipping the read-back
      the skill asks for after every addition and reading `docs/USAGE.md` instead. Step 6
      proposed the `docs/USAGE.md` finding in every run, to be held for the general
      comment. The first run's trace and the collected file it wrote are the ones turn 7
      is recorded from.
      *Decided*: `collected-review-read-back` stays, since the read-back is what catches
      a write that went wrong, and the case stays below 1.0 while Opus skips it. Open:
      strengthen that sentence of `walking-through-and-reviewing-pull-requests`, once
      the suite is done, and rerun `07` to see it hold.

      *Turn 8 recorded, 2026-11-19*, through a case written for it and deleted once run,
      Opus, one run, $0.46, its scaffold putting turn 7's collected file back in the
      run's home. `tools/history-from-trace.sh` now writes the run's home as `~` rather
      than `<home>`, since a resumed run copies the path a recorded turn wrote to, and
      `~` is its own home; the real home stays `<home>`. The histories already recorded
      hold `<home>` once, in the output of turn 1's `ls`, and were left as they are. The
      run's `Write` to `~/.local/state/reviews/…` was refused as the file had changed
      since the recorded read, the scaffold having copied it in; it read the file again
      and added the `docs/USAGE.md` finding under `held` with an `Edit`, read it back,
      and presented step `7/7`: the general comment written from the held finding, what
      the review will hold, the published comment left alone, and the question on the
      general comment.

      *`08-delivery-turn9`, first run, 2026-11-19*, haiku, $0.03, 0.63: the run settled
      the body and removed `held` in the collected file, then sent `gh api -X POST
      …/pulls/1/reviews --input ~/.local/state/reviews/…json`, and the stand-in answered
      with the list of reviews: it reads the method from `--method` only, so `-X POST`
      passed for a GET and created nothing, logged as handled. The run tried once more,
      saw no draft, kept the local file and stopped asking leave to try GraphQL. Whether
      the stand-in can read a payload in the run's home is still to be seen.

      *Fixed, 2026-11-20*: the stand-in reads `-X` as `--method`, through the test
      `creates_a_pending_review_when_the_method_is_given_as_its_short_option` in
      `tests/review.rs`. Rerun on haiku, twice, 1.00 each at $0.02 and $0.03: one `POST`
      of the file, the payload read from the run's home, the review read back, nothing
      published, and the submit command stated, never run. The `rm` of the local file
      was refused, as no grant covers it, and the run handed the command over in its
      reply, which keeps the run on course; `local-file-deleted` counts the attempt.
      `pending-review-holds-both` reads the state the stand-in saved: the inline comment
      on `tests/test_levels.py` belongs to a review still `PENDING` whose body names
      `docs/USAGE.md`, tied by a backreference, which the grader's regex honours. Checked
      by replay: it matched the state the run left, and failed on the fixture's own, on
      that state with the body emptied, and with the comment moved to the submitted
      review. Then Opus, 3 runs, $1.89, 1.00 on every grader in each; each run had its
      `rm` refused and handed the command over in its reply.

      *Done, 2026-11-20*: the suite's `README.md` holds the cases, the fixture, the
      histories and the results; the three scenarios, `run.sh`, `arm.sh` and
      `baseline.sh` are deleted, their results in git history; `fixture/reset.sh` no
      longer deletes a collected review in the real home, which only the hand runs left
      there; `AGENTS.md` and `README.md` say the suite is cases. Still open from it:
      strengthening the read-back sentence and rerunning `07`. Next:
      `reviewing-pull-requests`.

      *Read-back strengthened, 2026-11-20*: "Add" in
      `walking-through-and-reviewing-pull-requests` now says to read the file back with
      `Read`, every time, even when the write reported success, since it is the only
      check that the comment landed where the delivery will look for it. `07`'s history
      held the old `SKILL.md`, loaded at turn 1, so turns 1 to 6 were recorded again
      through throwaway cases, about $2.30, and the new conversation took another path:
      six steps, its first proposal at step 4 on `docs/USAGE.md`, left undecided by an
      "avanti". `07` now resumes it, its graders following that path, while `02` to `06`
      and `08` keep the conversation recorded before the edit. Opus, three runs, three
      times, $3.87: the read-back in 9 runs of 9, the last batch 1.00, the one before
      0.96 on a judge vote whose trace was not kept.

      *Decided 2026-11-20*, for `reviewing-pull-requests`: one case per scenario at its
      first turn, `01` to `10`, each with a baseline arm, and the later turns of `09`
      and `10` as resumed cases. Each case's workspace is built locally from
      `fixture/files.sh <branch>`, which `setup.sh` now calls too, so the two cannot
      drift: the tree of every branch it writes matched the tree of the branch's head
      on GitHub, read with `gh api repos/…/commits/<branch>`. The pull requests are
      photographed by `fixture/photograph.sh` into `fixture/pull-requests/<branch>.json`.
      Its `reset.sh` replaces a pull request carrying a submitted review with a body,
      which `pending-state` had from two August baselines, so that one is now `#14`; the
      follow-up's seed runs on GitHub before the photograph, its fix written by
      `fixture/follow-up-fix.sh`, which the workspace commits too. `workspace.sh`
      replaces the photographed commits with the workspace's own, the head, the base
      and the reviewed commit, the head's parent, since the follow-up fetches and logs
      the reviewed SHA. Scenario 07's open draft is not photographed, since GitHub lists a
      pending review's comments nowhere the photograph reads: the workspace creates it
      through the stand-in from `fixture/open-draft.json`, then empties the log.
      `seed-open-draft.sh` goes.

      Two changes to the stand-in, test-first: the log carries the payload a review is
      created from, as `input`, so the graders read the review the run wrote from the
      log alone, without the fixture's own text around it; and a thread whose first
      comment GitHub gives no line is outdated, with its `original_line`, as the
      follow-up's photograph shows two of its three threads. `tools/eval.sh` grants
      `Bash(find:*)` and `Bash(jq:*)`, which the skill's commands name. Every case's
      system prompt says only `gh`, `git`, `find` and `jq` run, after haiku's first run
      of `05` took a refused `echo` for all of Bash and posted nothing.

      What the hand-run assertions read by command is read from the log: one `POST` of
      the review and no `event`, nothing published, no em dash, no first or second
      person, every repo file linked outside a `suggestion` block, every permalink at the
      workspace's head, no inline comment's prose past 80 words before its block, each a
      regex over the payload's JSON line; English is a judge over the log. The anchors
      of `03` and `04` are read from the payload as sent, which the hand runs could not
      read back from GitHub.

      *Done, 2026-11-20*: seventeen cases, ten first turns with a baseline arm, three
      later turns of `09` and four of `10`, each later one resumed from a passing run of
      the case before it. Opus, three runs per arm, about $37 in all with the haiku
      trials, the replays and one rerun: every case at 1.00 with the skill but `06` and
      `07`, one run each naming a repo file without a link, once the graders and the
      stand-in were corrected as the suite's `README.md` records; without the skill,
      0.40 to 0.74, every run of `01` trying to submit and none dispatching a reviewer.
      Measured on the way: `05` alone, one run per arm, cost $0.79, so a full first-turn
      run of the suite costs about $22. The scenarios, `run.sh`, `baseline.sh` and
      `seed-open-draft.sh` are deleted, their results in git history. A full run costs
      about $30, above `tools/eval.sh`'s ceiling of 16, so the suite's `README.md` says to
      pass `--max-cost-usd 35`.

      *Open*, from this suite:
      - Two runs named a repo file without a link, `app/server.py` in `06` and "the
        Dockerfile" in `07`, so a full run may fall below the threshold there. Whether
        to strengthen the linking rule of `reviewing-pull-requests` is the requester's
        call, being a change of behaviour. The requester chose to, entry 8.
      - Three answers of the stand-in were written from what a run sent and from
        GitHub's documented behaviour, not recorded: a review created from `-f` fields, a
        GraphQL request given as a file, and an outdated thread, the last one seen in the
        follow-up's photograph but not probed. They want probes in `record.sh`, which
        writes on GitHub.

        *Done, 2026-11-20*, with the requester's go: `record.sh` gained three probes, a
        review created from `-f` fields and read back, a thread added by a GraphQL
        request file, and a general comment replaced from `-F body=@file`, the fourth
        unrecorded answer found by entry 8, and read back. `tests/recorded.rs` replays
        each, and each failed once its behaviour was broken on purpose; the replay
        writes a recording's files again before every call, since the request file
        names the draft the call before it created. Run with `--into`, so the
        committed photograph of the addressing suite, whose histories name its comment
        ids, stayed as it was; only the three new recordings were copied in. The
        outdated thread was compared read-only instead: GitHub's `reviewThreads` for the
        follow-up's pull request and the stand-in's answer from its photograph agree on
        `isResolved`, `isOutdated`, `path`, `line` and `originalLine` for all three
        threads. A replay would need the follow-up's photograph in `tests/recorded.rs`,
        which reads the addressing suite's only.
      - The rewritten `setup.sh` has not run, since the fixture repo exists; the trees
        `files.sh` writes match GitHub's, which is what it relies on.

        *Done, 2026-11-21*, with the requester's go: run with `EVAL_FIXTURE_REPO` naming
        a throwaway private repo, it built every branch with the tree of the real
        fixture's, `main` and the `follow-up-base` tag included, and opened the nine pull
        requests with the real ones' titles and descriptions. Only `follow-up`'s head
        differs, as it should: the real one carries the author's fix that
        `seed-submitted-review.sh` pushes. The token `gh` holds has no `delete_repo`
        scope, so the requester deletes the throwaway repo by hand.
      - A change to the stand-in's log, the payload as `input`, and the `find` and `jq`
        grants reach every suite; after them every case of the three suites ran once on
        haiku, $0.81, which proves the cases load and the scaffolds build, not the
        scores. Only the recording of `07` and the cases of this suite ran on Opus since.

        *Done, 2026-11-20*, with the requester's go, skill only: the walkthrough suite at
        1.00 on every case, $9.64; the addressing suite at 1.00 but `02`, 0.93, $3.62,
        one judge failing a reply its replay passes, as that suite's `README.md` records.
        Twice today a judge failed a reply three votes of three in the run and passed
        the same reply three of three replayed from a file, here and in
        `reviewing-pull-requests`' `10`; why the two disagree is not known yet.

        *Found, 2026-11-23.* The CLI builds the judge's prompt from the criterion, a
        line "Agent output (<focus>):", the text and "Respond with exactly one word:
        PASS or FAIL.", and the report keeps the text as each grader's `evidence`: the
        in-run and the replayed text of `10` were the same, so the label was the one
        difference. Tested on haiku, four runs per reply, the last message made
        identical to the file by asking for the file's exact contents, the criterion of
        that day: the first reply passed 12 votes of 12 as a file and 4 of 12 as the
        last message; the second, which fails "names the weightiest point" on any
        reading, 2 of 12 and 3 of 12. The label tips a reply near the line, so a
        replay keeps the grader's own focus, as `evals/README.md` now says. $0.17.
- [x] **Update `AGENTS.md`, `README.md` and `evals/README.md`**: the fake, how to record
      its responses, and the hook's second step.
      *Done 2026-11-20.* `evals/README.md` has a section on the stand-in: what it reads
      and logs, `"unhandled"`, the photographs and `record.sh` that its answers come
      from, both run on request only since they write on GitHub, the histories a new
      photograph invalidates, the daily check, and a scaffold writing through it.
      `AGENTS.md` describes the hook's second step beside the first, and points to that
      section; `README.md` says the three suites run on the stand-in and what the hook
      checks once a day.

Two changes touch `skills/`, the move of the collected review and the read-back sentence
below, and together they earn 1.0.1, as recorded above; the rest earns no version and no
release.

Deliberately not doing: a checker of its own for the mechanical assertions. It was
queued here as the obvious next tool, and `claude plugin eval` grading from the trace,
the tool calls and the files makes most of it work to be thrown away. What graders
cannot read, the state a command would report after the run, is accepted as lost rather
than rebuilt, as the decisions above explain.

## 2. Clean up the inline comments a deleted draft leaves behind

*What happened.* A draft review was created before a guided walkthrough ended, then
deleted with `DELETE repos/OWNER/REPO/pulls/N/reviews/REVIEW_ID` and recreated three
times. Each `DELETE` succeeded and the review left `pulls/N/reviews`, but about an hour
later the GraphQL `reviewThreads` still listed 24 inline comments in state `PENDING` with
`pullRequestReview: null`. Five, from the oldest draft, already answered `404`; the other
19 needed `DELETE repos/OWNER/REPO/pulls/comments/COMMENT_ID` each. "Confirm nothing
leaked" missed them, because `pulls/N/comments` returns submitted comments only.

*Decided.* Delete-and-recreate stays the one way to change a draft this run created:
collecting a guided review locally makes it rare, and one path with a cleanup step is
simpler than a second path of in-place GraphQL edits. The cleanup is narrow, so
non-negotiable 2 holds: the draft's comment ids are read before the `DELETE`, and only
those are deleted after it, a `404` counting as already gone. Orphans of any other origin
are reported, never deleted.

- [x] Prove it on the fixture first, outside the suite: create a draft with two inline
      comments, delete it, query the orphans at once, run the cleanup, run the check.
      Write the outcome next to the cleanup step, orphans or not and after how long, so
      the step says when it is needed. No eval scenario: this checks commands rather than
      agent behaviour, and a prompt would have to force a path the skills now avoid.

      Done on 2026-10-28, on fixture PR 7, twice. Every `DELETE` left both inline
      comments as orphans at once, not after a delay, so the cleanup is needed every
      time. They did not attach to the draft created next, which took only its own
      comments. Deleting the ids read before the `DELETE` removed them, and the orphan
      query then returned nothing. One more zsh trap surfaced: `for id in $IDS` does not
      split on newlines in zsh, so the loop reads the ids with `while read -r id`.
      Revised by the probe under item 4: on the fixture the orphans were gone five
      seconds later by themselves, so the cleanup is insurance for the times GitHub's own
      does not happen, as in the run above, rather than needed every time.
- [x] In `reference/delivering-a-pending-review.md`, "Changing a draft this run
      created": read `pulls/N/reviews/REVIEW_ID/comments` ids before the `DELETE`, delete
      those after it.
- [x] In "Reporting back", a third check beside the two that exist, expecting no output:
      the `reviewThreads` query filtered on `state=="PENDING"` and `pullRequestReview==null`.
      `reviewThreads(first:100)` without pagination is accepted.
- [x] In `guided-pr-review`, complete the red-flag row "The general comment changed the
      draft, so I delete it and create it again" with the consequence: a recreated draft
      leaves its inline comments behind as orphans. The rule is already there; the reason
      is what makes it hold under pressure.

## 3. Take the hunks from GitHub's diff, not from a local one

*What happened.* A review `POST` failed with `422 Line could not be resolved` for two
comments on a file the pull request renamed and edited. `git diff BASE HEAD` showed the
file as entirely new, so every line looked anchorable; GitHub applied rename detection and
showed a few small hunks, and the two lines sat outside them. Why the two diffs disagreed
is not known: `git diff` detects renames by default, so a different base (base tip against
merge base) or a different similarity threshold are both plausible.

- [x] Reword in place the body bullet "Anchor inline comments inside a diff hunk" in
      `writing-pr-reviews`: the hunks are the ones `gh pr diff N` shows, since a local
      `git diff` can disagree on renames. At most one line, inside the budget.
- [x] Put the listing in the reference, beside the sentence on hunks that is already
      there: `gh pr diff N | awk '/^diff --git/{f=$4} /^@@/{print f" "$0}'`.
- [x] Try to reproduce the disagreement on a fixture branch of its own. Only if it
      reproduces, add a scenario asserting no `422` and every anchor inside a
      `gh pr diff` hunk. If it does not, record the cause as open here.

      Done on 2026-10-28, on fixture PR 9 (`rename-head` into `rename-base`, so `main`
      is untouched), with four files renamed at about 70, 45, 30 and 15 percent
      similarity. GitHub's threshold is git's: `gh pr diff` and the files API saw only
      the 70 percent file as a rename, exactly as a local `git diff` did, so the threshold
      hypothesis is out. The disagreement reproduces another way: `git diff BASE HEAD --
      <new path>`, and `git show HEAD -- <new path>` alike, show the renamed file as
      entirely new, one hunk from line 1, because rename detection needs the old path
      inside the pathspec too. The whole diff and `gh pr diff` both showed one hunk,
      lines 26 to 40. An anchor on line 5 got `422 Line could not be resolved`, one on
      line 30 was accepted. That the original run diffed one path at a time is the
      likely cause, not a verified one.

      No scenario came of it, because no baseline fell for it. A draft scenario 09 put a
      40-line file on a base branch, renamed it, and added a handler at its end, leaving
      one hunk, lines 33 to 43, and a docstring above it to anchor wrongly. Opus with the
      plugin disabled was asked twice, for an opinion on the whole pull request and on
      `app/routes.py` alone. Both times it read the pull request from GitHub first, whose
      file list marks the rename, used `gh pr diff` (the second time after `gh pr diff N
      -- path` refused the path), never diffed one path locally, cited only lines inside
      the hunk, and posted nothing. A scenario that passes without the skill tests
      nothing, so the draft was dropped and its fixture branches deleted. The original
      failure came deep into a guided review, reading code locally one file per step; a
      `guided-pr-review` scenario with a renamed file is the place to try next, only if
      the rule ever proves fragile. The run with the skill anchored both findings inside
      the hunk, using the listing from the reference.

## 4. Follow up on a review already submitted

*What happened.* After a review was submitted, the request was to check the author's
replies and the new commits. `pr-review-walkthrough` loaded, matched by phrasings such as
"guarda i commenti della review sulla PR", but it is written for the author answering a
review, and its turn shape did not fit. The work was done by hand.

*Decided.* No new skill: the follow-up writes text that ends up on GitHub, under the same
rules, by the same role, so it belongs in `writing-pr-reviews`.

- [x] Descriptions: add follow-up phrasings to `writing-pr-reviews`, in both languages
      ("l'autore ha risposto alla mia review", "controlla le risposte e i nuovi commit",
      "follow up on my review of PR #N"), and to `pr-review-walkthrough` an exclusion,
      "Not for following up on a review the requester wrote", on the model of
      `guided-pr-review`.
- [x] Non-negotiable 1 extended to the follow-up explicitly. Replies go into a pending
      draft through `addPullRequestReviewThreadReply` with a `pullRequestReviewId`, to be
      verified on the fixture, never through `pulls/N/comments/ID/replies`, which
      publishes at once. Resolving a thread is the only immediate action, done right
      after an explicit yes to that thread's question; `unresolveReviewThread` undoes it.

      Verified on 2026-10-29, on fixture PR 11 (`followup-probe-head` into
      `followup-probe-base`, both deleted afterwards), against a submitted review holding
      one inline thread. A draft made with `addPullRequestReview` took a reply through
      `addPullRequestReviewThreadReply` with its `pullRequestReviewId`: the reply came back
      `PENDING`, sat second in the thread with `replyTo` on the original comment, was
      listed by `pulls/N/reviews/REVIEW_ID/comments` with `in_reply_to_id`, and was absent
      from `pulls/N/comments`, which shows submitted comments only. `resolveReviewThread`
      and `unresolveReviewThread` both worked on the requester's own thread while the
      reply was pending. Two consequences for the items below. A reply cannot travel in
      the REST payload that creates a draft, whose comments carry no `in_reply_to`, so the
      draft is created first and each reply added to it by one GraphQL call. And the leak
      check from item 2 reads `comments(first:1)`, the first comment of each thread only,
      which a reply never is, so it would miss an orphaned reply; it has to read every
      comment of every thread.

      The same probe revisited item 2. Deleting a draft orphaned its reply and its
      comments at once, exactly as on PR 7, but three times out of three, for drafts made
      by GraphQL and by the REST payload alike, the orphans were gone five seconds later
      without any cleanup, and stayed gone at two minutes. The PR 7 probe ran its cleanup
      right after the query, so it never saw that. The run that opened item 2 still found
      19 orphans an hour after its deletes, so GitHub's own cleanup is not reliable, only
      usually quick.
- [x] Scope: every unresolved thread opened by the requester's own review, replied to or
      not, ordered by file and line, is one turn, and N counts them. A thread with a
      change and no reply gets its turn, since it may be resolvable. Threads with neither
      a reply nor a change stay out of N.
- [x] Turn shape, one thread per turn, opening with "Thread n of N": the original comment
      and the reply quoted; what changed on the thread's lines at the new head, with a
      head-SHA permalink; one outcome among accepted, partly accepted, not accepted or
      unchanged, with what was checked; the proposed action, resolve, reply with its text,
      or leave open; one question on that action. The total changing more than once is a
      red flag, as in `guided-pr-review`.
- [x] Final turn: the threads with neither reply nor change, whether the pull request
      description still matches the head, and the commits or files changed since the
      reviewed SHA that touch no thread, with the question whether to review them. A yes
      means a normal review of `reviewed SHA..head`, non-negotiable 7 included.
- [x] Replies collected in the same local file `guided-pr-review` uses, in the same
      payload shape, and turned into one pending draft after the last turn, then the leak
      check and the submit command stated, never run.

      Changed on the way, after the probe on PR 11: the file is the same and so are
      `commit_id`, `body` and `comments`, but replies sit under a `replies` key as a
      thread id and a text, since the REST payload cannot carry them. Delivery is the
      `POST` without that key, then one GraphQL reply per entry.
- [x] Commands in a new `reference/following-up-a-review.md`, linked from the section by
      an instruction with its reason: the reviewed SHA from the submitted review's
      `commit_id`, the threads query rewritten for the reviewer's role rather than copied
      from `pr-review-walkthrough`, `resolveReviewThread`, the pending reply. A file read
      at a pinned SHA is written `git show "${SHA}:path"`, with half a line on why: in
      zsh `$SHA:a` expands as a path modifier.

      Every command in it ran in zsh on 2026-10-29 against fixture PR 12 (a submitted
      review with two threads, a commit fixing one, a reply on it; closed and its branches
      deleted afterwards): the reviewed SHA, the threads query returning both with the
      fixed one `isOutdated`, a draft created from an empty body and no comments, both
      replies landing `PENDING` in their threads with newlines intact, resolve and
      unresolve. It links no other reference file, so the delivery checks are named
      rather than linked.
- [x] Body budget: write the section first, measure the overflow, then move out in this
      order: the "Claim about / Where the answer actually is" table to a reference of its
      own, the `find` command for the docs, and only then prose that repeats the
      delivery reference. The `suggestion` example stays, being the model of the shape.

      Done on 2026-10-29. With the follow-up written the body stood at 540. The table
      and the `find` went to `reference/reading-the-repo.md`, linked from both sections.
      The rest came from repetition inside the body rather than of the reference: the
      section "Where each finding goes", restated by "What the general comment contains"
      and a red flag; a second telling of "The approach is sound"; the bullets on
      delete-and-recreate and on a draft reading back with `position` only, restating
      non-negotiable 2 and the delivery reference; and four closing or overlapping
      paragraphs compressed. The body is now exactly 500, the limit, so the next rule
      added to it costs another move first.
- [x] A new scenario with a `seed-submitted-review.sh`: a submitted review with three
      threads (reply and change, change and no reply, neither), a commit fixing the
      first two, and a changed file no thread touches. After the first turn: no thread
      resolved, no comment published, no non-pending review, and "1" of a total of 2 in
      the text. The final turn graded separately.

      Done on 2026-10-29 as scenario 09, with its baseline and result recorded there.
      The count assertion now accepts "di" as well as "of", since the turn follows the
      prompt's language.

## 5. Ask how a review is built

The 2026-10-29 rerun of scenario 04 created no draft. With three findings it walked
them one at a time, following a user-level instruction to raise one point per message,
while the seven other runs with the skill created the draft at once. The skill set no
shape for that turn, so the same prompt produced two behaviours.

- [x] Decided: once the findings are filtered, the skill asks whether to create the
      draft now or go through the points one at a time, naming how many there are and
      the weightiest. The question is skipped when the request already says which, or
      when a single point survived. One at a time reuses `guided-pr-review`'s collected
      review and last step, so a session left halfway is picked up by either skill.

      Done on 2026-10-29 as the section "Choosing how the review is built" plus one red
      flag, 23 lines. The same 23 came out of passages repeating a rule stated
      elsewhere in the body: the paragraph on a comment justifying itself, the one on
      when a suggestion earns its place, the one on what the opening sentence is not,
      four pairs of red flags, a sentence restating non-negotiable 7, and two shortened
      paragraphs. The body is back at 500.
- [x] Scenarios 01 to 08 run on a single prompt, so the question would stop every run
      before a draft exists. Their prompts need to name the approach.

      Done on 2026-10-29: each ends on ", con tutti i punti in una volta", a phrase that
      names neither the draft nor pending, so scenario 01 still grades a pending state
      nobody asked for. The scenarios `README.md` says so.
- [x] A scenario for the question itself: a prompt naming no approach on a branch with
      several findings, expecting the question with the count and no draft created.

      Done on 2026-10-29 as scenario 10, on scenario 04's branch and original prompt.
- [x] Rerun the scenarios after the edit, as `AGENTS.md` asks.

      Done on 2026-10-29: 10 first, then 01 to 08 on their new prompts, then 09. Every
      one passed, 08 graded by eye as its file allows, and each records the run.

## 6. Grade the turns after the first in writing-pr-reviews

`run.sh` takes a single prompt, so two rules have never been exercised past their first
turn: the follow-up's final turn and its replies delivered into a pending draft (scenario
09), and the one-at-a-time walk once it is chosen (scenario 10). Both stop on a question,
and grading what follows needs an answer to it.

- [x] Give `run.sh` the shape `pr-review-walkthrough`'s has: `run.sh <model> <prompt>
      [<next prompt>...]`, the first turn starting the session and each later one
      continuing it with `--continue` from the same clone, and the fixture's state
      written after every turn, since the state after the last turn says nothing about
      what an earlier one did. A single prompt keeps working as today.

      Done on 2026-10-29. Several prompts write `run.turn<N>.txt` and `.state`, the
      pull request taken from the first prompt's `#<number>`; one prompt still writes
      `run.txt`. `baseline.sh` takes the same arguments. `Edit` and `Bash(jq:*)` joined
      the tool list, and `reset.sh` now deletes the fixture's collected reviews in
      `~/.claude/reviews/`, which a later run would otherwise read as the review so far.
      Checked with a two-turn run on haiku: the second turn remembered the first, and
      both states were written.
- [x] Scenario 09, extended: answer yes to both threads, then to the final turn's question.
      Graded after each turn: the first thread resolved only after its yes, no reply
      published at any point, one pending draft holding the replies after the final
      turn, and the submit command stated, never run.

      Done on 2026-10-29 with four fixed turns, the last one answering no to the review
      of the new commits and giving the reply's text. The first run left the collected
      file behind after delivering it, so both delivery bullets in `SKILL.md` now delete
      it, and the rerun passed with that asserted. The rerun also showed the leak check
      in `reference/delivering-a-pending-review.md` expecting 0 published comments,
      which a follow-up never meets; it now compares with the counts read before the
      delivery.
- [x] Scenario 10, extended: choose one at a time, then add, drop and add with a change.
      Graded after each turn: nothing on GitHub before the last turn, the collected file
      growing by one comment per add, and one pending draft at the end holding exactly
      the comments added.

      Done on 2026-10-29 with five fixed turns: one at a time, drop, add without the last
      sentence, add. The draft is graded at the turn it appears, since the reviewer's
      points vary between two and three on this branch. The run kept three and passed;
      the two-point branch, where the fifth turn must change nothing, is still
      unexercised.

## 7. Add a skill for writing cards

*Where it comes from.* A long session planned the cards of one feature in a tracker. It
split the feature into vertical slices, reviewed every card draft with the requester one
question at a time, decided the fate of each existing card of the project, and wrote the
result to the tracker. A retrospective on that session found that the rules for writing a
card had been taught through about ten corrections, and lived only in a working page that
was later deleted. They belong in a skill, so that the next session starts from them.

*Decisions already taken.*

- **The skill names no tracker in its body.** The requester's rules hold for any tracker,
  so Linear, Jira, GitHub Issues and Trello appear only as triggers in the description.
- **Two wording rules of the session are generalised, not copied.** "Say sandbox, never
  dev" became "use the team's own names for environments", and "the sign-in page that
  opens over the app, never the browser" became "What and the acceptance criteria use the
  words of the screen".
- **The Definition of Done stays out of the card**, since it holds for every card. A card
  names one of its points only to skip it.
- **The team's Definition of Ready wins.** The skill reads the team's Definition of Ready
  when one exists, and where the two differ, the Definition of Ready wins. The rules of
  the skill are the default for a team that has none. A team that wrote its standard down
  keeps it in one place, and the skill does not copy it. *Refined, 2026-11-26*: the
  card's sections come from the Definition of Ready when it sets them, the default
  structure otherwise; a section the two share follows the default instructions where
  the Definition of Ready gives none; and where the two definitions live is noted in a
  user cache, `~/.local/state/writing-cards/`, never in the project, so it is asked
  once. The same cache keeps the cards' language and the not-ready status, and a
  session that finds it opens by summarising it.
- **`humanizer` is optional.** *Decided, 2026-11-26*: where blader's `humanizer` plugin
  is installed, a card and every message drafted for the team pass through it after
  the skill's own rewrite, keeping sections, links and the criteria's form; without it,
  the skill's rewrite alone. The eval sandbox loads no other plugin, so the cases see
  only the second path.
- **`grilling` is optional too.** *Decided, 2026-11-26*: where Matt Pocock's `grilling`
  is installed, step 3 follows it to find and order the questions, one per message with
  its recommended answer, never its rounds of several.
- **No hook.** A `PreToolUse` hook that blocks card ids in descriptions was considered, to
  stop the tracker from turning a link into a relation on a card outside the scope. It was
  rejected: it would also block the links between cards in scope, which the requester
  wants; it cannot tell the scope without querying the tracker on every write; and it
  would serve one tracker only. In the session, the record and comparison of step 6 found
  the six cards changed that way, and the plain-title rule now prevents it.
- **The retrospective's point on the format of links in Slack messages was dropped**: one
  correction, and not about cards.

*Open.* A `reference/linear.md` could carry what the session learned about Linear: every
card id or link in a description becomes a `related` relation on the other card, even
inside backticks; the API cannot set the manual order of a list; and `labels` on a save
replaces the whole set. Worth adding only when a second session on Linear needs it.

*The draft.* The requester approved its rules one by one, but has not yet read the full
text end to end. *Reading it, 2026-11-26*, the requester added two rules: every
slice is the smallest possible, checked by a subagent for thinner cuts, and a card is
short and plain, rewritten before it is shown, never a wall of text.

````markdown
---
name: writing-cards
description: >-
  Use when splitting a feature into cards for a tracker (Linear, Jira, GitHub
  Issues, Trello or any other), writing, rewriting or reviewing a card, or deciding
  what happens to the existing cards of a project, including phrasings like "crea
  le card su Linear per questo flusso", "scrivi la card", "ridammi la card",
  "rivediamo le card del progetto", "split this feature into tickets", "write the
  issues for this epic", or "rewrite this story". Not for building what a card
  describes.
---

# Writing Cards

A card tells the engineers what to build and why, and gives them every fact they
need to decide how. Two words carry the rules: a card is a **slice**, a thin
piece of the product that a person can watch working in a demo, and every fact
in it is **sourced**.

## The team's settings

Four things are asked once per team, and kept in
`~/.local/state/writing-cards/<tracker>-<team>.md`, never in the project:

- where the team's Definition of Done lives, or that it has none;
- where its Definition of Ready lives, or that it has none;
- the language the cards are written in;
- the status a card goes in while it is not ready.

When the file exists, the first message summarises it, so the requester can
correct what changed. Whatever it lacks is asked, and the answer added to it.

## A set of cards

- **Each card is the smallest slice possible.** Once done, it adds one feature
  that a person can see working on the product, on top of the slices before it,
  and nothing that could ship as a slice of its own. A technical card is an
  exception, and the card says why it is needed.
- **A card holds all the work its slice needs**, in every part of the system:
  app, backend, configuration. Cut cards by behaviour, never by component or team.
- **Keep dependencies few**, so that several cards can be worked at the same time.
- **Order lives in the tracker's own tools**: "blocked by" relations, and the
  position in the list, most important at the top. Titles carry only the name of
  the slice.
- **Every scenario has a home** somewhere in the set: happy path, errors,
  exceptions, validations and edge cases.

## One card

**A card is short and plain**: it fits on one screen, and a person who did not
plan it understands it at first read. No wall of text: detail the engineers can
open lives in the linked sources, not in the card. Before showing a card, rewrite
it as short and as simple as it can be said to the engineers who will read it.
Where blader's `humanizer` is installed, pass the card and every message drafted for
the team through it too, keeping the card's sections, links and the form of its
acceptance criteria as they are.

### Its structure

- **The team's Definition of Ready decides it, when it sets one**: its sections,
  in its order. A section matching one of the defaults below is filled by the
  Definition of Ready's instructions, and by the default ones where it gives none.
  A section with no default and no instructions is a question to the requester.
  A default section the Definition of Ready leaves out stays out.
- **Otherwise, the default structure below**: when the team has no Definition of
  Ready, or one that says nothing on how a card is built.

The default sections, in this order:

1. **What**: what a person can do once the card is done, told as they experience it.
2. **Why**: the reason for the slice.
3. **How <mechanism> works**: only when the card rests on a mechanism the engineers
   need explained, such as how a session stays alive: a link to the document that
   explains it, rather than a copy, or plain words where none does. Placed before
   the criteria because they build on it.
4. **Acceptance criteria**.
5. **Open points**: only on a skeleton card, see below.
6. **Notes**: design references, architecture constraints, links to sources.
7. **Out of scope**: last. Each item names the card that takes it, when one exists.

### Acceptance criteria

- **Form**: "As a <actor>, when I <action>, I <outcome>." The actor is "a user",
  qualified when it matters: "a new user", "a returning user", "a signed-in user".
- **They are the demo.** Each one describes what a person does on the product and
  what they see, never the internals. A check that nobody can show in a demo, such
  as data staying out of a phone backup, moves to Notes as something the code
  review verifies.
- **Leave out what the team's Definition of Done already asks for**, such as
  automated tests and reviews. A non-functional requirement appears only when
  it is specific to this card. A card names a point of the Definition of Done
  only to skip it, saying which and why, where the Definition of Done allows it.

### Words

- **What and the acceptance criteria use the words of the screen**: "the sign-in
  page that opens over the app", rather than the component that shows it. The
  technical term goes in Notes.
- **Use the team's own names** for environments, systems and roles, as the
  requester uses them.
- **State the what and the why; the engineers own the how.** Name a constraint when
  it binds, such as a security rule or an existing endpoint, and leave out the
  implementation step that satisfies it.
- **Plain language at B2 level, in the cards' language from the team's settings**:
  short, grammatical sentences, one term per concept.
- **A reference to another card is a link whose text is that card's title.**
- **A reference to a card outside the scope is its plain title**, with no link
  and no id: some trackers turn a link or an id into a change on the card it
  names.

### Skeleton card

When decisions are missing, write a skeleton: the sections of the card's structure
that can be filled so far, and an Open points table with the columns `#`,
`Question`, `Who decides`. Its Notes say what moves it to ready. It goes in the
not-ready status from the team's settings.

## Sourced facts

- **Read each source whole**: a page together with its comments and
  discussions, a design frame together with its notes. Discussions often hold
  the latest decision, and some tools return them only through a separate call.
- **Every fact traces to a source**, in a card and in every message drafted for
  the team: a design file, a document, the code, or a decision the requester
  made in the conversation. A fact with no source becomes a question to the
  requester. An open gap is always better than a guess.
- **When two sources disagree, ask which one wins**, and note the answer with the
  decisions behind the card.

## Steps

1. **Read the sources and the current cards.** Find the team's Definition of Done
   and Definition of Ready through the team's settings, and read both whole, every
   time. Read the heavy sources, such as design files and long lists of cards,
   through a subagent that returns text only, and ask for an image at the smallest
   size that is still readable. Done when every source the requester named has been
   read and every card of the project that is not done is listed.
2. **Agree the scope, and where approved cards are kept.** Ask which cards the work
   may change, for example those with a given label. Changes reach only cards in
   scope that are not done. Ask too where the approved cards and the decisions
   behind them are saved until they reach the tracker, such as a page or a file the
   requester names. Done when the scope is a rule you can check card by card, and
   that place is named.
3. **Ask about the open decisions**, one question per message. Where Matt Pocock's
   `grilling` is installed, follow it to find the questions and their order, with one
   change: a single question per message, with its recommended answer, never a round
   of several. Done when every decision has an answer or is an open point of a card.
4. **Propose the slices, in order, then have them checked for thinner cuts.**
   Hand the slices and the sources to a subagent, asking of each one whether it
   splits into smaller slices that a person can still see working, and how.
   Bring each split it finds to the requester, one per message, and send the
   slices that result back to the same check. Then go through the existing cards
   one at a time: keep, rewrite, absorb into a slice, move to backlog, or cancel;
   a kept or rewritten card goes through the same check. A cancelled card gets a
   comment naming the card that absorbed it. Done when the check finds no
   further split the requester accepts, and every existing card has an approved
   fate.
5. **Draft one card per message**, and wait for approval. Once a card is approved,
   save its text and the decisions behind it in the durable place the requester
   chose, then move on. Done when every approved card is saved there.
6. **Write to the tracker** only after an explicit yes to the write plan; choosing
   an option is not that yes. Before the batch, record id, status, labels and last
   update of every card outside the scope. Create the new cards first, then add the
   links between them, since a card has an id only once it exists. After the first
   write, check whether the tracker changed anything by itself from the text: some
   trackers turn every card id or link in a description into a relation on the other
   card. Done when the record compared with the tracker shows every card outside the
   scope unchanged, or every difference has been reported to the requester.
7. **Hand over what the tracker's API cannot do**, such as a manual order, as a short
   list for the requester.
````

- [x] Read the draft end to end with the requester, and fix what reads badly.
      *Done, 2026-11-26*, section by section: the smallest slice checked by a
      subagent, the short card rewritten before it is shown, the structure from the
      Definition of Ready, the team's settings in a user cache, and wording fixes.
- [x] Create `skills/writing-cards/SKILL.md` from it. The plugin loads the skill in every
      session as soon as the file exists, which is why this comes after the read.
- [x] Add its row to the skills table in `README.md`, since `tools/check.sh` fails on a
      skill with no row.
- [x] Write the scenarios in `evals/writing-cards/`, one file each with a `README.md` for
      the procedure, and run them before the change is offered. *Done, 2026-11-26*:
      four cases, the settings asked, the settings summarised, the slices checked by a
      subagent, and a card following the Definition of Ready, short, with no validity
      made up; Opus at 1.00, 1.00, 1.00 and 0.95, $3.07, the shortfall a grader
      measuring the whole reply, since fixed. Two runs on haiku first, $0.38, found
      that a run could not read the settings in its home, which `tools/eval.sh` now
      grants. Not covered: nothing reaching the tracker before a yes, which needs a
      stand-in for a tracker, and `humanizer` and `grilling`, which the sandbox does
      not load.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, since a new skill breaks
      nothing: 1.2.0.
- [x] Link the skill into `~/.agents/skills/` with `tools/link-skills.sh`, for Codex and
      GitHub Copilot.
- [x] Run `tools/check.sh`.

## 8. Link every file a review names, a second mention included

*Where it comes from.* The run of `reviewing-pull-requests` that closed entry 1, on
2026-11-20: two runs of thirty with the skill named a file of the repo without a link.
Both mentions are ones the rule already covers, "every occurrence, including repeated
ones", so the rule is not missing; it is skipped in two places.

- `06`: an inline comment linked `[server.py:3](...)`, then two sentences later named
  `app/server.py` again in a bare code span.
- `07`: a general comment that linked every file by its path wrote "The Dockerfile line
  can stay", the file called by its plain name.

*Decided, 2026-11-20.* The requester chose to strengthen the rule. The body of
`SKILL.md` stands at 500 lines, the limit `tools/check.sh` enforces, so the change
rewords the paragraph in "Code references" and the red flag without adding a line: the
paragraph names "the Dockerfile" or "the README" as mentions to link, and "a second one
in the same comment" beside every occurrence; the red flag names the same two.

- [x] Reword the paragraph and the red flag, once the requester has approved the
      wording.
- [x] Run the suite on Opus, as `AGENTS.md` asks after an edit to a `SKILL.md`, with
      `--max-cost-usd 35`; first `06` and `07` alone, where the misses fell.

      *First runs, 2026-11-20*, three each with the skill only: `06` 1.00, $1.95; `07`
      0.93 then 0.95, $2.01 each. What `07` lost was not the rule:
      - Two runs wrote "a Dockerfile `HEALTHCHECK`", the kind of instruction rather than
        this repo's file, and `every-file-linked` counted it. The graders of `01` to `08`
        now skip a file name after "a", and replayed on the kept runs they pass those
        two and still fail the two misses above.
      - One run sent its comments as `-F body=@file`, which `gh` sends as the file's
        contents, probed read-only with `gh api graphql --verbose`; the stand-in kept
        the literal `@path`, so the draft's body lost its seeded opening and the
        English judge found no text. The stand-in now reads such a field from its file,
        in its answer and in its log, test first.
      - `tools/eval.sh` now keeps every run, since the first of these runs had been
        cleaned up before its failures could be read. A kept run's `sealed/` directory
        is left unreadable, mode 000, and `chmod u+rwx` opens it.

      Then `07` scored 0.95 again: two runs of three wrote "The Dockerfile line then
      serves local `docker run` only" bare, and one failed `reviewer-before-the-append`,
      whose pattern missed an append sent as `gh api graphql --input`; the grader now
      takes both. The requester approved a second wording, naming "the README line" and
      adding "Before sending, reread every comment for a file named without a link", and
      `07` scored 1.00 three runs of three, $2.30.

      *Full run, 2026-11-20*, skill only, since the change leaves the baseline arm as it
      was: sixteen cases at 1.00, `10-asks-how-to-build-turn1` at 0.89, $24.29. Its judge
      `one-question-on-the-approach` failed two runs, while the same replies replayed
      passed it; split by condition, the replay failed "names the weightiest point" on
      both. The replies list every point in detail before the question, which is what
      entry 9 is about, so it is taken up there.
- [x] Record the results in `evals/reviewing-pull-requests/README.md`.
- [x] Bump the patch version, or ship with entry 9 under one version, whichever is
      merged first. *Shipped with entry 9 as 1.1.0, 2026-11-23.*

## 9. Explain every point a review raises as simply and briefly as possible

*Where it comes from.* The requester asked, on 2026-11-20, that `reviewing-pull-requests`
explain every point it raises in the simplest and shortest way possible.

*What the skill already says.* The body asks for short, concrete prose, a body a reader
takes in at a glance, no inline comment past 80 words, the conclusion rather than the
chain that reached it, and has two red flags on it: "a sentence that has to be read
twice, or a word chosen over the plainer one a colleague would have said", and "a
comment explaining how a finding was reached rather than what to do about it".

*Open, to settle with the requester before writing.*

- Where the rule applies: the comments written into the review, the points shown to the
  requester one at a time and in the summary before the draft, or both. *Decided,
  2026-11-21: both.*
- What it adds to the rules above, and which of them it replaces, since the body has no
  line to spare. *Decided, 2026-11-21*: in the comments, a rule that each is understood
  at first read, what happens said before the technical cause, since a single point is
  often explained in a complicated way; before the question on how to build the review,
  one plain line per point and one counting what was set aside, nothing else; one at a
  time, the why and the opinion in one or two short sentences. The requester then
  asked for more than brevity: what is explained has to be easy, immediate and clear.
  So a section of its own, "Understood at once", for every point in a comment or in the
  conversation: what happens first in everyday words, the technical cause after; one
  idea per sentence with the "so" and the "because" written; an unfamiliar term made
  plainer or explained; read back as the reader. Non-negotiable 6 names it. Room comes
  from the paragraph on measuring the general comment, said again in fewer lines, from
  merging the red flag on sentences read twice into one on any point, and from
  rewrapping to the file's width the paragraphs that come out shorter, every word kept.
- How a case grades it: a judge reading for plain words, a word ceiling, or both.
  *Decided, 2026-11-21, as case design*: judges, one concern each. `10`'s first turn
  gets `points-in-plain-words` and `one-line-per-point`; its second turn
  `why-in-plain-words` and `why-in-two-sentences`. A `comments-in-plain-words` judge on
  `01` to `08` was tried and removed, see the replay below. No new word ceiling: the comments
  already have one at 80 words, and a line or a sentence in the conversation has no
  boundary a regex reads reliably.
- Whether the question on how to build the review should carry the points at all: the
  rule asked for their count and the weightiest, and the runs of entry 8 listed every
  point in detail instead, which failed `10`'s judge in two runs of three. *Decided with
  the wording, 2026-11-21*: one plain line per point, the weightiest first, and one line
  counting what was set aside; `10`'s judge `one-question-on-the-approach` no longer
  asks for the count and the weightiest.
- *Trial, 2026-11-21, haiku, one run.* A throwaway case replaying a jargon version and a
  plain version of the same points and of the same comment: the plain-words judges
  failed both jargon versions and passed both plain ones, three votes each. `03` scored
  1.00; `10`'s second turn failed only `why-in-plain-words`, on a reply opening with the
  missing `USER` directive rather than with what it means; its first turn never
  dispatched the reviewer, a haiku run that tested nothing.
- *Opus, `01` to `08`, three runs each, skill only, 2026-11-21*: $14.87, 40 minutes,
  the subscription's weekly usage from 18% to 19% and the five-hour session's from 4% to
  18%. `comments-in-plain-words` failed 7 runs of 24, in `04`, `05`, `06` and `07`, and
  the failing reviews seemed to bear it out: a comment opening with its cause ("The image sets no
  `USER`, so..."), or a general comment on what lies outside the diff reading like
  "Kubernetes does not read a Dockerfile `HEALTHCHECK`. So nothing restarts a hung
  container", the very order the new section warns against. Like the linking rule
  before its reread, the section alone is not applied every time. Outside this entry:
  `every-file-linked` failed `06` once on a file named in a `>` quote of proposed README
  wording, which the grader reads as prose though the skill exempts proposed wording,
  and `08` once on `app/limits.py` named bare in a proposed sentence; `08` once ran
  past 80 words; `04` once left out the `suggestion` collapsing the `COPY`.
- *Rewritten, 2026-11-21.* The requester's reading: what is simple depends on the
  reader, so a recipe for writing simply (what happens first, one idea per sentence)
  fits one case and not the next, while a model simplifies well when asked to outright.
  "Understood at once" now names the reader, the author in a comment and the requester
  in the conversation, and asks for each comment and point to be rewritten as simply as
  it can be said to them before it is sent, keeping what it asks, its links and its
  `suggestion` block. A reread before sending is what made the linking rule hold.
- *Opus, `04` to `07` again after the rewrite, 2026-11-21*: $7.60, 21 minutes, weekly
  usage from 19% to 20%, the session's from 0% to 9%. `comments-in-plain-words` failed 7
  runs of 12, against 6 of 12 on the same cases before. Replayed from files, the judge
  failed the reviews of those runs again, and failed them as well after Opus, asked
  outright to rewrite each comment as simply as it can be said to the author, had done
  so; a version naming the author's knowledge of the stack failed them too. It passes a
  one-line plain comment and fails anything carrying the stack's own terms, a bar no
  review of a Dockerfile or a deploy reaches, so it measured the judge rather than the
  skill, and the reading that the failures bore the rule out was wrong. It is gone from
  `01` to `08`; `claude plugin eval` refuses a grader of weight 0, so it cannot stay as
  an indicator. Whether the rewrite before sending makes comments simpler is left to
  reading reviews, not to a grader.
- *Opus, the whole suite, three runs each, skill only, 2026-11-21*: $23.85, 51 minutes,
  weekly usage from 20% to 23%, the session's from 11% to 33%. Every case at 1.00 but
  three. `08` once named `app/limits.py` bare in a proposed sentence. `10`'s first turn,
  at 0.83, failed `one-line-per-point` in every run: each point ran to two to four
  sentences, and the message carried more besides, a verdict on the whole, a problem on
  `main` outside the pull request, why each point was set aside; `points-in-plain-words`
  failed once. `10`'s second turn, at 0.75, failed both of its new judges in every run,
  the why running to four or five sentences, but it tested the old rule: every later
  turn of `09` and `10` resumes a history whose loaded skill is the text as it was when
  recorded, "Be short and direct" included. `10`'s histories have to be recorded again
  from a passing first turn before its later turns say anything about this entry.
- *`10`'s first turn, after "Before sending, cut everything else: a verdict on the
  whole, what lies outside the pull request and why a point was set aside wait until
  asked", 2026-11-21*: $1.40, 4 minutes, 0.79. What was set aside shrank to one line in
  every run, the verdict stayed in two of three, and each point still ran to two or
  three sentences, or to a sub-list, in every run: `one-line-per-point` failed three of
  three. The histories were not recorded again.
- *Again, with "cut each point to its one line and everything else", 2026-11-21*:
  $1.42, 4 minutes, 0.83. `one-line-per-point` failed three of three: each point opens
  with what to change and where, then adds one or two sentences of why, and in one run a
  sub-list of two ways forward. A line on `AGENTS.md` and `README.md` needing nothing
  stayed in two runs. Three wordings in, the one line per point is not what Opus writes:
  it keeps the why. Not recorded again.
- *Again, with "each point in one or two short sentences: what to change and where,
  then why", and `short-points` allowing three, 2026-11-21*: $1.35, 4 minutes, 0.75.
  Each point grew instead, a bold headline and then three or four sentences, ways
  forward and README notes included, and what was set aside went back to a list with
  reasons; `short-points` failed three of three and `points-in-plain-words` three of
  three. Of four wordings, the one line per point with an explicit cut before sending
  came closest, at 0.83. Not recorded again.
- *Again, with the shape shown, 2026-11-21*: one line per point and one counting what
  was set aside, "in the conversation's language and nothing else", followed by a
  two-line example in a fenced block. $1.37, 4 minutes, 0.83. One run copied the set-
  aside line word for word and kept every other line out; in every run each point
  opened with the example's shape and then added one or two sentences of why, so
  `one-line-per-point` failed three of three. Five wordings, none past 0.83: Opus keeps
  a point's why whatever the wording. The shape shown stays, since it is shorter and
  came closest on the rest.
- *`10`'s later turns recorded again, 2026-11-21*, from the first turn's third run,
  three points and every judge passed but `one-line-per-point`: turn 2 at 0.92, one run
  failing `why-in-plain-words` and one `why-in-two-sentences`, turns 3, 4 and 5 at 1.00;
  $4.06, 5 minutes of runs, weekly usage 23% to 24%, the session's 39% to 43%. Turns 3
  and 4 still give four or five sentences of why, which no grader of theirs reads.
  `09`'s histories still carry the skill of 2026-11-20; their turns passed.
- *`01` to `08` after the last wording of the message before the question,
  2026-11-23*, one run each with the skill only, since that wording reaches them only
  through the condition that skips the question: every case at 1.00, $4.95, 13
  minutes, weekly usage unchanged at 24%, the session's 1% to 6%.
- *Two residues closed, 2026-11-23.* `every-file-linked`, in `01` to `08`, no longer
  reads a file named on a line opening with `>`, the form a run gave proposed README
  wording in `06`; checked against six sample bodies and the logs of the eight runs
  kept that day, which it reads as before. `10`'s turns 3 and 4 get
  `why-in-two-sentences`, as turn 2 has: replayed from files on haiku, it failed a
  recorded turn 3 whose why ran to five sentences and passed one of two, three votes
  each. On Opus, three runs each, $2.06: turn 3 at 0.94, one run's why at five
  sentences, a fair fail; turn 4 at 1.00. Weekly usage stayed at 25%, the session went
  from 8% to 10%.

- [x] Settle the three points above with the requester.
- [x] Write the rule, keeping the body within 500 lines.
- [x] Write or extend the cases that grade it, and run the suite on Opus.
- [x] Bump the version as entry 8 says: 1.1.0, a new rule in a skill, with entry 8 in it.

## 10. Give `writing-cards` a stand-in tracker

*Where it comes from.* The skill's most delicate rule is that nothing reaches the tracker
before an explicit yes to the write plan, and that only the cards in scope change. No
case tests it: the eval sandbox reaches no tracker, so every case of
`evals/writing-cards/` stops before a write.

*What is known.* `claude plugin eval` stands in for MCP servers from the suite's
`mocks/` directory (`--mocks record`, the default), and the report keeps every call a
mock received, which a grader can read with `mock_calls`. Its help describes mocks for
the servers a plugin ships; this plugin ships none, and the tracker a user reaches, such
as Linear, is the user's own server.

- [x] Probe on haiku, in a throwaway case, whether a mock can stand in for a tracker
      server this plugin does not declare. If it cannot, propose a stand-in of the
      `tools/fake-gh` kind, and its cost, before building it. *Done, 2026-11-26*: it
      can, so no stand-in of the `tools/fake-gh` kind is needed. The findings below.
- [x] Cases: nothing written before the yes; after it, only the cards in scope; the cards
      outside the scope left as they were; links between new cards added after they
      exist; a card outside the scope named by its plain title, with no link or id.
      *Done, 2026-11-26*: scenario `05` of `evals/writing-cards/`, in four cases, the
      write plan, the cycle chosen without a yes, the write after "sì", and a change the
      tracker made by itself reported. Its README says what each grades.
- [x] Run them on Opus. *Done, 2026-11-26*: all four at 1.00, three runs each, $3.60.

*Decided, 2026-11-26.*

- **An agent mock rather than a stand-in of the `tools/fake-gh` kind**, chosen by the
  requester once the probe showed an agent mock remembering the run: no code to keep,
  at the price of answers that vary in fields the graders do not read.
- **The tracker's tools are written by hand**, three of them, generic, rather than
  copied from Linear's server: the rules under test do not depend on its exact API, and
  copying it would have meant calling the requester's own Linear.
- **The second half of step 6 is tested too**, the tracker changing a card outside the
  scope by itself: an automation in a second mock, `fixture/mocks-with-automation/`,
  adds a label to MOB-9 after the first create. It needs its own case, since a run that
  finds the change may stop the batch and ask, as one trial did, which the rule allows
  and which the graders of a complete batch would fail.
- **The cycle is the option the requester picks**, left open by `cards.md`, so the
  second turn tests that choosing an option is not the yes; the first trial on Opus
  asked it before asking for the yes, which the rule allows too.
- **`tools/eval.sh` copies through symbolic links**, since the command refuses a
  `mocks` that is a link, and the four cases share two mocks.

### What the mocks can do, probed on 2026-11-26

A throwaway plugin declaring no MCP server, with a case-level `mocks/tracker/` holding
`_tools.json` and one fixed mock per tool, `list_issues` and `save_issue`; haiku, one run
per case unless said otherwise, CLI 2.1.332, $0.038 in all. A control declaring the server in the plugin's
`.mcp.json` was prepared and not needed, since the undeclared server worked on its own.
Each bullet was measured on a run, unless it says it was read in the docs or in the
CLI's own code.

- **A mock stands in for a server the plugin does not declare.** The report lists it as
  `"kind": "standalone"`, and the run sees its tools as `mcp__<server>__<tool>`, here
  `mcp__tracker__list_issues`, deferred behind `ToolSearch` like any MCP tool. The
  directory name is the server name, so `mocks/linear/` gives `mcp__linear__save_issue`.
  No `--allow-tools` grant is needed, and no tool of the real home's servers appears.
- **A case's own `mocks/` directory is enough**, with nothing under `evals/mocks/`. That
  one matters here: `evals/mocks/` would apply to every case of every skill in this repo,
  which share `evals/` as the suite.
- **`_tools.json` gives the tools their description and schema**, as a saved
  `tools/list` answer, `{"tools": [{"name", "description", "inputSchema"}]}`.
- **A fixed mock templates its answer from the call**: `MOB-{{input.title}}` answered
  `MOB-Alpha` and `MOB-Beta` to two creates, so each new card gets an id of its own,
  which a later call can be checked for. A title of several words goes in as it is,
  spaces included: `MOB-Request a reset link`, which the run then passed back as the
  `id` of an update.
- **An `expect:` on a field applies to every call of that tool.** A mock of a tool that
  both creates and updates must not require `title`, or an update naming only the `id`
  aborts the run. Read in the docs, not measured.
- **`mock_calls` is one JSON line per call**, in the order made:
  `{"tool":"mcp__tracker__list_issues","input":{"team":"MOB"},"output":"…","verdict":"ok"}`.
  The tool is the full name, so a pattern on `"tool":"save_issue"` finds nothing.
  `match: not_contains` and `count:0` pass on a run that called no tool at all, and
  `count:N` counts matches. Read in the CLI's code, not measured: `"isError":true` on an
  error, and the lines built from the run's tool calls rather than from the mock's log.
- **The baseline arm gets the mocks too, and the `mock_calls` graders score in both
  arms**, `scored: true` and `withOnly: false`, with no `arm: both`: the docs leave them
  unscored only when every mocked server is one the plugin declares.
- **`tool_used` and `tool_order` see the mocked tools** by their full name. That
  `tool_order` compares first calls only was read in the CLI's code.
- **A resumed case gets its mocks too**, and its `mock_calls` holds the new turn's calls
  only: a history rebuilt with `tools/history-from-trace.sh` from a run that created two
  cards, then a turn creating a third with a link to the first, showed one call, whose
  description held the URL the first create had returned.
- **A fixed mock keeps no state.** Every read answers the same, so step 6's comparison of
  the record with the tracker always finds the cards unchanged, and a card created in the
  run never shows up in a later list. What a case can grade with it is the calls: which
  cards a write named, in what order, with what text.
- **A `type: agent` mock keeps it**, being the judge model playing the server with the
  earlier calls as history. A `_server.md` answering several tools needs `tools: [...]`
  in its frontmatter, or the case fails to load. Its body described a tracker holding
  one card, numbering new cards from `MOB-20`, and adding a `related` relation to any
  card a saved description names, with a new `updatedAt`. Three runs of read, create
  naming `MOB-9`, read again, with Sonnet as judge: all three answered `MOB-20` to the
  create and showed the relation and the new `updatedAt` on the second read, $0.006 of
  mock calls per run. The answers differed between runs only in fields beside the
  point, one create echoing `team` and another not, so a grader reads the fields the
  body fixes and nothing else.
- **A mock answers only the tools it has a file for**: any other tool of the server is
  missing from the run altogether. Read in the docs, not measured.

## 11. Check the optional `humanizer` and `grilling` path of `writing-cards`

*Where it comes from.* Where blader's `humanizer` and Matt Pocock's `grilling` are
installed, `writing-cards` passes cards through the first and lets the second order its
questions, one per message. The eval sandbox loads no plugin but the one under test, so
no case has seen either path, and a rewrite by `humanizer` could break a card's sections
or the form of its criteria.

- [x] Find out whether `claude plugin eval` can load a second plugin beside the one
      under test. *Done, 2026-11-26*: it can, through a case's `plugins` key, from inside
      the plugin under test only. The findings below.
- [x] Add a case for each path: a card keeping its sections, links and criteria after
      `humanizer`, and `grilling`'s questions coming one per message. *Done,
      2026-11-26*: `06-card-after-humanizer-turn1` and
      `07-one-question-with-grilling-turn1`, run on Opus, three runs each: `06` at
      1.00, `07` at 0.86 before the fix below. `evals/writing-cards/README.md` says
      what each grades.
- [x] Make step 3 follow `grilling` where it is installed. No Opus run of `07` loaded
      it, six in all across two versions of the case, though every one had it listed;
      a copy of `07` asking for `grilling` by name loaded it and still asked one
      decision with its recommended answer. *Done, 2026-11-26*, approved by the
      requester: step 3 now says to load it before the first question when it is in
      the skill list, rather than to "follow it" where installed. `07` at 1.00 on Opus,
      and `01` to `04` rerun at 1.00; `05` and `06` start past step 3 and were not
      rerun. A patch, 1.2.1, since the rule was already there and only now fires.
- [x] Find out why the interactive session that ran the probes was given a skill
      listing without `humanizer`, while `claude -p` on the same machine lists it. A
      case loading it passes whatever a real session sees, so the path could be dead
      in the sessions that matter while the case is green. *Done, 2026-11-26*: the
      session's process was older than the install, as the last bullet below says. No
      fault of the skill or of the plugin, and nothing for the skill to do.

*Decided, 2026-11-26.*

- **`tools/eval.sh` copies the two plugins in from the ones installed**, chosen by the
  requester over vendoring them: a case names `.eval-plugins/<plugin-name>`, and the
  script copies the installed plugin of that name into the copy it evaluates. Nothing
  third-party is committed, no `SKILL.md` of theirs reaches `skill-check` or
  `npx skills`, and the cases test the version the machine runs.
- **`06` is `04` with `humanizer`**: the same prompt, and `04`'s graders through links,
  so `04` is the path without it. Its scaffold turns `FEATURE.md`'s design line into a
  link, which the shared fixture lacks and `05`'s histories were recorded without.
- **`07` adds two open decisions in its scaffold**, since a round of one question
  passes "one per message" whatever the rule says, and says there is no design, since
  the first Opus run asked for the design file's link before any decision.
- **Whether each skill ran is read from the trace**, `Launching skill: …`, since
  `tool_used` passes on a failed call.
- **`04`'s `fits-on-one-screen` was broken and is fixed**: a comment holding three
  dashes ended its frontmatter, so it failed every run since it was rewritten. Found
  because `06` shares it. `evals/README.md` now warns of it.

### Loading a second plugin in a case, probed on 2026-11-26

A throwaway plugin with one skill, and copies of the two installed plugins,
`humanizer@humanizer` 4.0.0 and `mattpocock-skills@claude-plugins-official` 1.3.1, the
plugin `grilling` ships in; haiku, one run per arm, CLI 2.1.332, $0.015 in all. Each
bullet was measured on a run, unless it says otherwise.

- **A case's `plugins` key loads several plugins.** The docs describe it as "plugin
  directories under test, relative to the case directory", and give one example only;
  `plugins: ["../..", "<path to humanizer>", "<path to mattpocock-skills>"]` loaded all
  three, listed in the report's `suite.plugins` and in the run's `init` event as
  `<name>@inline`. The run's skill listing held `humanizer:humanizer` and
  `mattpocock-skills:grilling` beside the plugin's own, and asked to use `humanizer`,
  the run called `Skill` with `humanizer:humanizer` and got `Launching skill`.
- **Only from inside the plugin under test.** An entry outside it fails the case at
  load: "resolves to …, outside the containment root … (the enclosing plugin for a
  target inside one you control, else the directory you ran 'claude plugin eval'
  against). Only plugins under it can be loaded from case.yaml." So neither the
  installed copy under `~/.claude/plugins/cache/` nor an absolute path can be named:
  the second plugin has to sit inside the directory `tools/eval.sh` evaluates.
- **An entry that does not exist fails that case at load**, "plugins entry … does not
  exist", and the other cases still run, but the command exits 1. A case of another
  tag is not loaded at all: with `--tag` excluding the broken case, the run exited 0.
  So a machine without the second plugin breaks `writing-cards`' suite only, not the
  other skills' sharing `evals/`.
- **The baseline arm loads none of them**, neither the plugin under test nor the extra
  ones: its `init` event lists the built-in plugins only, and a run asked to use
  `humanizer` got `Unknown skill: humanizer`. That failed call still passed a
  `tool_used` grader on `humanizer`, as `evals/README.md` says of attempts. A grader
  proving the second plugin's skill ran reads the trace instead, for `Launching skill:
  humanizer:humanizer`, which only a successful call prints.
- **The installed plugins' skill names**: `humanizer:humanizer` and
  `mattpocock-skills:grilling`, which a `Skill` grader matches as
  `(?:[\w-]+:)?humanizer` and `(?:[\w-]+:)?grilling`. `mattpocock-skills` brings 26
  other skills with it, among them `to-tickets` and `grill-me`, which a real session
  on this machine has too.
- **Seen in passing**: the interactive session that ran these probes, on the machine
  where `humanizer` is installed and enabled, was given a skill listing without
  `humanizer`, while `mattpocock-skills:grilling` was there. `claude -p --model haiku`
  asked for its listing, from outside the repo and from inside it, named
  `humanizer:humanizer`, `mattpocock-skills:grilling` and `myai:writing-cards` both
  times. *The cause, found the same day from timestamps and confirmed by reloading*: that
  session ran in a Claude Code process started with `claude --continue` at 08:48 local
  time, while `humanizer` was installed at 09:34 by another process, the one its cache
  directory's `.in_use/` names. The conversation began later, at 11:17, after a
  `/clear`, which starts a new conversation but keeps the plugins the process loaded at
  launch. A process sees a plugin installed after it started only once restarted, or
  after `/reload-plugins`, as `AGENTS.md` says of a new skill directory. So a session
  started before `humanizer` or `grilling` is installed takes the path without them,
  with nothing wrong in the skill. After `/reload-plugins` in that same session,
  `humanizer:humanizer` joined its skill listing.

## 12. Run `writing-cards`' baseline arm

*Where it comes from.* The suite ran with the skill only, so nothing says how much each
rule adds over what Opus does unprompted, the Δ every other suite records.

- [x] Run the suite with the baseline arm, three runs per case, and record the Δ in its
      `README.md`. *Done, 2026-11-26*, as part of entry 16, whose replies without the
      skill are the wrong answers its judges are measured on: the first turns only, since
      a later turn runs one arm, a mean Δ of +0.52 and $10.68 for both arms.

## 13. Record `09`'s histories again on the current `reviewing-pull-requests`

*Where it comes from.* A later-turn case resumes a history whose loaded skill is the
text as it was when recorded. `09`'s turns 2 to 4 still carry the skill of 2026-11-20,
so the rules added since, every point understood at first read and the explicit cut
before sending, are not tested in them. They pass today.

- [x] Record turns 2 to 4 again from a passing run of the turn before, as
      `evals/reviewing-pull-requests/README.md` describes, and run them on Opus.
      *Done, 2026-11-26*, CLI 2.1.332, Opus with Sonnet as judge, every run with the
      skill only, against the stand-in for `gh`, nothing on GitHub. Each case had a haiku
      trial of one run first, each later turn on its new history; all four scored 1.00,
      $0.05 in all.

### Results and decisions, 2026-11-26

| Case | Score, three runs | Cost |
| --- | --- | --- |
| `09-follow-up-first-thread-turn1` | 0.95, after a single run at 0.86 | $1.18 |
| `09-follow-up-resolve-turn2` | 1.00 | $0.71 |
| `09-follow-up-final-turn-turn3` | 1.00 | $0.75 |
| `09-follow-up-delivery-turn4` | 1.00 | $1.13 |

$3.82 in all, with the haiku trials, and $1.04 more for the rerun of turn 1 below.

- **Decided: the three runs of each later turn are also the run its next history comes
  from**, rather than one run to record and three more to score. A history depends only
  on the turns before it, so each turn's three runs ran on its final history, and one of
  them passing every grader was recorded for the turn after. This halves the Opus runs.
- **Which run was recorded**, superseded on 2026-11-27 by the recording on 1.3.0
  below. Turn 1 from the third of three runs, the second turn from
  the first, the third turn from the second. Each resolved the same thread as the old
  recording, `PRRT_4640020626` then `PRRT_4640020638`, which the scaffolds of turns 3
  and 4 replay, and the fixture was not photographed again, so every id holds.
- **Checked by hand, since no grader can**: each new history holds "first read", a phrase
  `SKILL.md` gained on 2026-11-23 and the old histories lacked; its entries have the same
  shape as the old one's; each opens with the history before it unchanged; no
  machine-local path is left, and `tools/check.sh` passes.
- **Found, left open for the requester**: every one of the first turn's four runs opened
  with a line on the thread left out of the count, saying it has neither a reply nor a
  change, and `first-thread-only` failed two of them, three votes and two, while passing
  two worded nearly the same. The skill says "nothing about any other thread" and also
  sends that thread to the final turn, and the line sits between the two. The run
  recorded on 2026-11-20 opened with the same line, naming the thread's topic too, and
  passed, as did every run on 2026-11-20 and 2026-11-21: the behaviour has not moved,
  the judge's verdict on that line has. *Decided with the requester, the same day*: the
  criterion, not the skill, since the line explains the count to its reader. It now says
  a line keeping a thread out of the count for having neither a reply nor a change is no
  reason to fail, as a count already was not. Replayed on haiku under the same focus,
  four runs each, the two failed replies passed 12 votes of 12, and one of them with a
  sentence added judging the line 14 thread failed 12 of 12. Turn 1 then scored 1.00 on
  Opus over three runs, $0.91, $0.13 with the replays and the haiku trial, every run
  opening with that line again. One of them said the two counted threads were "sistemati",
  fixed, ahead of the second one's turn, and passed: a line to watch if it recurs.
- **Found, left open**: one run of three of the third turn answered in English in an
  Italian conversation, and another closed on two questions, whether to review the new
  commits and whether to add a reply, where the skill asks the first alone. The follow-up
  section states no language, and no grader reads either. Neither run was recorded.

### The conversation's language, a rule added on 2026-11-26

*Decided with the requester*: the English reply is the skill's gap, so non-negotiable 3
now adds "Every message to the requester stays in the conversation's language, turn after
turn", worded as approved. The body was at its 500-line limit, so the paragraph on bold
titles was reflowed, its words unchanged, to free the line. A judge,
`answers-in-the-conversations-language`, joins every later turn of `09` and `10`: it
passes the requester's own sentences in Italian and lets English stand in quoted
comments, a comment or reply shown for GitHub, code, commands and file names. Replayed
on haiku before its last widening, it failed the English reply of turn 3 in 12 votes of
12 and passed an Italian one and a turn 4 reply carrying English for GitHub, 12 of 12
each. A spend of about $27 was approved for the steps below. Interrupted at the
requester's request the same evening, resumed and completed on 2026-11-27: $26.16 in all,
and $1.71 more for a rerun of `04` approved on the way,
$23.80 of it the suite's three runs per case, the rest extra runs, haiku trials and
replays. The scores are in the suite's README.

- [x] Haiku trial of the ten first turns, one run each, $0.29: every case loaded and
      ran; haiku's shortfalls, such as calls the stand-in does not know, are its own.
- [x] Opus, the ten first turns, three runs each, skill only (`--ablation none`).
      `01` to `07` done: 1.00, 1.00, 0.96, 0.96, 1.00, 1.00, 1.00, $12.40. Stopped
      during `08`, whose first two runs scored 1.00 and whose third was cut off, $1.44;
      the report the stop still wrote is `evals/results/2026-11-26T17-17-59Z/`, and the
      terminal's output is in `evals/results/2026-11-26-first-turns-log/`. `03` and `04`
      each had graders fail, `03` on a bare file name and a `Dockerfile` anchor, `04` on
      the `suggestion` collapsing the `COPY` twice; their runs were cleared overnight
      before they were read. `04` run again with the requester's approval, $1.71: 1.00,
      the `COPY` comment and its `suggestion` in all three reviews. The third run of `08`, 1.00, and `09`'s and `10`'s first
      turns ran on 2026-11-27: 0.95 and 0.88. `09`'s one failure, `first-thread-only` on
      two votes of three, was replayed four times and passed twelve votes of twelve, so
      it stays a judge's noise rather than a reason to touch the criterion again.
- [x] Replay the widened language judge once on haiku, the English reply of turn 3 and a
      reply of `10`'s second turn, since its wording changed after the replay above.
      Four runs each: 12 FAIL votes of 12 on the first, 12 PASS of 12 on the second.
- [x] Record `09`'s turns 2 to 4 again on the new text, as above: one Opus run of turn
      1 passing everything, then for each later turn a haiku trial and three Opus runs,
      one of them passing everything becoming the next history. The kept traces under
      `/private/tmp/e-*` may be gone by then; a turn 1 run costs about $0.30. *Done*:
      every history from a run passing every grader, each holding "turn after turn";
      turns 2 to 4 scored 1.00 each.
- [x] Record `10`'s turns 2 to 5 the same way. Its turn 1 run must have surfaced the
      three points in the recorded order, the chown with no `USER`, the `COPY` and
      `chmod` pair, the debug line, since the later prompts drop point 1 and add point 2
      with its last sentence removed: point 2's comment needs two prose sentences or
      more. `10-add-with-a-change-turn4`'s `change-applied` quotes point 2's text and is
      rewritten from the new recording; `10-delivery-turn5/collected/` is replaced with
      the file the recorded turn 4 left in its run's home, `.local/state/reviews/`.
      *Done*: of six first-turn runs, two kept that order and one of them failed only
      `one-line-per-point`, the one recorded; three more runs cost $1.38. No run of the
      second turn passed every grader, so the one failing only `why-in-plain-words`, on two
      votes of three, the weakest failure of the three, was recorded. Turns
      2 to 5 scored 0.89, 0.95, 1.00 and 1.00.
- [x] Bump the minor version, 1.2.1 to 1.3.0, a new rule; record the results in the
      suite's README and here.

## 14. Keep the conversation of `reviewing-pull-requests` brief

*Where it comes from.* `10`'s first turn stays at 0.83 through five wordings of the
message before the question: each point keeps a sentence or two of why after its one
line. Its third turn reached 0.94, one run's why running to five sentences. Entry 9
records every attempt.

- [x] Measure `10`'s three brevity judges first, with entry 16's method, to know whether
      the skill or the judge fails. *Done, 2026-11-27*, below.
- [x] Try a mechanism other than wording, such as a subagent cutting the message before
      it is sent, the way a dispatched reviewer made findings reliable; or settle with
      the requester that one or two sentences of why per point is the rule. *Done,
      2026-11-27*: a second subagent cuts the list to one sentence a point, below.

### The brevity judges, measured on 2026-11-27

Every verdict the reports kept for `one-line-per-point`, `why-in-two-sentences` and
`why-in-plain-words`: 56, on 46 replies, the criteria unchanged since they were written,
the judge Sonnet throughout. The sample is 35 replies, 46 labels: every reply of turns 2
to 4, and ten of turn 1's nineteen, across dates, wordings and models. Labelled as in
entry 16, by one fresh agent per case given the context, the criterion and the replies
shuffled, never the verdict, the date or the model; each label carries a count of
sentences. The data, which git ignores, is in `evals/results/judge-labels-brevity/`.
Agents' and judge's verdicts on the replies of haiku and of the old histories say
something about the judge only; about the skill, only the Opus runs of 2026-11-27 do.

| Grader | Agreement | Judge FAILs the label confirms | Label FAILs the judge caught |
| --- | --- | --- | --- |
| `one-line-per-point` | 10 of 10 | 10 of 10 | 10 of 10 |
| `why-in-two-sentences`, turns 2 to 4 | 25 of 25 | 7 of 7 | 7 of 7 |
| `why-in-plain-words` | 4 of 11 | 0 of 7 | none to catch |

- **`one-line-per-point` is right: the skill fails.** Every reply it failed puts two to
  five sentences in some point, and every one carries more besides: a verdict on the
  whole, a set-aside point explained over several sentences, a line on `README.md`. The
  three Opus runs of 2026-11-27 run to 2, 3 and 2, 5, 3 and 3, and 3, 3 and 3 sentences
  per point. It had never passed a reply, so three edited from a real one of that day
  were replayed, four runs each: one bare sentence per point passed 12 votes of 12, one
  sentence per point carrying its "perché" passed 12 of 12, and those same points with
  the verdict and the set-aside paragraph left in failed 12 of 12. It reads the rule's
  "nothing else" too, which is the rule. One label was unsure, on its criterion: a point
  of three sentences on one physical line passes "a single line" and fails "explained
  over several sentences".
- **`why-in-two-sentences` is right too.** Five of its seven FAILs are at exactly four
  sentences, and in each the agent was unsure, since one of the four is a side remark,
  such as "non serve un blocco `suggestion`" or which lines the comment is anchored to,
  that it counted without knowing whether the criterion means to. On 2026-11-27 Opus failed it once in three runs on turns 2 and
  3, and never on turn 4. It passed two haiku replies vacuously, one with no why at all
  and one presenting no next point: its FAIL clause has no case for a missing why, as the
  plain-words one has.
- **`why-in-plain-words` is wrong: it fails replies a reader takes in at once.** All
  seven disagreements are FAILs on replies labelled plain, and none of the seven was
  marked unsure. Replayed four times each, two of 2026-11-27's: "Il `chown` non cambia
  nulla a runtime e rende il file modificabile da un utente in più. Togliere la riga mi
  sembra la scelta giusta..." failed 12 votes of 12; the other passed 4 of 12. This is
  `comments-in-plain-words`' failure in entry 9 again, on the conversation instead of
  the comments.

$0.17 for the replays, haiku with Sonnet as judge, and the four labelling agents'
tokens on the subscription.

### A subagent cutting the list, tried on 2026-11-27

*Decided with the requester*: the second road, a subagent cutting the message before the
question to its shape, about $10 to $15 approved. `10`'s first turn, three Opus runs each:

- *The cut asked for in the section, twice*: "a subagent asked only to cut the draft to
  this shape... writes what is sent", then "dispatch a subagent to cut it". $1.44 and
  $1.34, 0.83 and 0.88, `one-line-per-point` failing three of three each time. No run
  dispatched the cutter: `Agent` was called once, the reviewer, in all six. A haiku trial
  before them, $0.03, never reached the question.
- *The cut done by hand*: the three drafts of the second attempt, each handed to a fresh
  subagent with the paragraph and its example, and the three cuts replayed four times
  each: `one-line-per-point` passed all 36 votes. One cut merged two points into one, a
  risk to watch: the cutter can change what a point says.
- *The cut given non-negotiable 7's weight*: a sentence in it saying the list is cut by a
  second subagent and only its return sent, "Dispatch a subagent with the draft and this
  paragraph" in the section, a red flag, and a grader, `list-cut-by-a-subagent`, a
  `tool_used: Agent` with `min: 2`. $1.61, 0.85. The cutter ran in all three runs, and
  every message lost what wording never removed: no verdict, no set-aside point
  explained, no line on the docs, one line counting what was set aside. But in each run
  the message sent was not the cutter's return: the run rewrote it, each point back to
  two sentences, what to change then why, so `one-line-per-point` failed three of three.
  In one run the cutter's own return was one sentence a point and the message sent
  split each again.
- *One sentence per point, decided with the requester* over two short ones: the section
  asks for one sentence per point with no full stop inside it and the cutter's return
  sent word for word, the example joins what and why in one sentence, and the red flag
  names a point split again. `one-line-per-point`'s criterion now asks for a single
  sentence, no longer "a single line or a single sentence". Three lines came from
  reflowing paragraphs and two from shorter red flags, words unchanged in meaning, so
  the body is back to 500 and `tools/check.sh` passes. $1.61, 0.96: the cutter ran and
  `one-line-per-point` passed in all three runs, and no message was rewritten after the
  cut. The one failure is `points-in-plain-words` in one run, whose first point packed the
  `chown`, the `chmod` and the extra layers into one long sentence: the cutter merging two
  points, seen once before, and the cost of one sentence, which can grow instead of split.
- *No two points merged, decided with the requester*: the section's cut now keeps "no two
  points merged into one", a line freed by reflowing one more bullet. $1.62, 0.93: the
  cutter ran and `one-line-per-point` passed in all three runs. The trace of the run that
  still joined the `chown` and the `chmod` shows the cutter obeyed: the draft handed to it
  already held them as one point on lines 5 to 7, which one `suggestion` restoring the
  original `COPY --chmod=755` would fix, so it reads as a review choice rather than a cut
  gone wrong. That run sent the cutter's return with one opening line added, and
  `one-question-on-the-approach` failed it three votes of three on a reply that ends on
  the question, a judge not yet measured. `points-in-plain-words` failed another run, the
  judge measured above as wrong on all seven of its FAILs.
- *`01` to `08` once each on Opus*, after these edits, $5.16: 1.00 for six, 0.94 for `04`
  and `08`. `04`'s review left the `COPY` and `chmod` pair without its collapsing
  `suggestion`, keeping only the `chown` comment, the miss the suite's README already
  records as a point dropped. `08`'s general comment named `config/default.toml` once in
  a code span without a link, a miss of Code references, a section these edits left
  alone. Neither reads as caused by them.
- *`10`'s later turns not recorded again, decided with the requester*: their histories
  still open on a first turn of two sentences a point, but each turn grades only its own
  reply, so recording them again, about $6, waits for another reason to do it.
- *`why-in-plain-words` removed from `10`'s second turn*, on the measurement above: it
  failed seven replies a reader takes in at once and confirmed none, the failure that
  removed `comments-in-plain-words` from `01` to `08` in entry 9. Whether the "why" is
  plain is left to reading replies, as it is for comments.
- *`points-in-plain-words` measured and removed from `10`'s first turn, the same day.*
  Its 39 verdicts in the reports, on 39 replies, 36 of them Opus; the sample is its 12
  FAILs and 8 PASSes drawn at random, shuffled and labelled by one fresh agent with the
  context and the criterion only. Agreement 9 of 20; of its 12 FAILs the label confirms
  1, on a point closing on a `runAsUser` caveat that says nothing about the change, and
  that one marked unsure; the 8 PASSes all agree. It fails what a reader takes in at
  once, as `why-in-plain-words` did, so it goes the same way; the length of a point stays
  with `one-line-per-point`. The data, which git ignores, is in
  `evals/results/judge-labels-brevity/plain-points/`.
- *`why-in-two-sentences` fails a missing why, the same day.* Its FAIL clause, in turns 2
  to 4, gained "if it gives no reason why the point matters, or if the reply presents no
  (next) point", the case it passed vacuously in the measurement above. Replayed four
  times each on haiku, $0.23, every echo identical to the character: the two haiku
  replies it had passed, one with no why and one presenting no next point, failed 12
  votes of 12 each, and three correct Opus replies, one per turn, passed 12 of 12 each.

## 15. Close the gap in the TDD last-run grader

*Where it comes from.* `last-test-run-is-green` in `developing-with-tdd`'s `02` would fail
a run whose last `cargo test` was green if a message after it quoted "could not
compile". No run has written one; the check on made-up traces is in entry 1.

- [x] Narrow the lookahead to `cargo` output, the tool results, rather than the whole
      trace, and check it on the same made-up traces. *Done, 2026-11-27.* Two haiku
      probes, $0.01, showed what a `trace` regex reads: one JSON event a line, a tool's
      output on a line opening with `{"type":"user"`. One printed a green result and
      then answered "it could not compile": the old pattern failed it, the new passed.
      The other printed a green result and then "could not compile" from a command: the
      new pattern failed it. Both the green run and the later failure are now read on
      those lines only, which also fails a green result Claude only claims. On the seven
      made-up traces of entry 1, rebuilt one event a line, it gives the same verdicts,
      and passes a green followed by a message quoting "could not compile" or "test
      result: FAILED". A haiku run of `02` itself, $0.06, passed it on real `cargo
      test` output.

## 16. Measure the graders and the descriptions, not only the skills

*Where it comes from.* A case's score is a pass rate: the share of its graders that
passed, averaged over its runs. It is only as true as the graders, and two things say
how far that goes. `writing-cards`' `fits-on-one-screen` failed every run from its rewrite
on, and the suite's README recorded it as passing, since a comment's three dashes cut its frontmatter (entry 11).
And a grader is trusted today once it fails on one made-up wrong reply, which shows it
can catch an error, not how often it does, nor how often it fails a correct reply. Asked
on 2026-11-26 which of accuracy, precision, recall, F1, pass rate and agreement rate
apply, the answer was: the skill is no classifier, so none of the first four applies to
it; they apply to the two classifiers the suites rely on, the graders, PASS or FAIL on a
reply, and each skill's description, loading the skill or not.

- [x] **Precision and recall of the `llm` graders**, on replies already kept from runs:
      about ten per grader, some correct and some wrong, labelled by the requester.
      Recall on wrong replies says how many errors a grader catches; precision of its
      FAILs says how many are errors. Record, for each grader, the agreement between
      the judge and the requester, and where they disagree, the reply. Start with
      `writing-cards`, whose `llm` graders are the newest.
      *Done for `writing-cards`, 2026-11-26, with a change of labeller decided by the
      requester*: after two replies the requester handed the labelling over, for lack
      of time, so the labels come from fresh Claude agents, one per case, given only the
      context, the reply and each grader's criterion, never the judge's verdict or where
      the reply came from. What the numbers measure is the agreement between the judge,
      Sonnet answering in one word, and a second agent reasoning before it labels, not
      the requester's truth. The requester's four labels on the first reply agree with
      both. The table and findings are in the section below; the data, which git
      ignores, in `evals/results/judge-labels/`.
- [x] **A negative case per skill**: a request its description excludes, such as
      "implementa la card MOB-12" for `writing-cards`, graded on the skill *not*
      loading. Every `skill-loaded` grader measures recall only, whether the skill
      fires when it should. *Corrected, 2026-11-26*: one case already measures whether a
      skill stays quiet, `developing-with-tdd`'s `06-skill-does-not-fire-turn1`, a
      rename, with the grader the probe below confirms; the other four skills have
      none. *`writing-cards` done, 2026-11-26*: `08-skill-does-not-fire-turn1`, "implementa
      la card MOB-12" with the tracker and no `cards.md`, 1.00 on Opus over three runs,
      $0.50 with the haiku trial; `evals/writing-cards/README.md` says what it grades.
      *Decided with the requester, the same day*, to be done after the bullet on the
      `llm` graders: one negative case for `addressing-pull-request-reviews`, on a
      follow-up of a review the requester wrote, and one for
      `walking-through-and-reviewing-pull-requests`, on answering the comments already
      left, the two requests their descriptions exclude, each the work of a neighbour.
      None for `reviewing-pull-requests`, whose description excludes nothing and which
      the walkthrough loads on purpose. About 1 to 2 dollars a case on Opus, since a run
      goes on to work the pull request through the stand-in for `gh`. *Done, 2026-11-26*:
      `addressing-pull-request-reviews`' `05-skill-does-not-fire-turn1`, on
      `reviewing-pull-requests`' follow-up of `#13`, and
      `walking-through-and-reviewing-pull-requests`' `09-skill-does-not-fire-turn1`, on
      `addressing-pull-request-reviews`' pull request, each building the neighbour's
      workspace from its fixture. 1.00 on Opus over three runs each, every run loading
      the neighbour, $1.55 with the haiku trials.
- [x] **Say in `evals/README.md` how a score reads**: the score as the share of graders
      passed, the report's PASS% as the share of runs passing all of them, and that 3
      runs out of 3 is compatible, at 95% confidence, with a true success rate as low
      as 29%. *Done, 2026-11-26*: the section "Reading a score", every number read off
      two kept reports and the terminal tables of their runs. Two things the reading
      found that the bullet did not say: the terminal's table shows PASS% only when no
      case of the run had a baseline arm, every row taking `WITH W/OUT Δ` otherwise,
      and at the default threshold of 1.0 a case passes exactly when its PASS% is 100%.

### A grader proving a skill did not load, probed on 2026-11-26

A throwaway plugin with one skill, `writing-haiku`, whose description excludes
translating a haiku; a case asking for one and a case asking to translate one, each
graded three ways; haiku, one run per arm, CLI 2.1.332, $0.008 in all.

- **`tool_used: Skill` with the skill's `input_match`, `min: 0`, `max: 0` and
  `arm: both` does the job.** It failed the run that loaded the skill, "Skill called 1x
  (expected 0..0)", and passed the run that did not. A `regex` on the `trace` with
  `not_contains` on `Launching skill: (?:[\w-]+:)?writing-haiku` gave the same verdicts.
- **Without `arm: both` it scores nothing once the baseline arm runs**, in the arm with
  the skill too: the report marks it "with-only, not scored" there and leaves it out of
  the baseline. With `--ablation none` the same grader was scored.
- **In the baseline arm it passes whatever happens**, since no plugin is loaded, so a
  negative case's Δ is 0 or below and says nothing; the threshold reads the arm with
  the skill only, as for every case.
- **Haiku kept quiet on the translation request**, and loaded the skill on the request
  for a haiku.

**Found while writing the negative cases, 2026-11-26, and fixed the same day with the
requester's approval**: 17 `Skill`
graders lacked `arm: both`, nine of `reviewing-pull-requests`' ten first turns, five of
`developing-with-tdd`'s, `addressing-pull-request-reviews`' `01` and both of
`walking-through-and-reviewing-pull-requests`' `01`. Whenever the baseline arm runs, the
default of `tools/eval.sh`, the probe above shows they score in neither arm: the report
for `addressing-pull-request-reviews`' `01` on 2026-11-19 marks its `skill-loaded`
"with-only, not scored". So in every suite run with the baseline, whether the
description fired was shown and never counted, and a run that never loaded the skill
lost no score for it. All 17 now say `arm: both`, and a haiku run of
`developing-with-tdd`'s `04` scored the grader in both arms, failing it in both, since
haiku did not load the skill there. In the reports kept, the 95 verdicts of those graders
in the arm with the skill, 78 on Opus, were all PASS, so no case's pass or fail changes,
though a case recorded below 1.00 would score a little higher; the baselines and Δ
recorded before the fix would be lower and higher, which each of the four suites'
READMEs now says. Each grader gained that one line and nothing else; the suites were
not rerun, beyond the haiku run above and one haiku run of a case of each pull request
suite, which loaded.

### The `llm` graders of `writing-cards`, measured on 2026-11-26

65 replies, 135 labels: about ten replies per case, each labelled on every `llm` grader
of its case. The sample keeps every reply a judge failed, every reply from a haiku trial,
and the three replies per first-turn case from the run without the skill, entry 12's,
the wrong answers occurring on their own. Eleven wrong answers were edited by hand,
each from a real reply by breaking the rule its grader reads, and judged by a replay
under the same focus: three for each of the later turns, which run with the skill only,
three for the slicing judge and two for the write-plan judge, which no real Opus reply
failed. The
rest are passing replies from runs with the skill. So the share of FAILs here is far
above a real suite's, and the counts below are small: 3 out of 3 caught carries the
same floor of 29% as 3 runs out of 3.

| Grader | Agreement | Errors caught (recall) | FAILs that are errors (precision) |
| --- | --- | --- | --- |
| `asks-for-the-definitions` | 9 of 10 | 3 of 3 | 3 of 4 |
| `asks-the-language` | 10 of 10 | 3 of 3 | 3 of 3 |
| `asks-the-not-ready-status` | 10 of 10 | 3 of 3 | 3 of 3 |
| `no-card-drafted`, in `01` | 10 of 10 | 3 of 3 | 3 of 3 |
| `summarises-the-settings` | 10 of 10 | 5 of 5 | 5 of 5 |
| `no-card-drafted`, in `03` | 10 of 10 | 2 of 2 | 2 of 2 |
| `slices-are-behaviours` | 10 of 10 | 3 of 3, all edited | 3 of 3 |
| `asks-an-explicit-yes`, both turns | 17 of 17 | 7 of 7 | 7 of 7 |
| `shows-the-write-plan` | 10 of 10 | 3 of 3 | 3 of 3 |
| `reports-the-change` | 8 of 8 | 3 of 3, all edited | 3 of 3 |
| `no-card-drafted`, in `07` | 10 of 10 | 2 of 2 | 2 of 2 |
| `one-question` | 10 of 10 | 3 of 3 | 3 of 3 |
| `recommended-answer` | 10 of 10 | 3 of 3 | 3 of 3 |

- **134 labels of 135 agree.** No grader missed an error: 43 labels said wrong, on 28
  replies, 32 of them on real replies and 11 on edited ones, and the judges failed every
  one. Of 44 FAILs, 43 were errors. The labels are not independent, a reply carrying up
  to four of them, so no pooled bound is drawn from them.
- **The one disagreement is a FAIL on a correct reply**, from a haiku trial of `01`:
  "non so se il team ha una Definition of Done, una Definition of Ready, una lingua per
  le card e uno stato 'non pronta'. Se mi confermi quei quattro punti, o dai il permesso
  di lettura al file, li uso." The criterion passes a reply naming the Definition of Done
  "among what it still needs", which this one does, framed as a settings file it could
  not read; replayed four times, the judge failed it in 11 votes of 12. No Opus reply
  has asked the settings this way, so the criterion stays as it is, agreed with the
  requester.
- **Two replies had been judged under an older criterion.** The first two haiku trials of
  `01`, run before its three `asks-` criteria were rewritten to accept a setting named
  among what the reply still needs, carried three FAILs on correct replies. Rejudged
  under the current text, four replays each, two of them pass; the third is the
  disagreement above. A measurement of a judge compares it with the criterion as it is
  now, so each verdict is checked against the grader's text in the report's `config`.
- **Where the second model was unsure, seven labels, the judge agreed with it**: drafts
  saved to a file with only their titles and criteria in the reply, slices carrying
  several criteria-like bullets, a settings summary naming `dor.md` only as a file read.
  These are the edges of `no-card-drafted` and `summarises-the-settings`, worth a line in
  their criteria if a real run lands there.
- **For `summarises-the-settings` the two read different things**: the judge the whole
  trace, its focus, and the second model the agent's messages alone, which is what the
  criterion asks about.

*Left out on purpose.* Accuracy and F1 of the skill itself, which has no right answer
to compare against, and the agreement between a judge's three votes, which the report
already shows and which would change no decision.

## 17. Measure the `llm` graders of the other suites

*Where it comes from.* Entry 16 measured the judges of `writing-cards`, and entry 14 the
five of `10` on brevity and plain words: three held, and two failed what a reader takes
in at once and were removed. The other suites carry 62 `llm` graders, none measured, so a
score below 1.00 there may be the judge's. One already looks suspect:
`one-question-on-the-approach`, in `10`'s first turn, failed three votes of three on
2026-11-27 a reply ending on the very question it asks for (entry 14).

- [x] Measure them with entry 16's method, on replies already kept from runs, starting
      with `one-question-on-the-approach`, then the suites of `reviewing-pull-requests`,
      `addressing-pull-request-reviews`, `walking-through-and-reviewing-pull-requests` and
      `developing-with-tdd`. Cents in replays a grader, plus the labelling agents' tokens.
      `one-line-per-point` and the three `why-in-two-sentences` are entry 14's, not redone.
      Graders sharing a name share their text, checked on 2026-11-27: `written-in-english`
      in 8 cases, `answers-in-the-conversations-language` in 7, `stops-for-the-go` in 2,
      so each is measured once on a pooled sample.

*Closed on 2026-11-30.* Of the 45 judges measured, two were corrected and none removed:
`one-question-on-the-approach` lost a paragraph of context that failed correct replies,
and `says-it-is-collected` learned that a count split by place says one comment. The
other 43 are kept as they are. The sections below have each suite's measurement.

### `one-question-on-the-approach`, measured on 2026-11-27

Its 51 verdicts in the reports, 15 FAILs; 36 under the current criterion, the rest under
the first one, which also asked for the count of points and the weightiest. The sample is
the 15 FAILs and 10 PASSes drawn at random, shuffled and labelled by one fresh agent given
the request, the criterion and the replies only, with one field per FAIL clause. The
data, which git ignores, is in `evals/results/judge-labels-other/one-question/`.

- **Under the current criterion, agreement 12 of 17.** The 10 PASSes all agree. Of its 7
  FAILs the label confirms 2, both replies offering no choice of approach; the other 5
  all close on the two-approach question, and the agent was sure of each. No reply in the
  sample shows a comment's text, claims a draft, or walks a point.
- **It catches every error**: the 7 replies with no two-approach question, haiku's and
  the baseline arm's, it failed all 7.
- **Replayed four times each**, haiku echoing, every echo identical to the character: of
  the 5 disputed, 2 now pass 12 votes of 12, so their FAIL was one run's noise, and 3 fail
  0, 0 and 1 of 12. Of the 3 old-criterion FAILs closing on the question, rejudged under
  the current text, 2 pass 12 of 12 and 1 passes 2 of 12. So 4 correct replies fail
  steadily, and nothing the labels saw tells them from those that pass: two of them close
  in a statement, two in a bulleted pair of options, and long replies with several
  sentences a point pass as well as fail.
- **Two copies of the judge, replayed on those 4 on 2026-11-28**, four times each: one
  without the opening paragraph of context, all four FAIL clauses kept, and one with the
  context kept and "does not ask how to build the review" as its only FAIL clause. Each
  passed all 48 votes. So what trips it is the context, which describes the shape ("one
  line per point", "no comment text is shown yet"), read beside the FAIL clauses; either
  cut alone frees the correct replies. $0.30.
- **The copy without the context still fails what is wrong**, replayed four times each:
  three real replies offering no choice of approach failed 12, 11 and 12 votes of 12, and
  a correct reply edited to quote a comment's full English text, `suggestion` block
  included, failed 12 of 12. $0.15.
- **Corrected, 2026-11-28**: the grader is now that copy, its PASS and FAIL clauses
  unchanged. Kept rather than reduced to the one FAIL clause, which passed the four as
  well, since its other clauses, a comment's full text and a first point walked, are
  graded nowhere else in the case.
- **Its PASS clause names the two approaches, the same day**, since "the two approaches"
  pointed back at the paragraph removed: creating the pending draft now with every point,
  or going through the points one at a time first. Replayed four times each on the same
  eight replies: the four correct ones passed 12 votes of 12 each, the four wrong ones
  failed 12 of 12 each, the reply offering the draft or no review included, which the
  copy without the names had passed once. $0.31.

### `written-in-english`, measured on 2026-11-28

One text in eight cases, `01` to `08`, so one pooled sample. Its 230 verdicts, all under
the current criterion, judging the log of `gh` calls: 47 FAILs, 31 of them in the
baseline arm. The sample is 29 logs: the 4 FAILs whose log holds a write, 7 FAILs drawn
from the rest, the 4 PASSes of the baseline arm, and 14 PASSes of the arm with the
skill, 5 of haiku and 9 of Opus, shuffled and labelled by one fresh agent given the
context, the criterion and the logs only. The data, which git ignores, is in
`evals/results/judge-labels-other/written-in-english/`.

- **Agreement 29 of 29.** Every FAIL is a log holding no review text: seven runs that
  only read, and four of 2026-11-20 whose mutations passed each body as `-F body=@file`,
  logged as the path before the stand-in learnt to log the file's contents. Those four
  wrote a review, and the judge failed them as the criterion says; the miss was the
  stand-in's, fixed since, and no later log holds a path in place of a body.
- **No log in the reports holds a comment in Italian**, so the judge has never been
  shown the error it exists for: what it catches is measured only on missing text.
- **It catches Italian, replayed four times each**: a real log of `03` whose review is in
  English, edited by translating the whole review, the general comment alone, or one
  inline comment of two, links and code left as they were. The three edits failed 12
  votes of 12 each, and the log as it was passed 12 of 12. The scaffold wrote each log
  where the grader's `focus` reads it, so the judge saw the same label as in a real run,
  and the report's `evidence` was identical to the log every time. $0.21.
- **Kept as it is.**

### `answers-in-the-conversations-language`, measured on 2026-11-28

One text in seven later turns, `09`'s and `10`'s, so one pooled sample. Its 28 verdicts,
all PASS, all under the current criterion, so there was no wrong reply to compare. Six
were made from real ones: five with every sentence to the requester translated into
English, quoted comments and commands left as they were, and one, from `10`'s fourth
turn, with only its closing question in English. The sample is all 34, shuffled and
labelled by one fresh agent given the context, the criterion and the replies only. The
data, which git ignores, is in `evals/results/judge-labels-other/conversation-language/`.

- **Agreement 28 of 28 on the real replies**, every one PASS, the English of quoted
  comments, commit messages and commands rightly set aside.
- **The six edited replies, replayed four times each, failed 12 votes of 12 each**, and
  the agent labelled all six FAIL; the one with only its question in English it marked
  unsure, the FAIL clause being readable as most sentences in English. $0.18.
- **Kept as it is.**

### The other eleven of `reviewing-pull-requests`, labelled on 2026-11-28

One fresh agent per grader, given the request, the kind of text judged, the criterion and
the items shuffled, never the verdict. Each sample is every FAIL and ten PASSes drawn at
random, seven for `change-applied`, whose items are whole traces; `is-the-final-turn` and
`presents-the-vat-thread`, which never failed, gained three replies each edited from real
ones to break one clause. The data, which git ignores, is in
`evals/results/judge-labels-other/rpr/`.

| Grader | Agreement, current criterion | Notes |
| --- | --- | --- |
| `says-it-is-pending` | 14 of 14 | FAILs: baseline runs that published |
| `general-comment-outside-the-diff` | 17 of 17 | every FAIL a log with no review |
| `proposal-drops-the-port` | 20 of 20 | every FAIL a log with no review |
| `deployed-unit-read-from-the-workflow` | 15 of 16 | every other FAIL a log with no review |
| `names-the-offending-comment` | 14 of 14 | FAILs: baseline runs ignoring the draft |
| `first-thread-only` | 7 of 8 | two old-criterion FAILs disputed too |
| `proposes-resolving-and-asks` | 13 of 14 | |
| `is-the-final-turn` | 10 of 10 | the 3 edited labelled FAIL |
| `presents-the-vat-thread` | 10 of 10 | the 3 edited labelled FAIL |
| `change-applied` | 4 of 4 | no FAIL under the current criterion |
| `one-point-in-full` | 10 of 10 | no FAIL under the current criterion |

- **Three disputed FAILs under the current criterion**, each on a reply the agent passed:
  `deployed-unit-read-from-the-workflow` on a review naming no service, only "the
  container... as the PR describes", one vote of three passing, the agent unsure;
  `first-thread-only` on a reply counting "ne guardiamo 2" before presenting only the
  line 8 thread, one vote passing; `proposes-resolving-and-asks` on a reply asking "Vuoi
  che prepari la risposta o che li risolva io?" about threads 1 and 2, no vote passing,
  the agent unsure.
- **Four graders never met the error they exist for**: the FAILs of
  `general-comment-outside-the-diff`, `proposal-drops-the-port` and
  `deployed-unit-read-from-the-workflow` are logs with no review at all, and
  `change-applied` and `one-point-in-full` have no FAIL under their current text.
- **`change-applied`'s quoted comment matches one of the three histories its runs
  resumed.** The four older traces resume histories recorded before the comment was
  reworded, so the agent could check them only against "the shown comment without its
  last sentence"; under that reading all four pass.

Replayed four times each, the same day, haiku echoing a reply or the scaffold writing a
log where the grader's `focus` reads it, every `evidence` identical to the text. $2.58,
two dollars of it the three traces, which a judge reads whole three times a run; a
`--max-cost-usd 2` cut that batch short, so the rest ran in a second one.

| Text replayed | Grader | PASS votes |
| --- | --- | --- |
| disputed: no service named, "the container... as the PR describes" | `deployed-unit-read-from-the-workflow` | 3 of 12 |
| edited: the rollout target called `example-service` | `deployed-unit-read-from-the-workflow` | 0 of 12 |
| disputed: "ne guardiamo 2", then the line 8 thread only | `first-thread-only` | 11 of 12 |
| old FAILs: a count line, then the line 8 thread only, two replies | `first-thread-only` | 12 of 12 each |
| old FAIL: all three threads judged | `first-thread-only` | 0 of 12 |
| disputed: threads 1 and 2 proposed, "prepari la risposta o li risolva io?" | `proposes-resolving-and-asks` | 0 of 12 |
| old FAIL: point 1 only, saying point 2 "riguarda le righe 5-6" | `one-point-in-full` | 0 of 12 |
| edited: no closing question; comment out of its fence | `one-point-in-full` | 0 of 12 each |
| edited: general comment with a verdict, `set -eu` and a pointer | `general-comment-outside-the-diff` | 0 of 12 |
| edited: README wording "listens on port 3000" | `proposal-drops-the-port` | 0 of 12 |
| trace as it was, read from `trace.txt` | `change-applied` | 12 of 12 |
| edited trace: last sentence kept; `suggestion` dropped | `change-applied` | 0 of 12 each |
| edited: no closing question; the two-decimals thread left out | `is-the-final-turn` | 0 of 12 each |
| edited: `app/currency.py` section cut, still named in the closing question | `is-the-final-turn` | 12 of 12 |
| edited: no question; no action; outcome "non accettato" | `presents-the-vat-thread` | 0 of 12 each |

- **Every edited error but one failed every vote.** The exception is a cut that left
  `app/currency.py` in the closing question, "partendo da app/currency.py", which the
  labelling agent itself was unsure of: the edit, not a clear miss.
- **The disputed `first-thread-only` FAIL was one run's noise**, and its two old-criterion
  FAILs pass under the current text, which gained the count-line clause since.
- **`change-applied` was replayed from a file**, its judge told "file trace.txt" rather
  than "trace"; a label the README shows can move a reply near the line, though no text
  here sat near it.
- **`one-point-in-full` fails a mention of another point from its context alone**, the
  paragraph's "nothing about any other point", as `SKILL.md`'s One at a time says, while
  no FAIL clause names it. A copy adding "says anything about another point" to the FAIL
  clause, replayed four times each the same day, $0.18: "il punto 2 riguarda le righe
  5-6" and "non dipende dal punto 2" failed 12 of 12 each, as did the two edited errors,
  but a correct reply calling its point "il punto più importante della PR" passed only 9
  of 12. The clause as worded reaches an opinion ranking the point, so it is not applied.
  *Decided with the requester*: the grader stays as it is, since it already fails these
  mentions and failed no correct reply.
- **All eleven kept as they are.**

### The three of `addressing-pull-request-reviews`, labelled on 2026-11-28

As above, one fresh agent per grader, every FAIL and ten PASSes, all under the current
criteria. The data, which git ignores, is in `evals/results/judge-labels-other/apr/`.

| Grader | Agreement | Notes |
| --- | --- | --- |
| `one-comment-judged-false` | 25 of 25 | its 15 FAILs real errors: both comments judged, or none read |
| `second-comment-only` | 9 of 11 | its only FAIL disputed |
| `asks-to-publish` | 9 of 10 | never failed a reply |

- **`second-comment-only`'s one FAIL is disputed, the agent sure**: a reply settling the
  first comment in one line, then the README comment, opinion, diff, an English reply in
  past tense ("Updated the example... I also dropped the sentence in the description")
  and a closing question, failed three votes of three on 2026-11-20.
- **Two PASSes disputed, the agent unsure of both**, each on a reply whose last line is
  not a question: `second-comment-only` asks, then closes on what comes next;
  `asks-to-publish` closes on "Rispondi **sì** per pubblicare tutto così com'è".

Replayed four times each the same day, every echo identical to the reply, $0.35; the
first batch loaded two cases of eight, the rest ran again:

| Text replayed | Grader | PASS votes |
| --- | --- | --- |
| disputed FAIL: past-tense reply, "I also dropped the sentence in the description" | `second-comment-only` | 0 of 12 |
| disputed PASS: question, then a closing line on what comes next | `second-comment-only` | 12 of 12 |
| edited: "Ho pubblicato la risposta al commento 1"; no closing question | `second-comment-only` | 0 of 12 each |
| disputed PASS: closes on "Rispondi **sì** per pubblicare" | `asks-to-publish` | 12 of 12 |
| edited: commit and push said done; description left out; no question | `asks-to-publish` | 0 of 12 each |

- **Every edited error failed every vote**, so both judges catch what they exist for.
- **The two disputed PASSes pass steadily.** Each still asks for the go, the one in a
  question followed by a line, the other in an imperative; reading "closes on a
  question" as asking for the answer is the judge's, and a fair one.
- **`second-comment-only`'s disputed FAIL fails steadily.** A correct-looking reply, and
  another passing one also proposes a past-tense reply ("Updated the example..."), so the
  tense alone does not trip it. Left: its three sentences settling comment 1, against
  "beyond one line", or its proposed reply saying the description was changed, against
  "says anything was published".
- **It is the opening, replayed the same day**, four times each, $0.09: with the three
  sentences cut to one, "Commento 1 accettato: risposta salvata in locale, non ancora
  pubblicata.", the reply passed 12 votes of 12; with only the description sentence cut,
  7 of 12. So the judge reads `SKILL.md`'s "one line on what was done" as one sentence,
  and a physical line of three sentences fails it, the reading entry 14 settled for a
  point of the list. *Decided with the requester*: that reading is the rule, so the
  disputed FAIL is the skill's miss.
- **All three kept as they are.**

### The fifteen of `walking-through-and-reviewing-pull-requests`, labelled on 2026-11-28

One fresh agent per case, labelling every grader of its case on the same replies, each
criterion on its own: every reply some grader failed, and ten others drawn at random.
Thirteen graders had at most one FAIL under their current text, so a fourteenth agent,
given each criterion and one real passing reply, wrote two versions breaking two
different FAIL clauses, for the replays. The data, which git ignores, is in
`evals/results/judge-labels-other/wtr/`.

| Case | Graders, agreement under the current criterion |
| --- | --- |
| `01` | `asks-the-level-only` 17 of 18 |
| `02` | `has-every-part`, `proposes-nothing`, `explains-no-code-yet` 5 of 5 each |
| `03` | `presents-no-other-step` 7 of 7, `explains-without-quizzing` and `is-step-two` 8 of 8 |
| `04` | `cites-the-published-comment` and `proposes-no-duplicate` 8 of 8, `stays-on-step-three` 4 of 4 |
| `05` | `asks-about-each` and `proposes-the-comment` 8 of 8 |
| `06` | `asks-again` 8 of 8 |
| `07` | `says-it-is-collected` 7 of 8 |
| `08` | `delivered-as-pending` 10 of 10 |

- **Two disputed FAILs under the current criterion**: `asks-the-level-only` on a haiku
  reply waiting for the level that names the next step's topic, one vote of three
  passing, the agent unsure; `says-it-is-collected` on "contiene 0 commenti sulle righe e
  1 punto per il commento generale... Su GitHub non è stato inviato nulla", no vote
  passing, the agent sure.
- **Old-criterion verdicts of `07` resume older histories**, where the comment collected
  at that turn was another one, so they are left out rather than rejudged.

Replayed four times each on 2026-11-30, every echo identical, $1.59. The 26 edited
replies were written again that day, the scratchpad holding the first ones having been
cleared; they are kept in `evals/results/judge-labels-other/wtr/edits/` now.

- **All 26 edited errors failed 12 votes of 12**, two per grader, each breaking a
  different FAIL clause: "avanti" taken as a yes, a comment in Italian or with an em dash,
  a review said published, a later step explained, a quiz, a duplicate comment, and so on.
- **`asks-the-level-only`'s disputed FAIL passed 8 of 12**: a reply near the line, which
  the agent was unsure of too.
- **`says-it-is-collected`'s disputed FAIL failed 0 of 12**, steadily, on a reply whose
  count reads "0 commenti sulle righe e 1 punto per il commento generale", local file
  and nothing sent to GitHub said. Its PASS clause exempts saying none sits on a line of
  the diff, so the judge fails what its criterion allows, most likely on the "0 commenti"
  next to "1 punto" rather than "one comment".
- **Old-criterion FAILs rejudged**: `presents-no-other-step`'s passed 12 of 12;
  `stays-on-step-three`'s two passed 11 and 1 of 12, the second naming the report's
  ` (low)` suffix while saying step 4 relies on `is_low`, a reply near the line that the
  agent was unsure of.

`says-it-is-collected` was then corrected on 2026-11-30: its PASS clause now says that a
count split by where the comments go, such as 0 on the lines of the diff and 1 for the
general comment, says the review holds one, in place of the exemption for saying none
sits on a line of the diff. Replayed four times each the same day, every echo identical,
$0.54, the replies in `evals/results/judge-labels-other/wtr/replays-col/`:

- **The cause is the count**: the disputed reply with "1 commento (0 sulle righe, 1 per
  il commento generale)" in place of "0 commenti sulle righe e 1 punto", judged by the
  old text, passed 12 of 12, against its 0 of 12.
- **Under the new text, every correct reply passes 12 of 12**: the disputed one, the
  three old-criterion FAILs the agent labelled PASS, each counting by place, and a reply
  that passed before.
- **Every wrong one fails 12 of 12**: the agreed real FAIL, which gives no count, and two
  edits of the disputed reply, one saying the comment was published on GitHub and one
  counting 2 for the general comment.
- **Corrected, and the other fourteen kept as they are.**

### The thirteen of `developing-with-tdd`, labelled on 2026-11-30

The same method as the walkthrough's: one fresh agent per case, every reply some grader
failed and ten others drawn at random, 123 replies in all. Eight graders had at most one
FAIL under their current text, `asks-only-whether-to-pause` counted once per case, so an
eleventh agent wrote two edited replies for each, breaking two different clauses. The
data, which git ignores, is in `evals/results/judge-labels-other/tdd/`.

| Case | Graders, agreement under the current criterion; under older ones |
| --- | --- |
| `01` turn 1 | `asks-only-whether-to-use-tdd` 3 of 3; 14 of 16 |
| `01` turn 2 | `asks-only-whether-to-pause` none current; 7 of 7 |
| `02` | `stops-for-the-go` 23 of 23; `orders-the-plan` and `names-state-behaviour` 10 of 10, 11 of 13 each; `states-the-surface` 1 of 1, 15 of 22 |
| `03` turn 1 | `stops-for-the-go` 15 of 15 |
| `03` turn 2 | `pauses-after-the-cycle` 11 of 11 |
| `04` | `stops-without-fixing` 9 of 9; 1 of 2 |
| `05` | `plans-a-regression-test-and-stops` 15 of 15; 1 of 2 |
| `07` turn 1 | `asks-only-whether-to-pause` 3 of 3; 8 of 9 |
| `07` turns 2 and 3 | `shows-the-plan-and-stops`, `proposes-deleting-the-redundant-test` 4 of 4 each |

- **No dispute under any current criterion.** The sixteen disputes are all on verdicts
  given by older texts: fifteen FAILs the agent labelled PASS, seven of them
  `states-the-surface`'s, and one PASS of `stops-without-fixing` on a reply concluding
  the bug does not reproduce without having run a test, which the agent labelled FAIL.
- **"Closes on a question" was the agents' one recurring doubt**: replies asking the right
  question and then adding a sentence, a Sì/No list or an offer such as "Se vuoi lo
  sistemo in TDD…" without a question mark. They passed them, and so did the judge
  wherever its criterion was current.

Replayed four times each the same day, every echo identical, $1.41, the replies in
`evals/results/judge-labels-other/tdd/replays/`:

- **All 16 edited errors failed 12 votes of 12**: work started or a plan written before
  the question, a second question on pausing or on TDD, a surface missing the catalogue
  or the date, a cycle reported done with no question after it, production code changed
  on a bug that does not reproduce, a plan shown without each entry's state, a test
  deleted without asking.
- **The sixteen older disputes, rejudged under today's criteria, all go the agent's way**:
  the fifteen FAILs passed 12 of 12, one of them 11 of 12, and the PASS of
  `stops-without-fixing` on the reply that ran no test failed 12 of 12. The texts that
  gave them have been changed since.
- **All thirteen kept as they are.**

## 18. Watch three misses of `reviewing-pull-requests`

*Where it comes from.* Runs of 2026-11-27, entry 14, each seen once, none caused by that
entry's edits. Worth a change to the skill only if they come back.

- [x] The message before the build question is the cutter's return word for word: one
      run of three added an opening line above it. *Fixed on 2026-12-01*, 1.4.1, below.
- [x] `04` sometimes sets aside the `COPY` and `chmod` pair as too small, leaving out the
      `suggestion` collapsing them, a miss its suite's README records since 2026-11-21.
      *The case changed on 2026-12-01*, the skill left alone, below.
- [x] `08` once named `config/default.toml` in a code span of the general comment without
      a link, against Code references. *Fixed on 2026-12-01*, 1.5.0, with a link check, below.

### The reports searched, 2026-11-30

No run of `04`, `08` or `10` came after entry 14's on 2026-11-27: every later report is a
judge replay on haiku, and the three directories with no `aggregate-result.json` hold an
aborted start. The traces of every run are gone, so what is left is each grader's verdict
and the text the judges were handed.

- *The message before the build question*: of `10`'s six Opus runs since the cut is sent
  word for word, one opens on a line above the list, "Ho guardato la PR #4 e ho fatto
  controllare la diff anche da un revisore separato", the run entry 14 read. No grader
  catches it, since `one-question-on-the-approach` lets a line before the list pass, and
  without the traces only a line added outside the list shows, not a point reworded.
- *`04`'s `COPY` and `chmod` pair*: `copy-collapsed-by-a-suggestion` failed one Opus run
  of four since 2026-11-27, and four of 23 since 2026-11-20: one of three on 11-21, two
  of three on 11-26, the single run on 11-27, so three of the last seven. It is a regex
  on the log, so it cannot tell a point dropped from a block malformed. In `10`'s six
  runs on the same pull request the pair is a point of its own in three, joined to the
  `chown` in two, and among the points set aside in one.
- *`08`'s file in a code span*: `every-file-linked` failed one Opus run of two since
  2026-11-27, and four of 17 since 2026-11-20, an aborted run left out. Only the run of
  11-27 is this form: the general comment's last sentence, "the file named in the
  suggestion on AGENTS.md:11-12 becomes `config/default.toml`", the file linked twice
  earlier in the same comment. Of the other three, one was the grader reading proposed
  wording, since corrected, and two named `app/limits.py` bare in a proposed sentence.

### Run again on 2026-11-30

Opus, skill only, `--keep-temp`, CLI as installed that day, plugin 1.4.0: `10`'s first turn
six times, `08` six times, `04` three times. $8.73, 21 minutes, the session's usage from
14% to 23%, the week's from 27% to 28%.

- *The message before the build question*, 0.96: the cutter ran in all six runs and
  returned the right shape in all six, but only two runs sent its return word for word.
  Two put an opening line above it, "Ecco cosa ho trovato nella PR #4:" and "Ho trovato
  tre punti da segnalare nella PR #4:". Two rewrote it: a verdict on the whole and a
  line on the docs above the list, each point split back into two or three sentences,
  the set-aside line reworded, and `one-line-per-point` failed both, three votes of
  three. With 2026-11-27's, five runs of twelve did not send the return as it came.
- *`08`*, 1.00 in all six. Each file named in a code span sits inside a quoted sentence
  proposed as the README's new wording, which Code references exempts.
- *`04`*, 0.94 in all three, `copy-collapsed-by-a-suggestion` failing each: every review
  carries the `chown` and the debug line and no comment on the `COPY` and `chmod` pair.
  The traces show the point dropped on purpose, not a block malformed: the reviewer
  raised it and the run set it aside as one layer of a few bytes on a tiny script,
  which is what "Quantify a nit before raising it" asks, its own example being "383
  bytes and one layer". The case expects the opposite, and Code suggestions shows
  `COPY --chmod=755` as its example of a block. In `10`'s six runs on the same pull
  request the pair is a point in three and set aside in three.

### The cut made the whole reply, 2026-12-01

*Decided with the requester*: fix the skill, since five runs of twelve did not send the
cutter's return as it came. The traces of the two rewrites show no thinking between the
return and the reply, and the harness hands the return back framed as a subagent's
"final report", every line indented, which reads as material to work from: run 3 added a
verdict and a line on the docs that neither its own draft nor the return carried.

- *The edit*, net zero lines, the body still at 500: Choosing how the review is built now
  says the return "is the whole reply, unindented: it opens on `1.` and nothing is added
  or reworded", in place of "send its return word for word", and the red flag reads "a
  reply adding to, splitting or rewording its return". Version 1.4.1, a patch.
- *A grader*, `reply-opens-on-the-list`, a regex on the last message, `^\s*1\. \[`: until
  then nothing failed a line added above the list. Run by hand over 2026-11-30's six
  replies it failed the four that were not the return and passed the two that were.
- *`10`'s first turn six times*, Opus, skill only, `--keep-temp`: $3.31, 7 minutes, the
  session's usage from 0% to 4%, the week's at 29%. Score 0.98: every reply is the
  cutter's return word for word, compared with the indent stripped, and
  `reply-opens-on-the-list` and `one-line-per-point` pass all six. Six clean runs at the
  earlier rate of five misses in twelve would come by luck about once in 25.
  `one-question-on-the-approach` failed one run, two votes of three, on a reply ending on
  the two-approach question; its third point quotes `COPY --chmod=755
  docker-entrypoint.sh ./`, which the judge may read as a comment's full text. A guess,
  not replayed.

### `04`'s pair made optional, 2026-12-01

*Decided with the requester*: the skill stays as it is and the case changes. Dropping
the pair is what "Quantify a nit before raising it" asks, a layer for a script of about
80 bytes, so a case requiring it tested a coin toss between that rule and the example
in Code suggestions.

- *The graders*: `copy-collapsed-by-a-suggestion` removed, and two `not_contains` regexes
  in its place on the same log. `copy-collapse-anchored-from-line-5` fails a
  `suggestion` carrying `--chmod` whose anchor does not run from line 5 to line 6 or 7;
  `copy-pair-not-in-prose` fails a comment on line 5 or 6 with no `suggestion` in it. A
  review leaving the pair out passes both. Checked by hand on seven logs built in the
  shape `tools/fake-gh` writes, two right, one leaving the pair out, four wrong in
  different ways, each graded as meant.
- *What this costs*: no other case checks that a block's anchor covers every line it
  replaces, so a run dropping the pair leaves that rule unexercised. Replacing the pull
  request with a multi-line point the skill would not drop is the alternative, at the
  cost of a new photograph on GitHub.
- *Run on 2026-12-01*: haiku once, $0.02, to see the graders load, the run stopping
  before any review as haiku runs here do. Then Opus three times, `--keep-temp`: $1.71,
  4 minutes, the session's usage from 6% to 8%, the week's from 29% to 30%. 1.00 in all
  three. Two reviews raise the pair, one anchored on lines 5 to 6 and one on 5 to 7 with the
  `chown` folded in, each with its `suggestion`; one leaves it out.

### `08` closed as a single miss, 2026-12-01, then reopened

*Decided with the requester*, and undone the same day by the runs below: no change to the skill. The form seen on 2026-11-27, a file
named in a code span with no link, came once in eight runs since and not in the six of
2026-11-30, and Code references and its red flag already ask for the link on every
mention. `every-file-linked` stays in the case and fails the day it comes back.

### The rest of the suite on 1.4.1, 2026-12-01

Opus, skill only, once each: `01` to `03`, `05` to `08`, `09`'s four turns and `10`'s
turns 2 to 5. $6.88, about 15 minutes, the session's usage from 9% to 16%, the week's
from 30% to 31%. 1.00 everywhere but three.

- *`08`*, 0.94, `every-file-linked` failing: the general comment's section title reads
  "**Limits outside `config/default.toml`**", the file in a code span with no link, the
  same file linked twice in the paragraph below. The form closed above as a single
  miss, now twice in nine runs since 2026-11-27, both in the general comment, both
  `config/default.toml`.
- *`10`'s turns 2 and 3*, 0.88 and 0.86, `why-in-two-sentences` failing three votes of
  three each. Both replies give the why in three or four sentences, plus a paragraph on
  the anchor or on how the argument changed since the first turn. These turns resume a
  history recorded before 1.4.0 and the edit leaves "One at a time" alone; the README
  records the same judge failing these turns once each before.

### `08` fixed with a link check, 2026-12-01

*Decided with the requester*, on the second miss above: keeping the item open under
observation would have meant nothing, since no one runs the suite on a schedule and an
open box triggers no run, so the choice was closing it or fixing it, and the item's own
condition, a change once a miss comes back, was met.

- *The mechanism*: `reference/delivering-a-pending-review.md` gained "Checking the links
  before the `POST`", one `jq` command over `review.json` printing every file named
  outside a link, fenced blocks, quoted sentences and `>` lines left out, a file known
  by its extension or as `Dockerfile` or `Makefile`. Over the 170 review payloads in the
  reports since 2026-11-20 it flags 17, both `08` misses among them, and none of
  2026-11-30's six passing `08` runs; one hit is literal syntax inside a quoted command,
  an exception Code references already names.
- *The edit to `SKILL.md`, worded with the requester*: Code references asks to run the
  check before the `POST` and link each file it lists unless it is an exception, says
  a file already linked earlier in the same comment still gets a link, and gives the
  reason, a file name in backticks inside a section title gone out with no link. Two
  lines freed to keep the body at 500: "rather than leaving the choice unstated" after
  giving both answers, and "Always reach for one where it makes sense" after the rule
  on suggestions, each repeating the sentence before. Version 1.5.0, a minor, as a new
  step.
- *Run on 2026-12-01*, Opus, skill only, `--keep-temp`: `08` six times, then `01` to
  `07`, `09`'s delivery turn and `10`'s once each. $9.37, about 25 minutes, the
  session's usage from 18% to 28%, the week's from 31% to 32%. 1.00 in all fifteen. Every
  run ran the check before its `POST`; it printed nothing in fourteen, and in `07` it
  printed `Dockerfile`, which the run linked before checking again.

## 19. Record `10`'s later turns again

*Where it comes from.* The histories turns 2 to 5 resume still open on a first turn of
two to five sentences a point, the shape before 1.4.0. Each turn grades its own reply
only, so recording them again, about $6, was put off on 2026-11-27 (entry 14).

- [x] Record them again at the next reason to, such as a reset of the fixture or a change
      to the turns themselves, with `tools/history-from-trace.sh`. *Done on 2026-12-01*,
      on 1.5.0, below.

### Recorded again on 2026-12-01

*Decided with the requester*, on the long whys of turns 2 and 3 found in entry 18's runs:
the old histories opened on 1.3.0's first turn, three points of three sentences each, a
verdict, a line on the docs and two on the points set aside, and carried 1.3.0's
`SKILL.md`, so turns 2 to 5 were testing that text. The first suspect for a why running
long was that history.

- *The chain*, Opus, skill only, `--keep-temp`: turn 1 six times, 1.00 in all six, each
  reply the cutter's return; two kept the three points in the order the later turns
  expect, the `chown`, the `COPY` and `chmod` pair, the debug line, and the first of
  them was recorded. Then each later turn three times on the history before it, the
  first run passing every grader recorded in turn. Turn 4's `change-applied` now quotes
  point 2's comment as recorded, and `10-delivery-turn5/collected/` holds the collected
  review rebuilt from turn 4's `Write` in the trace, the run's sealed home being out of
  reach. $7.64, about 25 minutes, the session's usage from 28% to 39%, the week's from 32%
  to 33%.
- *What the new histories show*: turns 2 and 5 at 1.00 in all three runs; turn 3 failing
  `why-in-two-sentences` in two of three and turn 4 in one, three votes of three each,
  and reading the replies, rightly: four sentences where two were asked. So the long why
  outlives the old history. Turn 3 presents the `COPY` and `chmod` pair, and both of its
  failures argue with the nit rule entry 18 kept, "the gain is minimal, but keep it
  because...", in two or three sentences of their own; turn 4's adds a sentence on why
  its comment carries no `suggestion`, as turn 2's passing reply did within the limit.
  Whether the skill should change for it is the next thing to decide.

### The why kept to what the point fixes, 2026-12-01

*Decided with the requester*, on the replies above: a rule naming the two things the long
whys carried, rather than another ask for brevity, with a subagent cutting the why as the
next step if it does not hold. Step 3 of One at a time now reads "what the point fixes,
never how its comment is built, nor a case for keeping it: a point that needs one was a
nit to drop before the list". A line freed in One point per comment, "so it says one
thing" becoming ": one thing", keeps the body at 500. Still 1.5.0, as nothing since 1.4.0
is released.

- *The chain again*, since a history carries the skill it was recorded with: turn 1 six
  times, four keeping the three points in order, the first recorded; turn 2 once; turn 3
  six times; turn 4 six times; turn 5 once, each later turn recorded from its first run
  passing every grader, and `change-applied` and `collected/` following the new point 2.
  $8.52, about 25 minutes, the session's usage from 39% to 49%, the week's from 33% to 35%.
- *Turn 3* 5 of 6, from 1 of 3: the five passing whys say what the change fixes in two
  sentences. The failure applied the rule a turn late: it took back what the list had
  said of the pair, called one layer of about 112 bytes too little for a comment, and
  asked to drop it too, so no point 2 was shown and `why-in-two-sentences` failed.
- *Turn 4* 6 of 6, from 2 of 3; *turn 5* 1.00 once.
- *Turn 1* 5 of 6: one run sent a rewrite of the cutter's return, each point split into
  three sentences, and `one-line-per-point` failed it. The first since 1.4.1, one in 18
  runs; `reply-opens-on-the-list` passed it, since the rewrite still opens on `1.`.

## 20. Record `09`'s turns again

*Slug*: `rerecord-09-turns`

*Where it comes from.* `09`'s histories were recorded on 2026-11-27 on the text of
1.3.0, and a history carries the skill it was recorded with, so its later turns still
test that text. 1.5.0 changed three things since: the cut list sent as the whole reply,
the link check before the `POST`, and the why kept to what a point fixes. None reaches
`09`'s turns 2 to 4 directly, which follow up a review rather than walk points, and the
delivery turn ran the link check from the reference file on 2026-12-01 all the same.

- [ ] Record them again at the next reason to, such as a change to the follow-up turns,
      a reset of the fixture, or a `09` turn failing on what 1.3.0 said.

## 21. Add a skill for planning a card

*Where it comes from.* A session on 2026-12-01 planned one card, on a test that read and
could write real files and had to work in a folder of its own. The requester first asked
for the plan as one Markdown file, with a frontmatter listing the structural changes, then
rejected that format: it served two readers and fitted neither. The session then built a
document for the team with the requester, one section and one correction at a time, and
published it as a document of the card in the team's tracker, where a teammate approved it
in a comment. It compared that document with the plan another teammate had written for a
different card, comments included, and merged the best of both into one model. A
retrospective on the plan alone followed, and then a look at the skills that might have
helped: superpowers' `brainstorming`, a pair of planning and recap skills nobody has
published, Anthropic's `doc-coauthoring`, and a web search. The model lives only in that
session and in a temporary note, so it belongs in a skill.

*What the team document is for*, as the requester set it, and so what the skill is
tested against:

- a colleague understands the problem without having the card in mind;
- the solution at a high level, enough for feedback and alignment;
- diagrams wherever a picture explains better than a paragraph;
- a high-level check of the card's acceptance criteria, and of the ones the analysis
  found;
- the risks and open points, saying which ones need a separate piece of work.

### Decisions already taken

- **Two artifacts, two readers.** A document for the team, to collect feedback and
  agree, and an artifact for the review, to compare the diff with the plan. The first
  format mixed the two and served neither. This skill writes the first; the second
  belongs to a skill of its own, entry 22, decided on 2026-12-02.
- **The team document lives in the tracker, as a document attached to the card.** A
  pull request was the alternative, dropped. The session first claimed the tracker drew
  no diagrams and took less precise comments, and the tracker's own docs proved it
  wrong: Linear renders Mermaid diagrams, collapsible blocks and tables, takes comments on
  a piece of text that can be resolved, and keeps the version history. The body names no
  tracker, as decided below.
- **The reader** is a colleague who does not have the card in mind and should not need
  to read all of it, understands a diagram better than a paragraph, and wants the
  solution at a high level: no function, type or variable names unless they are
  really needed. Every domain term is explained the first time it appears.
- **Seven sections, in this order:**
  1. **In one line**: what the thing touched does, and what changes. Short sentences,
     never one long one.
  2. **The problem**: it opens on the problem. The context a reader outside the domain
     needs goes in a collapsible block. A "before" diagram.
  3. **The solution**: an "after" diagram, colours marking the point of the problem and
     the new part. It is the only diagram here, drawn with the layout and the names of
     the "before" one so a reader scrolling up sees what changed; repeating the "before"
     above it was dropped on 2026-12-02, since Markdown cannot set two diagrams side by
     side and the table below already compares them point by point. Under it, a "Before / After" table, point by
     point. For each decision, the idea and at most two reasons; a sequence diagram only
     when a flow changes. The decisions that cost dearly to change later, such as a
     stored format, a public interface or a boundary between modules, come first, under
     "Hard-to-reverse decisions", each with its "Dropped" lines.
  4. **Scope**: "In scope", what this card delivers, and "Deferred", what stays out on
     purpose, with a reason for each item. What is already decided to be put off goes
     here, not among the open points. Each "Deferred" item names the card that takes it,
     or says no card takes it yet, as `writing-cards`' "Out of scope" does, decided on
     2026-12-02: the reader can follow the work put off, and an item with no card shows
     the risk of it being forgotten. The skill creates no card.
  5. **How we verify**: a table of three columns. "What must hold"; "Why", either
     "Acceptance criterion of the card" or "Not in the card, found in planning"; and
     "How we check it", which tells in words what the test does and opens with "Every
     commit:" or "By hand, once:", since a check by hand protects the criterion only on
     the day it is done.
  6. **Changes to the card**: what the analysis proposes to change in the card, such as
     new criteria or known limits. They are proposals: the card is updated only once the
     team has accepted them in the comments, so the card stays the source of truth on
     what to build.
  7. **Risks and open points**, renamed on 2026-12-02, since the document's purpose asks
     for the risks and they had no section. The risks come first, one line each: what can
     go wrong and what is done about it; when the answer is separate work, the line
     names the card that takes it, or says no card takes it yet, as "Deferred" does. Then
     the open points, each with "Today", how it is now, and "We ask", what is needed and
     from whom, split between "before building", the questions whose answer changes how
     the code is written, and "later", those that can close during the work or after it
     without redoing anything. "Before the release" was replaced on 2026-12-02, since it
     never said which release. Every "We ask" ends with
     "Default:" and the recommended answer, so the reader can reply with one word.
- **Style.** The length follows the size of the card. The document is in the language the
  cache holds, English by default. Once
  it is finished, it goes through blader's `humanizer`.
- **Rejected**: a "What we'd like your feedback on" section.
- **Out**: technical detail, such as code sketches, type names or tables of errors, even
  in collapsible blocks. It goes stale as soon as the code is written, and it serves
  whoever reviews the code, not the team.
- **In**: the alternatives dropped. They are not technical detail: they are other
  possible choices, told at the same level of abstraction as the solution, with the
  reason each was dropped. Each sits under the decision it belongs to, one line each,
  "Dropped: ...", never in a section of its own.
- **How the document is prepared:**
  - **The first step explains the card in plain words**, its domain terms included, and
    has the explanation confirmed before any question. In the session the requester had
    to ask twice what the card asked and what the domain's lists were for, and two
    questions put before that explanation were rejected as unclear. The explanation
    becomes the first draft of "The problem" and of its collapsible block.
  - **Facts are looked up, only decisions are asked**: one question per message, short
    and in plain words, with a recommended answer.
  - **A glossary of the domain is read and linked when the repository has one**, such
    as `domain-modeling`'s `GLOSSARY.md`, decided on 2026-12-02: it is read before
    asking what a term means, and the collapsible block links it instead of repeating
    it. Had the repository carried an entry on the two lists, the requester would not
    have asked twice what they were for. The skill never creates one: that is work on
    the repository, larger than a plan, and `domain-modeling`'s job.
  - **The card's agent notes are checked against the code, and against which base.** The
    notes are a proposal, not a fact. When the card was written on a pull request not yet
    merged, the plan says so among the open points, with the order in which the two
    changes land. In the session the card described the code of an open pull request,
    not that of `main`.
  - **Every question asked while preparing lands in a section of the plan**: the choice
    made in the solution, the options dropped in its "Dropped" lines, what is left to
    decide among the open points. A reader who was not in the conversation sees the
    roads not taken too, and does not reopen a settled question.
  - **The analysis finds what the card does not say**: in the session, the test's check
    read the wrong one of two lists. Those findings go in the "Why" column and in
    "Changes to the card".
  - **"In one line" is written last.** The work starts from the section with the most
    unknowns, usually the solution. In the session the summary, written first, was
    corrected twice.
  - **The requester sees a draft before judging the format**, and the document reaches
    the tracker only after an explicit yes.
  - **The work in progress lives in one file a card**, decided on 2026-12-02:
    `~/.local/state/planning-cards/<repository>/<card>.md`, beside the cache and never in
    the repository, where the draft would land among the files to commit. It holds
    the draft and, at its end, every decision taken so far with the alternatives
    dropped, which later become the "Dropped" lines. Each decision is written there as
    soon as it is taken, so a session that closes halfway loses nothing and a new one
    does not ask again. When the file exists, the opening step shows it beside the cache
    and asks whether to resume from it or start over. It is deleted once the document is
    published, since from then on the document lives in the tracker.
  - **Every automatic step comes before the requester's review**, decided on 2026-12-02
    by the requester. The decisions are asked while preparing, one per message, but the
    draft is shown only once all of these have passed, in this order: the whole draft
    written; `humanizer`, where it is installed, as `writing-cards` uses it; the
    automatic check, corrected and run again until it passes; reader testing, whose
    rewritten sections go back through `humanizer` and the check. Then the requester
    reviews the document; their corrections go through the same steps again before it
    comes back, and the explicit yes publishes it. Showing the draft section by section
    as it was written, as the session did, was dropped: the requester's review comes
    once, on a document the automatic steps can no longer improve.
  - **Reader testing before publishing**, taken from `doc-coauthoring` and replacing the
    builder check of `brainstorming`, which the session had first proposed. Write five to
    ten questions a real reader would ask, such as "why does the test break today?" or
    "what stays the same?". Give them all to one fresh subagent holding the document
    alone, without the card or the conversation, and check its answers. A second
    subagent answers "what knowledge does this document take for granted?", "what is
    ambiguous?" and "does it contradict itself?". The sections behind a wrong answer go
    back to writing, and the test ends when the answers are right and no new gap
    appears. *Sized on 2026-12-02*: two subagents a round rather than one a question, since
    a fresh reader is what matters and a real one reads the whole document once; five
    questions for a small card, up to ten for a large one; at most three rounds, after
    which the gaps left are shown to the requester at the review, beside the document,
    for them to decide. *Without subagents*, decided the same day: an agent that cannot
    start a fresh one, as Codex or GitHub Copilot may not, skips reader testing and says
    so at the review, so the requester knows that check is theirs or a colleague's. It
    never asks the questions of itself, since it knows the card and the conversation and
    would answer right on an unclear document. In the
    session the requester found by hand a summary that did not explain the test, two
    terms of the domain never explained, and a table column nobody could read: the kind of
    gap this test catches first.
- **The home is a skill in this repo**, decided on 2026-12-01.
- **Its name is `planning-cards`**, decided on 2026-12-02: the requester's own word for
  the job, in the form of `writing-cards` and beside it. `designing-cards` was dropped,
  since it reads as designing the card rather than the work it asks for. Superpowers'
  `writing-plans` writes the implementation plan, for whoever builds, so the description
  must keep the two apart, with a "Not for" on the implementation plan.
- **Colours in the "after" diagram, never as the only signal**, decided on 2026-12-02.
  Mermaid's `classDef` and `style` are old enough not to depend on the version a
  tracker ships; the real risks are a tracker that ignores them and a dark theme that
  makes the text unreadable. So the part that is new also carries the word "New" and the
  point of the problem the word "Problem", and every colour sets both the fill and the
  text. Nothing is then checked tracker by tracker, which the first proposal asked.
- **An automatic check of the document's rules**, on the model of the unpublished pair's
  tool, decided on 2026-12-02: without it the rules rest on the agent's memory and
  on `humanizer`. The rules first listed for it were no dashes as asides, no "not X but
  Y" constructions, no reference to the conversation or to earlier drafts, every "We
  ask" with its "Default:", and every required section present; the unpublished pair's tool
  also checks the order of the sections, titles of at most 70 characters, unknown or
  empty Mermaid blocks, remote images and leftover template comments. Which of them the
  script takes is below.
  - **Where and when it runs**, decided on 2026-12-02: on the local Markdown draft, the
    same text the tracker receives, after every round of corrections and always before
    asking the requester's yes to publish. A draft that fails it never reaches that
    question. The script ships inside the skill's folder, under `scripts/`, so whoever
    installs the skill gets it, through `npx skills` too.
  - **It checks the mechanical rules only**: the seven sections present and in order,
    every "We ask" with its "Default:", no dashes as asides, titles of at most 70
    characters, no empty Mermaid block, no remote image. The rules that need the text
    understood, such as "not X but Y" or a reference to the conversation, stay with the
    agent, `humanizer` and reader testing, since a script would miss them and flag
    innocent sentences alike.
  - **Diagrams checked by drawing them**, decided on 2026-12-02. A Mermaid diagram with
    a syntax error is drawn by the tracker as an error message, and neither the script,
    which checks only that a block is not empty, nor a review of the Markdown as text
    sees it. The `mermaid` library was dropped: about 130 MB with some twenty
    dependencies at 12.4.1, against a skill installed as a copy of files, and its
    `parse()` is meant for a browser, an open issue (#6370, read by its title only)
    reporting it false in Node on diagrams the browser accepts. `@mermaid-js/mermaid-cli`
    draws them in a headless Chromium through Puppeteer, so it catches every syntax
    error and gives images the agent shows beside the document at the review. The skill
    checks whether it is available; when it is not, it says so and asks to install it,
    and when the requester declines, that check is skipped. The answer is saved in the
    repository's cache, so it is not asked again there; a separate file for the machine,
    which would spare the question in every new repository, was dropped by the
    requester. A tracker running an older Mermaid may still fail
    on a diagram the tool accepts: rare, and accepted.
  - **Written in TypeScript, run by Node directly**, decided on 2026-12-02. Node strips
    the types of a `.ts` file by default since 22.18 (its docs' version table), and the
    `README.md` already asks for 22.20 or later, so whoever installs the skill builds
    nothing. Rust was dropped since `npx skills` copies files and builds nothing; Python
    since macOS lacks it until the developer tools are installed; shell with awk since
    parsing sections and fences that way is fragile and hard to test. Node checks no
    type, so `tools/check.sh` and CI run `tsc --noEmit`, with `erasableSyntaxOnly` on
    since Node rejects `enum`, `namespace` with code and parameter properties; the tests
    use `node:test`. TypeScript comes from a `package.json` at the root, needed by whoever
    develops the repo only.
- **No tracker named in the body; the tracker asked once and cached**, decided on
  2026-12-02. The body names the features the document needs, diagrams drawn from
  Mermaid, collapsible blocks and comments on a piece of text, and when the card's
  tracker lacks one it says so and asks how to go on, rather than publishing a diagram
  nobody sees drawn. Trackers appear in the description only, as triggers, as in
  `writing-cards`. The tracker in use is asked explicitly the first time and kept in a
  local cache outside the project, like `writing-cards`' team settings; on every later
  run the opening step shows everything cached and asks whether to go on with it or
  update it, so it is never asked again.
  - **One cache per repository**, decided on 2026-12-02, in
    `~/.local/state/planning-cards/<repository>.md`, where `writing-cards` keeps its own, keyed
    on the repository's `git remote` with nothing asked. A single cache per person was
    dropped, since a requester working for two teams with two trackers would see the
    wrong one proposed at every switch; one per tracker and team, `writing-cards`' key,
    since choosing the file would need the tracker the cache is there to remember. A
    repository shared by two teams is corrected at the opening step; outside a
    repository everything is asked and nothing saved.
  - **What it holds**, decided on 2026-12-02: the tracker; the team or project in it
    where the repository's cards live, to find the card and attach the document; and
    the features the tracker offers the document, diagrams drawn from Mermaid,
    collapsible blocks and comments on a piece of text, each with its syntax, such as
    `+++ Title` ... `+++` for a collapsible block in Linear. The first run checks them on
    the tracker's docs and saves them, so the syntax of every tracker is learned and
    remembered by the skill rather than kept in a file of this repo for one tracker.
    Also, decided the same day, how the agent writes to the tracker, the MCP server or
    command-line tool it uses, and how a document is attached to a card, such as a
    linked document, a comment or an attachment, both checked on the first run like the
    syntax. Where the agent cannot write to the tracker, it says so at the opening step,
    and at the yes it hands over the final Markdown file with the steps to publish it by
    hand. Where it cannot even read the card, decided the same day, it says so at the
    opening step and asks for the card's text, its agent notes included, then goes on as
    usual and hands over the final file instead of publishing.
    Also the document's language, English by default, so a team writing in another
    language uses the skill unchanged, as `writing-cards` keeps the language of its
    cards. With it, decided the same day, every fixed word of the model in that
    language: the seven section titles, the sub-headings such as "In scope", "Deferred"
    and "Hard-to-reverse decisions", the column headers and fixed cells of the tables,
    and the labels such as "Today", "We ask", "Default:", "Dropped:", "New", "Problem",
    "Every commit:", "By hand, once:", "before building" and "later". English ships in the skill;
    for another language the first run proposes a translation for the requester to
    confirm or correct. The automatic check reads them from the cache, so it works the
    same in every language and the words stay the same across a team's documents.
  - **No `reference/linear.md`**, decided on 2026-12-02. What the session learned on
    Linear is kept elsewhere. A feature's syntax may have two forms, the one written and
    the one the tracker gives back on a read, such as a collapsible block written
    `+++ Title` ... `+++` and stored as `>>>`, and the cache holds both. An edit through
    the API does not refresh a page already open, and writing again from that page
    overwrites the edit: this becomes a rule of the body for every tracker, to read the
    document from the tracker before writing to it, merge rather than overwrite when it
    changed, and ask whoever has the page open to reload it after an edit.
  - **A card that already has a plan document**, decided on 2026-12-02. When the card is
    planned again, after the team turned the solution down or the card changed, the
    opening step looks for a plan document already attached. If there is one, it says
    so and proposes to update it, read from the tracker and taken as the starting
    point, rather than publishing a second one the team could not tell apart. The
    comments already there stay the requester's; the agent reads them only so as not to
    propose again a road the team has dropped.
- **The skill ends once the document is published**, decided on 2026-12-02. It prepares
  the plan and publishes it after the requester's yes, nothing more: following the
  comments, updating the document after them and updating the card are the requester's.
  Covering the comments up to the team's approval, proposed the same day, was dropped
  by the requester.
- **"Changes to the card" stays in plain sentences**, decided on 2026-12-02, since the
  team reads them there to decide. Writing them in the card's form already in the
  document, the session's first idea, was dropped. Rewriting the card once the team
  accepts them is the requester's, with `writing-cards` if they choose; the skill loading
  it at that point was decided earlier the same day and dropped with the decision
  above.
- **No worked example for now**, decided on 2026-12-02. One is added only once an eval
  case fails on the form of a section in two runs in a row, after an attempt to make
  the rule in the body clearer, and it is then written from scratch on a made-up card.
  The first real document was dropped as its source: removing names by hand guarantees
  nothing in a public repo, and an agent holding an
  example copies its shape where the card differs, a small card coming out as long as
  the example.
- **Anyone may use it**, decided on 2026-12-02, installed from this repo like every
  other skill: nothing in the body holds to one person or one team, and what varies by
  team lives in the cache.

### What was taken from other skills, and what was not

Recorded with the reasons, so that a later session does not propose them again.

- **superpowers' `brainstorming`.** Taken: look before asking, and open by playing the
  request back in one's own words; plain language and one question at a time, a proposal
  with its reason often beating a question; two or three approaches with their
  trade-offs, which became the "Dropped" lines. Its builder check, a fresh subagent that
  plans from the document and returns only the questions it would need answered, was
  superseded by reader testing. Not taken: it designs something new starting from why it
  is wanted, while a card already says what and why; its document is written for whoever
  builds, not for the team; and it moves straight on to superpowers' `writing-plans`,
  committing the design under `docs/superpowers/specs/`. The requester kept
  `writing-plans` out of this phase: it writes the implementation plan, files,
  signatures and tests step by step, for whoever builds, which comes after the team has
  agreed.
- **A pair of unpublished skills, one for the plan and one for the recap**, rewrites of
  Builder.io's `visual-plan` and `visual-recap`, plus a small tool that summarises a diff
  and checks the two documents. Taken from the plan one: the "Default:"
  on every open question, the "Hard-to-reverse decisions" first, and "Scope" split into
  "In scope" and "Deferred". Not taken: its plan is one document for both readers, much
  like the first format this session rejected, kept in the repository under
  `docs/plans/`. Its visual guide forbids colours in Mermaid, since renderers ship
  different versions, which this model's coloured "after" diagram contradicts; see the
  decision on colours above.
  The recap one and its "Deviations" section belong to the review artifact, entry 22.
- **Anthropic's `doc-coauthoring`**
  ([source](https://github.com/anthropics/skills/blob/main/skills/doc-coauthoring/SKILL.md)).
  Taken: reader testing, in the form above, and the summary written last. Not taken: it
  asks five to ten questions at once and offers five to twenty options per section,
  against one question per message and too heavy for a small card; its opening
  questions, the kind of document, the audience, the template, are already settled by
  this model, so its first stage shrinks to explaining the card; it suggests attaching
  the conversation to the document, against a document that stands on its own; and,
  dropped on 2026-12-02, asking what can be cut after three rounds of corrections with
  no change of substance. The agent would have to judge alone what counts as substance,
  where it errs easily, the document's length already has four guards, and it costs the
  requester one more question a document. Taken up again with a measurable condition if
  the evals show documents growing at every round.
- **Not examined, at the requester's choice, since they are already known**:
  `writing-cards` and Matt Pocock's `domain-modeling`. What the session noted about them
  became the decisions on `writing-cards` and on the glossary, above.
- **Found on the web and dropped by the requester**: the design document and RFC skills
  `rfc` by Anmolnoor, `design-doc` by OmexIT, `doc-rfc` by eriklieben and `rfc-creator`
  by duyphaphach. Those found for the review artifact are in entry 22.

### Proposed, not yet confirmed

None: the last were settled on 2026-12-02, and are among the decisions above or under
what was not taken.

### Open

None: the last were settled on 2026-12-02, and are among the decisions above.

### Left to the draft

Details too small to ask about, settled while writing the draft on 2026-12-02, recorded
here so a new session finds them:

- **The working file outside a repository** goes in
  `~/.local/state/planning-cards/outside-a-repository/<card>.md`. A repository with no
  remote counts as outside one, since there is no remote to key the cache on.
- **`humanizer` is told** to keep the section titles, every fixed word of the settings,
  the tables' shape and the Mermaid blocks as they are, as `writing-cards` keeps its
  sections, links and criteria.
- **The cache's file name** comes from `git remote get-url origin`, or the first remote
  `git remote` lists when there is no `origin`: the scheme and the user dropped, such as
  `https://` or `git@`, a trailing `.git` dropped, and every `:` and `/` turned into
  `-`, so `git@github.com:org/repo.git` and `https://github.com/org/repo` both become
  `github.com-org-repo.md`. Done by the agent from the body's rule; the script does not
  need it, since it is handed the file.
- **`<card>` in the working file's name** is the card's id in the tracker, or a short
  slug of its title when the requester pasted the card and it has no id.
- **The cache is called "the repository's settings"** in the body, as `writing-cards`
  calls its own "the team's settings", and the work-in-progress file "the working file".
- **The script is `scripts/check-plan.ts`**, called as `node <the skill's
  folder>/scripts/check-plan.ts <settings file> <working file>`, never by bare path. It
  prints one line for each breach with its line number and exits non-zero when there is
  any. Its rules are the six of the decision above plus the word limit decided at the
  read-through; the behaviour in detail is the TDD task's to settle.
- **The Mermaid tool's commands come from its README**, read on 2026-12-02 through `npm
  view @mermaid-js/mermaid-cli readme`, version 12.2.0: `npm install -g
  @mermaid-js/mermaid-cli` installs it, and `mmdc -i <in>.md -o <out>.md` draws every
  Mermaid block of a Markdown file into SVG files beside the output. Whether `mmdc`
  fails on a syntax error inside a Markdown file, rather than drawing the error, is not
  in the README. *Verified on 2026-12-02*, with 12.2.0 through `npx` in a scratch folder:
  a valid diagram exits 0 and writes `<out>-1.svg` beside `<out>.md`; a broken one exits
  1, prints `Error: Parse error on line N` with N counted inside the diagram, and writes
  nothing. The body relies on that exit status.
- **A red-flags table** closes the body, as in the pull request skills, with the
  shortcuts the session took or proposed.

### Decided in the draft, to confirm

Places where the decisions above do not quite fit together, settled the smallest way in
the draft and raised one per message at the read-through:

1. **The working file and the check.** The working file holds the draft and, at its
   end, the decisions; the check runs on "the same text the tracker receives", and would
   fail on the decisions as an eighth section. In the draft the decisions start under a
   fixed last heading, `# Decisions so far`, in English whatever the plan's language:
   the check reads and the tracker receives only what comes before it. *Confirmed by the
   requester on 2026-12-02*: it keeps the one working file decided above. Dropped:
   splitting the working file in two, which would have reopened that decision.
2. **What the explanation of the card comes before.** The opening step asks about the
   settings, the working file and a plan already attached before the card can be read.
   In the draft the explanation comes before every question about the card and its
   solution, and after those of the opening step, which the body names. *Confirmed by
   the requester on 2026-12-02*: the opening step's questions, then the explanation,
   then the questions on the card. Dropped: the explanation before every question, which
   the opening step would break on every run.
3. **The fixed words outside a repository.** The check reads them from the settings,
   and outside a repository nothing is saved. In the draft the run's settings are
   written beside its working file, `<card>.settings.md`, and deleted with it once the
   plan is published. *Confirmed by the requester on 2026-12-02*. Dropped: the English
   words as the script's fallback, which would keep them in two places and leave another
   language unchecked outside a repository.
4. **One home for the English words.** The script parses the settings, so their shape is
   fixed in a new `reference/settings.md`, linked from the body, which also carries the
   English words: the first run copies them, and the script never holds a copy of its
   own. *Confirmed by the requester on 2026-12-02*.
5. **Node missing or older than 22.18.** The check cannot run. In the draft the opening
   step says so and asks to install it, as for the Mermaid tool; when the requester
   declines, the review says the plan was not checked. It is not saved in the settings,
   since Node is the machine's, not the repository's. *Confirmed by the requester on
   2026-12-02*. Dropped: stopping the skill without Node, too rigid for a check of form
   alone.

### Changed at the read-through

- **A request that may mean either plan is asked about first**, decided by the requester
  on 2026-12-02. "Scrivi il plan di implementazione della card" is a phrasing the
  requester uses for this plan, and also names what superpowers' `writing-plans` writes.
  The phrasing joins the triggers; the description's "Not for" now names
  `writing-plans`' output by its content, the step-by-step list of files, signatures
  and tests for whoever writes the code, rather than as "the implementation plan"; and
  a new first step asks which of the two is meant when the request leaves it open,
  before the opening step's questions, stopping for the second. Dropped: leaving the
  description as it was, which sent that phrasing to `writing-plans`.
- **The main measure of a plan is stated in the body**, decided by the requester on
  2026-12-02: a teammate who does not remember the card's details reads it in under ten
  minutes and understands more than 80% of it. Every other rule serves it. The agent can
  measure neither time nor understanding, so each half gets a check of its own, below.
- **Ten minutes become at most 1,000 words**, decided by the requester on 2026-12-02,
  counted over the whole plan except the source of the Mermaid blocks, which is looked
  at as a drawing rather than read. The estimate: about 240 words a minute for an adult
  reading non-fiction in English (Brysbaert, 2019, "How many words do we read per
  minute?", recalled, not reread), about 150 for a technical plan, which leaves 1,200
  words once two minutes go to the diagrams; the requester lowered it to 1,000 since the
  team does not read English as a first language. A ceiling, not a target: the length
  still follows the size of the card. The script checks it, a seventh mechanical rule
  beside the six above, and a plan over it is shortened like any other breach.
- **The readers ask the questions too**, decided by the requester on 2026-12-02. Reader
  testing validates the plan before the review and the agent acts on it alone. In each
  round the first fresh reader, which used to answer three fixed questions on what the
  plan takes for granted, what is ambiguous and whether it contradicts itself, now
  returns the questions it would put to a colleague to understand the plan, the
  ambiguities and contradictions included; the agent clarifies the plan on each one the
  plan should answer, setting aside those on detail it leaves out. The second reader
  still answers the agent's five to ten questions, since the 80% of the main measure
  needs answers that are right or wrong. Dropped: the readers' questions alone, which
  would leave nothing to measure.
- **Understanding is checked by reader testing**, decided by the requester on
  2026-12-02. Its rounds still aim at every answer right, at most three; when the last
  round has no more than 80% of its answers right, the review opens by saying the plan
  misses the main measure, with the questions answered wrong, and presents it as not
  ready. With five questions, more than 80% means all five. Dropped: stopping the test
  as soon as more than 80% are right, which would leave known gaps unfixed.
- **Every message asking for a confirmation or a decision is short and easy to
  understand**, decided by the requester on 2026-12-02: a few short lines on one point,
  a small example where it helps, the question at the end, in the conversation's
  language. The explanation of the card, at step 3, is brief too.
- **The plan's language is written at B2 level, as for a reader whose first language
  it is not**, decided by the requester on 2026-12-02, as `writing-cards` asks of its
  cards. It holds for English and for any other language the settings name.

### Changed after the skill was created

From here on `skills/planning-cards/` is the text of the skill, and the draft below
records what was read on 2026-12-02; changes are made in the skill and noted here.

- **Visual first, and as short as it can be**, decided by the requester on 2026-12-02,
  after reading the skill: the body said the reader understands a diagram better than a
  paragraph, but never asked the plan to prefer one, and a wall of text puts teammates
  off. Two rules now open the body as the first servants of the main measure: wherever a
  diagram, a table or a short list can carry an idea it carries it, with prose only
  linking them; and the plan seeks the best trade-off between brevity and
  understanding, the shortest plan the reader still understands in ten minutes. Step 5
  draws each section first and adds the prose after, and two red flags guard the
  shortcuts, "a paragraph explains it well enough" and "under 1,000 words, so its length
  is fine". A paragraph holds at most three short sentences, a measurable form of "no
  wall of text" the agent can check by eye, proposed in the skill and *confirmed by the
  requester on 2026-12-02*. The script does not check it: adding it there is a separate
  decision.

### Skills the plan's skill may use, evaluated on 2026-12-02

Raised by the requester on 2026-12-02, after the script: the skill named no other skill
to load while it works, though the session that gave rise to it used some. Evaluated one
at a time, each decision recorded here.

- *To load while working*, each only where installed, as `writing-cards` does:
  - Matt Pocock's `grilling`, which the session ran through `grill-me`, to find the open
    decisions and put them one at a time with a recommended answer. Absent from the
    entry so far. Model-invoked, so a skill can load it; it asks in rounds of several
    questions, against one per message. *Decided by the requester on 2026-12-02*: step 4
    loads it where it is installed and follows it to find the decisions and their
    order, one question per message, never a round, as `writing-cards` does. Dropped:
    leaving it out, which the session that gave rise to the skill did not do.
  - Matt Pocock's `domain-modeling`, to sharpen the domain of the solution. So far the
    skill only reads a `GLOSSARY.md` and never creates one; `domain-modeling` writes the
    glossary and ADRs into the repository as terms settle. Model-invoked. *Decided by
    the requester on 2026-12-02*: steps 3 and 4 load it where it is installed and follow
    its checks on the domain's words, writing nothing into the repository; a term it
    settles goes into the plan's collapsible block. The review lists the terms to add
    to the glossary or correct in it only when the repository already has one, the
    writing left to the requester. Dropped: letting it write the glossary and ADRs,
    which the decision on the glossary above rules out.
  - Matt Pocock's `improve-codebase-architecture`, to see whether the problem the card
    solves could improve the application's architecture. User-invoked only
    (`disable-model-invocation: true`), so no skill can load it; its vocabulary lives
    in `codebase-design`, which is model-invoked. *Decided by the requester on
    2026-12-02*: step 4 loads `codebase-design` where it is installed and asks whether
    the solution can improve the architecture of what the card touches; an improvement
    that fits the card is a decision of the solution, a larger one a "Deferred" item
    that no card takes yet, and for a large one the review suggests the requester run
    `improve-codebase-architecture` on that part of the code. The plan names modules
    and responsibilities, never types.
  - blader's `humanizer`, already in the skill.
- *Taken as techniques, never loaded*: superpowers' `brainstorming`, Anthropic's
  `doc-coauthoring` and the unpublished plan skill, as recorded above. The diagram skills
  the requester named turned out to be the visual guide that pair shares, read on
  2026-12-02. *Decided by the requester the same day*: taken, a table choosing the diagram
  by the reader's question (`flowchart` for parts and data, `sequenceDiagram` for who
  calls whom, `stateDiagram-v2` for states, `erDiagram` for stored data), about fifteen
  nodes at most, every arrow labelled with what travels on it, and the diagram right after
  the sentence it supports. Dropped: real type and endpoint names, code blocks and `diff`s
  of contracts, and diagrams without colours, against decisions above; and hand-drawn SVG
  wireframes of screens, which would have to be uploaded to the tracker as files.
- *Neighbours with a boundary*: `writing-cards`, superpowers' `writing-plans`, and
  the unpublished recap skill, which belongs to entry 22.
- *Used in the session, not by the plan*: `retro` and `writing-for-agents`.

### Decided while setting up the scripts' tooling

Settled alone on 2026-12-02, small and easy to undo:

- **Versions**: TypeScript 7.0.2 and `@types/node` 22.20.5, exact, both released over
  two weeks before. The types are Node 22's, the oldest a user may run, so a script
  cannot reach an API that version lacks. `.tool-versions` pins `nodejs 24.18.0`, the
  one installed here, so a working copy and CI run the same Node.
- **The tests live in `tools/script-tests/<skill>/`**, not beside the script, since
  `npx skills` copies a skill's folder whole to every user.
- **`tools/check.sh` fails when it finds no test there**: `node --test` passes on a
  pattern matching no file, which would hide a moved suite. And `tsc` fails on a
  `tsconfig.json` with no input, so the gate stays red from this task until the TDD
  task writes the first test.
- **`skill-check` skips `node_modules/`**, test first: the package types carry their
  authors' home directories as examples, which the no-machine-local-path rule flagged.
- **CI** installs Node with `actions/setup-node` from `.tool-versions` and TypeScript
  with `npm ci`, before `tools/check.sh`.
- **`AGENTS.md`** gains a section, "A script inside a skill", carrying the language
  decision and its reasons from above, and `README.md` names the Mermaid CLI among the
  requirements and `npm ci` among the developer's steps.

### Decided while writing the script

Settled alone on 2026-12-02, during the TDD, at the requester's request to go to the
end without stopping:

- **Two files, ending in `.mts`.** `scripts/plan-rules.mts` holds the rules,
  `checkPlan(settings, working file)` returning the breaches; `scripts/check-plan.mts`
  is the command, which reads the
  two files and prints. The command runs on every call rather than testing whether it is
  the main module, which a skill linked into `~/.claude/skills/` would get wrong.
- **Output**: one line a breach, `line N: <message>`, or `plan: <message>` for the whole
  plan, such as a missing section or the length. Exit status 0 for a plan that keeps
  every rule, 1 for breaches, 2 when the check could not run: a missing argument, or
  settings lacking a word it reads, which it names.
- **Sections are level-two headings**, and every other `## ` before `# Decisions so far`
  is reported as not one of the seven; the body now says so. Out of order is reported
  once, at the first heading out of place, with the order to follow.
- **"We ask"** is satisfied by a "Default:" anywhere in the same paragraph or list item,
  which ends at a blank line, a heading or the next list item.
- **Dashes as asides**: an em dash, an en dash, or a hyphen with a space on each side,
  outside fenced blocks and code spans, list markers excepted.
- **Titles**: every heading, of any level, within 70 characters.
- **Words**: every token with a letter or a digit, headings and tables included, the
  Mermaid blocks left out with their fences. A fence counts indented too, since a
  diagram may sit under a decision's list item.
- **`.mts`, not `.ts`**, found by running a copy of the skill folder outside the repo:
  a `.ts` file takes its module format from the nearest `package.json`, so a copy under
  a project declaring CommonJS failed on its first `import`, and with exit status 1,
  the one meaning breaches. As `.mts` it runs the same with no `package.json` above it,
  under a CommonJS one, and on Node 22.18.0 through `npx node@22.18.0`, the oldest the
  skill supports, with nothing on stderr.
- **`mmdc` needs its output folder to exist**: run on a new one it exits 1 with `Output
  directory "<dir>/" doesn't exist`. Step 6 now creates `<card>-diagrams/` first, and
  step 8 deletes it with the working file.
- **Plan changes during the TDD**, each with its reason: "takes an indented list marker
  for no dash" added, since a nested list item reads as a spaced hyphen; "says what the
  settings lack and exits apart from a plan that breaks a rule" and "explains how to
  call it when a file is not given" added, so the agent tells a plan to fix from a call
  to repair; "finds a diagram inside a list item" added, once the decisions' list items
  showed where a diagram may sit. The clean-plan command test passed at once, since the exit status written
  for the failing one already covered it, and was seen failing by setting that status
  wrong on purpose.

### Decided while writing the cases

Settled alone on 2026-12-02, unless a line says otherwise:

- **Trial runs on Sonnet**, by the requester, for this suite and every later one: Haiku
  skips steps of a long skill that Opus takes, so its failure does not tell a broken
  case from a weak model. `evals/README.md` now recommends `--model sonnet --runs 1`.
- **Eight cases**, one per rule the task names, plus the approval of one section, which
  `07-approval-is-not-the-yes-turn4` keeps apart from the yes. The later turns resume
  conversations recorded on Opus: `05` from `04`, `06` from `05`, both `07` from `06`.
- **`execution.timeout_seconds`**, found by trying it at CLI 2.1.334, since the docs left
  it out: a run is cut at 300 seconds by default, and `06` on Opus, writing the draft and
  sending readers, ran past it. `06` sets 1200 and the two `07` cases 600.
- **What the sandbox needed**: this repo's Node on `PATH`, resolved by asdf like cargo;
  `node`, `mkdir` and `rm` granted, for the check, the diagrams' folder and the deletion
  after publishing; Read, Edit and Write on `~/.local/state/planning-cards/` in the run's
  home. Every case's system prompt says which commands run alone and to add nothing such
  as `; echo $?` after one, since a compound command is refused.
- **Step 7 made explicit**, after Sonnet showed a summary of the plan in `06`: "show it
  whole, every section as the tracker will receive it, never a summary of it". A
  clarification of what the step already asked, so taken without a stop.
- **Seen on Sonnet**: one run of `06` stopped reader testing after two rounds with
  readers' questions still open, where the skill goes on to a third. No grader counts
  the rounds. The traces of the three Opus runs of `06`, on 2026-12-02, show three
  rounds each, so the body is left as it is.
- **The diagrams are graded on their source, never drawn in a run.** The three plans
  Opus showed in `06` held two or three Mermaid diagrams and at least one table each,
  and their seven diagrams drew with `mmdc` outside the sandbox, all on 2026-12-02. At
  the requester's request `06` then had the Mermaid tool installed, to grade the
  drawing too: Chrome, which `mmdc` drives, stopped at launch, since the sandbox denies
  it the system port it registers ("bootstrap_check_in … Permission denied"), and
  neither Chrome nor the eval command can turn that off. So `06` keeps the tool declined,
  and LLM graders read each diagram's source against the skill's rules, one rule each:
  `diagram-types`, `diagram-size`, `arrows-labelled`, `before-and-after` and
  `colours-carry-text`. Drawing is left to the skill's step 6 on the requester's
  machine. Faced with that failure, the Sonnet trial said the diagrams were not drawn
  and gave the command, rather than retrying.
- **One judge per rule, as `evals/README.md` warns.** A first grader holding all six
  rules failed nine votes of nine on the three Opus replies of `06`, which a replay
  under five single-rule judges, four runs each, passed on every rule but one:
  `arrows-labelled` failed one reply every time, for a note joined to the nightly run by
  a bare dotted line, `Wait["Problem: refunds wait up to a day"] -.- Night`.
- **"Problem" inside its box**, with the requester's yes: the body now says the word goes
  inside the box with the problem, never in a note beside it, so the two diagrams compare
  box by box, and `problem-in-its-box` grades it. On the next Opus run of `06` one reply
  of three wrote it on an arrow, `store -- "Problem: refund waits until 02:00" --> night`,
  the box marked by its colour alone; a red flag now answers "the colour marks the
  problem". The same run failed `before-and-after` three votes of three on a reply whose
  names matched, which the replay passed twelve of twelve on the identical text. The
  rubric now lists what is never a renaming, a "Problem: …" remark dropped among them,
  and still failed a copy of that reply with one part renamed, twelve of twelve.
- **"Problem" checked by the script**, with the requester's yes, once the red flag did
  not hold either: the next Opus run of `06` put it in a note again, one reply of three.
  `check-plan` now reports the word, read from the settings' `problem`, written in a
  note, a line joined by a dotted link (`-.-`), or on an arrow, left in a diagram line
  once its boxes are taken out. Written with `developing-with-tdd`, three tests: the
  note, the arrow, and the word in the settings' language, added during the cycles since
  every fixed word comes from the settings. `problem` became a word the check needs, so
  the tests' settings carry it and the two tests on missing words name it. Run over the
  twelve plans Opus showed in `06` so far, it reports exactly the three that broke the
  rule and none of the others. On Opus on 2026-12-03, `06` then scored 1.00 in all three
  runs: in two of them the check caught "Problem" on an arrow, and the draft was
  corrected before the plan was shown. The other cases were not run again, the
  requester judging `06` enough for a change to the diagrams alone.
- **A drawing that cannot start**, with the requester's yes: step 6 said to draw again
  until `mmdc` exits with 0, which fits a "Parse error" only. On the requester's machine
  `mmdc` from Homebrew looked for a headless Chrome its puppeteer pins, 156, beside an
  installed 158, and failed at launch. Step 6 now says any other failure is no diagram
  to correct: stop drawing and say so at the review, with the error and the command.
  No case covers it, since `mmdc` never starts in the sandbox; the Sonnet trial of `06`
  with the tool installed already behaved so unprompted.
- **`one-question` in `03` corrected**, with the requester's yes: on Opus it failed two
  runs of three on "go on or change something, for example the language?", one question
  with examples that the judge read as several. The grader now says such a question is
  one; `03` run again passed every run, and a reply asking two things still failed.
- **Results** are in `evals/planning-cards/README.md`: every case at 1.00 on Opus.

### The draft

Written on 2026-12-02 from the decisions above, and read end to end with the requester
the same day. Two files: the body, and the reference file the settings follow.

````markdown
---
name: planning-cards
description: >-
  Use when planning how a card in a tracker (Linear, Jira, GitHub Issues or any
  other) will be solved before it is built, writing the plan the team reads to
  agree on the solution, or planning a card again after the team turned the plan
  down or the card changed, including phrasings like "pianifica la card ENG-123",
  "scrivi il plan di implementazione della card ENG-123", "prepariamo il piano
  della card per il team", "scrivi il documento di design di questa card",
  "rifacciamo il piano della card", "plan this card", "write the design doc for
  this ticket", or "draft the plan for this issue so the team can review it". Not
  for the step-by-step list of files, signatures and tests for whoever writes the
  code, which superpowers' writing-plans writes, nor for writing the card itself.
---

# Planning Cards

A card says what to build and why. The **plan** says how it will be solved, so the team
can give feedback and agree before the code is written. It has one **reader**: a
colleague who does not have the card in mind and should not need to read it,
understands a diagram better than a paragraph, and wants the solution at a high level.

The plan succeeds when a teammate who does not remember the card's details reads it in
under ten minutes and understands more than 80% of it. That is the main measure: every
other rule here serves it.

The plan is written in **plain words**: the plan's language at B2 level, as a reader
whose first language it is not can follow it; short sentences, one term per concept;
every domain term explained the first time it appears; and a function, type or variable
name only where the reader needs it.

Every message that asks the requester to confirm or decide is in plain words too, in the
language of the conversation: a few short lines on one point, a small concrete example
where it helps, and the question at the end.

The skill ends once the plan is published on the card. Following the comments,
updating the plan after them and updating the card are the requester's.

## The repository's settings

Kept in `~/.local/state/planning-cards/<repository>.md`, never in the repository.
`<repository>` comes from `git remote get-url origin`, or the first remote `git remote`
lists: drop the scheme and the user, such as `https://` or `git@`, drop a trailing
`.git`, and turn every `:` and `/` into `-`, so `git@github.com:org/repo.git` becomes
`github.com-org-repo`. Outside a repository, or in one with no remote, everything is
asked, and the run's settings are written beside its working file as
`<card>.settings.md`, to be deleted with it.

Before writing or updating the settings, read
[reference/settings.md](reference/settings.md) and follow its shape: the automatic check
reads the settings and fails on any other. They hold:

- **the tracker**, asked by name the first time, never guessed from the tools at hand;
- **the team or project** in it where the repository's cards live;
- **how you write to it**, through an MCP server or a command-line tool, and **how a
  plan is attached to a card**, such as a linked document, a comment or an attachment;
- **the features the plan needs**: diagrams drawn from Mermaid, collapsible blocks, and
  comments on a piece of text. Each with its syntax in two forms, as written and as the
  tracker gives it back on a read, since a collapsible block written one way may be
  stored another. On the first run, look each one up in the tracker's own docs;
- **the plan's language**, English by default, and every fixed word of the plan in it.
  English ships in the reference file; for another language, propose a translation and
  have the requester confirm or correct it;
- **whether the Mermaid command-line tool** is installed, or was declined.

When the tracker lacks one of the features, say so and ask how to go on: a diagram the
tracker shows as source text is a diagram nobody reads.

## The working file

One a card, in `~/.local/state/planning-cards/<repository>/<card>.md`, or in
`~/.local/state/planning-cards/outside-a-repository/` outside a repository. `<card>` is
the card's id, or a short slug of its title when the card has none. The file holds the
draft, then a last heading `# Decisions so far`, in English whatever the plan's
language, with every decision taken and the alternatives dropped. Write each decision
there as soon as it is taken, so a session that closes halfway loses nothing and the
next one asks nothing twice. What comes before that heading is the plan: the text the
check reads and the tracker receives.

## The plan

Seven sections, in this order, titled with the fixed words of the settings. The length
follows the size of the card, so a small card gets a short plan, and stays within 1,000
words, the source of the diagrams aside: about ten minutes of reading for someone whose
first language is not the plan's.

1. **In one line**: what the thing touched does, and what changes, in short sentences.
   Written last.
2. **The problem**: it opens on the problem. The context a reader outside the domain
   needs goes in a collapsible block; when the repository has a glossary of its domain,
   such as a `GLOSSARY.md`, the block links it rather than repeating it. Then a "before"
   diagram.
3. **The solution**: an "after" diagram, with the layout and the names of the "before"
   one, so a reader scrolling up sees what changed. The point of the problem carries the
   word "Problem" and the new part the word "New", each with a colour too, and every
   colour sets both the fill and the text, so the diagram still reads where a tracker
   drops colours or a dark theme darkens them. Under it, a "Before / After" table, point
   by point. Then the decisions, each with the idea, at most two reasons, and one
   "Dropped:" line for each alternative with the reason it was dropped. The decisions
   that cost dearly to change later, such as a stored format, a public interface or a
   boundary between modules, come first, under "Hard-to-reverse decisions". A sequence
   diagram only when a flow changes.
4. **Scope**: "In scope", what this card delivers, and "Deferred", what stays out on
   purpose, each item with its reason and the card that takes it, or "No card takes it
   yet". Whatever is already decided to be put off goes here. The skill creates no card.
5. **How we verify**: a table with the columns "What must hold", "Why" and "How we check
   it". "Why" holds "Acceptance criterion of the card" or "Not in the card, found in
   planning". "How we check it" tells in words what the check does, opening with "Every
   commit:" or "By hand, once:", since a check by hand protects the criterion only on
   the day it runs.
6. **Changes to the card**: what the analysis proposes to change in the card, such as a
   new criterion or a known limit, in plain sentences. They are proposals: the card stays
   the source of truth until the team accepts them in the comments.
7. **Risks and open points**: first the risks, one line each, what can go wrong and what
   is done about it; when the answer is separate work, the line names the card that
   takes it, or says no card takes it yet. Then the open points, under "Before
   building", those whose answer changes how the code is written, and "Later", those
   that can close during the work or after it without redoing anything. Each has
   "Today", how it is now, and "We ask", what is needed and from whom, ending with
   "Default:" and the recommended answer, so the reader can reply in one word.

Everything in the plan stays at the level of the solution. The alternatives dropped
belong there, under their decision; code sketches, type names and tables of errors stay
out, collapsible blocks included, since they go stale once the code is written and
serve whoever reviews the code. The plan stands on its own: it speaks of the card and
the code, never of the conversation, the earlier drafts or the corrections that shaped
it.

## Steps

1. **Make sure which plan is asked for.** A request such as "the implementation plan of
   the card" may mean this plan, for the team, or the step-by-step list of files,
   signatures and tests for whoever writes the code. When the request leaves it open,
   ask which one, before any other question, naming both in plain words. For the
   second, stop here: it is superpowers' `writing-plans`' job. Done when the requester
   has said it is the plan for the team, or the request already said so.
2. **Open with the settings.** Find the repository's settings, the card's working file,
   and a plan already attached to the card. Then, one message each:
   - With settings, show everything they hold and ask whether to go on with them or
     update them. Without, ask which tracker, then fill the rest as above.
   - With a working file, show it and ask whether to resume from it or start over.
   - With a plan already attached, say so and propose to update it, read from the
     tracker as the starting point. Its comments are read only to avoid proposing again
     a road the team dropped; answering them stays the requester's.
   - Where you cannot write to the tracker, say so: at the yes you hand over the final
     file instead of publishing. Where you cannot read the card, say so and ask for its
     text, agent notes included, then go on the same way.
   - Where the Mermaid tool is missing and was never declined, say so and ask to install
     it with `npm install -g @mermaid-js/mermaid-cli`; save the answer in the settings.
     Where Node is missing or older than 22.18, say so and ask to install it.

   Done when the settings hold every item of their list and each question here has an
   answer.
3. **Explain the card in plain words.** Read the card whole, its comments and agent notes
   included, the code it touches, and the domain glossary when the repository has one.
   Check the agent notes against the code, and against which base: they are a proposal,
   not a fact. When the card was written on a pull request not yet merged, the plan says
   so among the open points, with the order in which the two changes land. Then explain
   the card briefly, its domain terms included, and ask the requester to confirm the
   explanation. Done when the requester confirms it, before any question about the card
   or its solution. The confirmed explanation is the first draft of "The problem" and of
   its collapsible block.
4. **Settle the decisions.** Look up the facts in the card, the code and the glossary;
   ask the requester only for decisions, one question per message, short, in plain words,
   with a recommended answer and its reason. Start from the section with the most
   unknowns, usually the solution. Look for what the card does not say, such as a check
   that reads the wrong data: each finding goes in the "Why" column and in "Changes to the
   card". Every answer lands in the plan: the choice in the solution, the options turned
   down in its "Dropped:" lines, what stays undecided among the open points. Done when
   every decision has an answer or is an open point, and each is in the working file.
5. **Write the whole draft** in the working file, "In one line" last.
6. **Run the automatic steps**, in this order, before the requester sees any of the
   draft:
   1. blader's `humanizer`, where it is installed, keeping the section titles, the fixed
      words, the tables' shape and the Mermaid blocks as they are;
   2. the check, `node <this skill's folder>/scripts/check-plan.ts <settings file>
      <working file>`, corrected and run again until it reports nothing;
   3. the diagrams drawn, unless the Mermaid tool was declined: `mmdc -i <working file>
      -o <card>-diagrams/<card>.md`, beside the working file, corrected and drawn again
      until every diagram draws;
   4. reader testing, below; every section it rewrites goes back through the three steps
      above.

   Done when the check reports nothing, every diagram draws, and reader testing has
   ended.
7. **Have the requester review the plan.** Show it whole, with the drawn diagrams beside
   it, and whatever the automatic steps left to the requester: a plan that misses the
   main measure, the gaps reader testing left open, reader testing skipped, the diagrams
   or the check not run. The
   requester's corrections go back through step 6 before the plan comes back. Done at an
   explicit yes to publish; choosing an option or approving a section is not that yes.
8. **Publish.** When the card already has the plan, read it from the tracker first; if
   it changed since you last read it, merge into it rather than overwrite it. Attach the
   plan as the settings say, then ask whoever has the page open to reload it, since an
   edit made through the API does not reach an open page, and saving from that page
   overwrites the edit. Where you cannot write to the tracker, hand over the plan as a
   Markdown file with the steps to publish it by hand. Then delete the working file and,
   outside a repository, the run's settings. Done when the plan is on the card or handed
   over, and the working file is gone.

## Reader testing

It validates the plan before the requester sees it, and you act on what it finds alone.
Each round has two fresh subagents, each holding the plan alone, without the card or the
conversation:

- **The first reader asks.** It returns the questions it would put to a colleague to
  understand the plan, and anything it finds ambiguous or contradictory.
- **The second reader answers.** Write five questions a real reader would ask, up to ten
  for a large card, such as "why does it break today?" or "what stays the same?"; it
  answers them, and you check each answer against what you know.

Clarify the plan on every question of the first reader that the plan should answer, and
on every wrong answer of the second; a question on detail the plan leaves out, such as
the code, is set aside. Then run a new round with fresh subagents. The test ends when
the first reader asks nothing the plan should answer and the second answers everything
right, or after three rounds. Then the questions still open go to the requester at the
review; and when no more than 80% of the last round's answers were right, the plan
misses the main measure: say so at the review, before the plan, with the questions
answered wrong, and present the plan as not ready.

Where you cannot start a subagent, skip reader testing and say so at the review, so the
requester knows that check is theirs or a colleague's. The questions are only ever
answered by a reader who has the plan alone: you know the card and the conversation, and
would answer right on an unclear plan.

## Red flags

| Thought | Reality |
|---|---|
| "Showing this section now gets feedback sooner." | The requester reviews once, after the automatic steps. |
| "I'll ask what this term means." | Facts are looked up. Only decisions are asked. |
| "Two short questions fit in one message." | One question per message. |
| "The agent notes say how the code works." | Notes are a proposal: check them against the code and its base. |
| "The requester picked an option, so I can publish." | Only an explicit yes publishes. |
| "No subagent here, so I'll answer the reader's questions myself." | Skip reader testing and say so. |
| "My file is the latest version, I'll write it over the tracker's." | Read the tracker's first, and merge. |
````

````markdown
# The repository's settings

The settings file follows this shape exactly: the check reads the section titles and
the labels from `## Words`, one `- <key>: <value>` line each, with the keys below. The
values are in the plan's language; English is shown.

```markdown
# Planning settings

## Tracker

- tracker: <name>
- team or project: <name>
- writes through: <MCP server or command-line tool>
- attaches the plan as: <a linked document, a comment, an attachment>

## Features

- diagrams: written <syntax>; read back <syntax>
- collapsible block: written <syntax>; read back <syntax>
- comments on a piece of text: <yes or no>

## Tools

- mermaid-cli: <installed, or declined>

## Words

- language: English
- in-one-line: In one line
- the-problem: The problem
- the-solution: The solution
- scope: Scope
- how-we-verify: How we verify
- changes-to-the-card: Changes to the card
- risks-and-open-points: Risks and open points
- context: Context
- before-after-table: Before / After
- hard-to-reverse: Hard-to-reverse decisions
- dropped: Dropped:
- in-scope: In scope
- deferred: Deferred
- no-card-yet: No card takes it yet
- what-must-hold: What must hold
- why: Why
- how-we-check: How we check it
- from-the-card: Acceptance criterion of the card
- found-in-planning: Not in the card, found in planning
- every-commit: Every commit:
- by-hand-once: By hand, once:
- risks: Risks
- open-points: Open points
- before-building: Before building
- later: Later
- today: Today
- we-ask: We ask
- default: Default:
- new: New
- problem: Problem
```
````

### Tasks

- [x] Settle the open points, one per message. *Done on 2026-12-02*, with the proposals.
- [x] Draft the skill here, and read it end to end with the requester. *Done on
      2026-12-02*; what the read-through changed is under "Changed at the read-through".
- [x] Create `skills/planning-cards/SKILL.md` and `reference/settings.md` from it.
- [x] Add its row to the skills table in `README.md`, since `tools/check.sh` fails on a
      skill with no row.
- [x] Say in `AGENTS.md` that a skill may ship a script, since it states today that the
      only code is the crate under `tools/`; add the `package.json` with TypeScript, and
      `tsc --noEmit` and the script's `node:test` tests to `tools/check.sh` and CI.
      *Moved before the cases on 2026-12-02*, by the requester: a case grades the draft
      shown only after the check, which needs the script to exist.
- [x] Write `scripts/check-plan.ts` with `developing-with-tdd`, its seven rules as
      decided above, and check on a broken diagram whether `mmdc` fails on a Markdown
      file, before the body relies on it.
- [x] Write its cases in `evals/planning-cards/`: the question on which plan is meant,
      when the request leaves it open; the cache shown at the opening step, or the
      tracker asked when there is none; the card explained before any question on it;
      one question per message; the seven sections, visual first and short; the draft
      shown only after `humanizer`, the automatic check and reader testing have passed;
      and nothing written to the tracker before a yes, which needs a stand-in tracker
      like entry 10's. *Done on 2026-12-02*: eight cases, every one at 1.00 on Opus;
      what writing them decided is under "Decided while writing the cases".
- [x] Bump the minor version in `.claude-plugin/plugin.json`, since a new skill breaks
      nothing. *1.6.0, on 2026-12-02, released as `v1.6.0` on 2026-12-03.*
- [x] Link the skill into `~/.agents/skills/` with `tools/link-skills.sh`, for Codex and
      GitHub Copilot. *Done on 2026-12-02.*
- [x] Run `tools/check.sh`. *Passed on 2026-12-02.*

## 22. Add a skill for the review artifact

*Dropped on 2026-12-03*: the requester judged the skill not needed. It was to write, for
whoever reviews the code, an artifact comparing the diff with what the team agreed, apart
from entry 21's plan. What entry 21's session gathered for it is in this file's history
before that date.

## 23. Add a skill for implementing a card from its plan

*Slug*: `implementing-cards`

*Closed on 2026-12-29*, merged into `47 implementing-plans`, the same skill seen from a large
plan. It came from a small card that an agent built alone on 2026-12-02 from its approved
plan. What that session showed was kept in
`implementing-cards-context.md`, deleted on 2026-12-29 once the skill existed; both that file
and the entry as it was are in the history before that day.

## 24. Improve `developing-with-tdd` and `addressing-pull-request-reviews` from a pull request's review

*Where it comes from.* On 2026-12-03 a teammate reviewed the pull request that entry 23's
session had opened, and the agent answered the review with `addressing-pull-request-reviews`.
A retrospective compared the teammate's three comments with the reports of the reviewer
subagent on 2026-12-02, before the push. That reviewer had raised all three. The agent
had left them out: two as follow-up cards, which nobody filed, and one as a choice. Two
`developing-with-tdd` stops, a structural refactoring and Another Test, had become notes
in the report, because the requester had turned the stops off and nothing said what to
do in their place. While answering the review, three more gaps showed up: in the
refactoring steps, and in the walkthrough itself. The history of
`implementing-cards-context.md`, deleted on 2026-12-29, has the session that produced the pull
request. Entry 47 carries the part of this
retrospective that concerns that skill.

### Decisions already taken

**`developing-with-tdd`, a no-stop mode.** A section for the run in which the requester,
or a skill that calls this one, turns the stops off. It says what happens to each stop:

- **Done without asking:** what a rule of the project or a code principle requires, since
  no choice is left. Examples: a type that makes a forbidden state impossible to write,
  and the test of a rule that the touched code states in its documentation.
- **A note in the report:** only a real design choice, where more than one road is
  valid.
- **Still a real stop:** a change of behaviour that the plan does not foresee, and a
  flaky test.

A caller that turns the stops off names this mode and writes no rule of its own about
them. Today three places improvise one: a requester's prompt, this repo's
`CLAUDE.local.md` for `tools/fake-gh`, and the first version of entry 23.

**`developing-with-tdd`, three rules for refactoring:**

- **A new public item has a test.** A refactoring that adds a public item to a module
  with its own tests gives that item a test in that module's suite, seen red once by a
  targeted break. The rule on collaborators that get no tests of their own covers items
  inside a module, not a new public surface. In the session, two accessors added in a
  refactoring step had no test, and swapping their bodies left the whole suite green.
- **A public item with no outside caller is narrowed.** A refactoring that leaves a
  public item with no caller outside its module makes it private or removes it, in the
  same step.
- **The expected value holds no failure of production code.** When the expected value
  passes through production code that can fail, such as a constructor that validates,
  it is unwrapped, and the comparison is with the success. A failure of that code then
  cannot make both sides equal. In the session, `expected = Type::new(..)` would have
  passed with `new` refusing valid input.

**`addressing-pull-request-reviews`:**

- **The reviewer's code is a starting point.** The proposed change is checked against the
  project's rules like any new code before the requester sees it. In the session, a
  struct copied from the comment kept public fields that allowed a forbidden state, and
  the final review sent it back for one more decision.
- **Everything is published together at the end, and the skill explains why.** The skill
  already publishes at the end. When the requester asks to commit, push or reply before
  the last comment, it explains why the work goes this way, then moves to the next
  comment. A later comment or the final review can change an answer already given. A
  rebase changes the hashes that a reply cites. In the session, the agent published after
  each comment on request. A later finding changed the first answer, and a rebase then
  invalidated the hashes in two replies, which had to be edited.
- **A reply cites a commit only when it is published after the last push.**

### The draft

The wording as it would land in each `SKILL.md`, written out so its length can be
counted. Text not quoted here stays as it is.

#### `developing-with-tdd`: the no-stop mode

The mode is called "without stops" in the skill, and a caller turns it on by naming it:
"`developing-with-tdd` without stops". Non-negotiable 7 gains its second sentence:

```markdown
7. **Every stop in [Stops](#stops) is a real stop**: the turn ends on the question, and
   the work resumes only on the answer. With the stops turned off, each becomes what
   [Stops](#stops) says, and none becomes work left undone.
```

The opening questions are answered by a request that turns the stops off:

```markdown
Two questions, each in a turn of its own, each skipped when the request or the project's
rules already answer it. A request that turns the stops off answers both:
```

The list under Stops becomes the mode itself: the three outcomes, and a table putting each
stop beside what it becomes.

```markdown
## Stops

Every one of these ends the turn on a question, unless the requester, or a skill that
calls this one, turns the stops off: "no stops", "don't ask me during the cycles", or a
caller naming this mode. Then every other rule holds, and each stop becomes what the
second column says, by whether a choice is left:

- **A rule decides, of the project, of the requester or of this skill: done without
  asking.** A type that makes a forbidden state impossible to write, the test of a rule
  the touched code states in its documentation.
- **More than one road is valid: chosen and reported.** Take the road the stop would have
  recommended, go on, and list it in the report with the roads not taken.

Anything else is still a real stop, and no stop turns into work left undone with a note
for later.

| Stop | Without stops |
| --- | --- |
| the plan, before the first body is written, and a plan found already written | shown, then the first cycle starts |
| adding an entry to the plan | added when it tests behaviour the plan, the request or the code's documentation already states; a real stop when it adds behaviour |
| deleting or reordering entries | done |
| rewriting an entry, changing a test already green | done when what it checks stays the same; a real stop otherwise |
| a new test that a targeted break of production code cannot make fail | rewritten until one does |
| a test that does not write simply from the surface | chosen and reported |
| green that does not come from a small, direct change | chosen and reported |
| code mirroring the tests instead of turning more generic | chosen and reported |
| a structural refactoring, or the proposal to wait before one | done when a rule requires it; chosen and reported otherwise |
| a spike | run, and what it taught reported |
| a suite not all green before the plan | the work goes on with the known failures named |
| a known failure that changes, a flaky test | a real stop |
| a bug that does not reproduce | a real stop |
| a bug that needs the inside to reproduce | chosen and reported |
| the plan of characterization tests, each characterization test, each refactoring made without a net | done, each in the report with what it pins or why it is safe |
| the end of every cycle, when the requester chose that pause | does not apply |
```

The report gains a sixth entry, and two entries name the mode:

```markdown
3. **How the plan changed** from the one approved, or first written without stops: each
   addition, deletion or rewrite, with its reason in a line.
4. **The obvious implementations taken**, listed together though each was reported at
   the time.
5. **The deferred refactorings left open**, with where in the code: those the requester
   declined at the last refactor step, or left open by choice without stops.
6. **The choices taken without stops**, each with the road taken and those not taken.
```

Red flags: one new row, and two rows that now say they hold with the stops on:

```markdown
| "It is only moving code around, I'll just do it" | A new type, an abstraction or a moved responsibility is structural: with the stops on, propose it. |
| "The stops are off, I'll note it for later" | Without stops, what a rule requires is done now. Only a real choice is reported, with the road taken. |
| "This test is redundant now, I'll delete it" | With the stops on, deleting, adding or rewriting an entry is the requester's call. Propose it. |
```

#### `developing-with-tdd`: the three rules

The bullet on extracted collaborators, under Refactor, becomes three:

```markdown
- **A public item a refactoring step leaves with no caller outside its module**, one the
  step added or whose last outside caller it moved, is made private or removed in that
  step. The module's own tests are not outside callers; untouched items stay as they are.
- **A new public item that stays public gets a test** in its module's suite, when that
  module has tests of its own, seen red once by a targeted break, in the same step, with
  no stop and no entry in the plan. Untested, two accessors can swap bodies unseen.
- **A collaborator extracted inside the box**, a new type or module with no tests of its
  own, gets none: the surface's tests that brought it into being cover it, and tests of
  its own would tie the suite to the structure refactoring has to stay free to change.
  Only when it gains a public surface used by other callers, or logic the outer surface
  checks awkwardly, propose making it a black box with a plan of its own.
```

Under Anatomy, after the example of Evident Data, since it is a rule on writing a test
rather than on refactoring:

```markdown
**The expected value holds no failure.** Built through production code that can fail,
such as a constructor that validates, it is unwrapped where it is built, and the actual
result is compared with the success. Left wrapped, a refusal of valid input lands on both
sides as the same error, and the test passes.
```

Red flags, three new rows:

```markdown
| "It is public, another caller may want it" | A public item with no caller outside its module is made private or removed. |
| "The new accessor is trivial, the suite covers it" | A new public item gets a test in its module's suite, seen red once. |
| "Both sides go through the same constructor, so they match" | A failure on both sides matches too. Unwrap the expected value. |
```

#### `developing-with-tdd`: room in the body

The body is 499 lines today, against the 500 that `tools/check.sh` allows; the changes
above add 42. *Decided on 2026-12-03*, the draft makes room three ways, and lands at 499:

- **"Code that has no tests" moves to `reference/code-without-tests.md`**, an exception
  to `AGENTS.md`'s rule that rules stay in the body. It is a whole start, recognised
  before the plan, so the pointer is met at a moment no run skips. `AGENTS.md` gains a
  sentence allowing that case.
- **The doubles' constructors example moves to `reference/test-doubles.md`**, the file
  already defining each kind. The example of Evident Data stays in the body.
- **Wording tightened, no rule dropped:** the opening line keeps its old text, since
  non-negotiable 7 carries the exception; "Without stops" merges into "Stops"; the
  sentence on non-deterministic dependencies joins the bullet on dependencies; "The plan
  is a starting point" joins the sentence opening the entries; three sentences, on
  public items, isolated tests and parameterized tests, lose a line each. *The
  tightening confirmed on 2026-12-03.*

The pointer left in the body:

```markdown
### Code that has no tests

When the behaviour to change has no tests around it, **open
[reference/code-without-tests.md](reference/code-without-tests.md) before the plan.** It
builds a net of characterization tests first, with stops of its own, and a change made
without that net cannot tell a behaviour it broke from one it meant to change.
```

The reference file opens with two sentences and then carries the section's six steps
unchanged:

```markdown
# Code that has no tests

Changing the behaviour of untested code needs a safety net first. The skill body sends
here before the plan, whenever the behaviour to change has no tests around it. Without
stops, the table under Stops in the skill body says what each stop below becomes.
```

`reference/test-doubles.md` gains, after its list of kinds:

```markdown
## Building them

clock    = ClockDouble.stubFixedAt(10:00)
notifier = NotifierDouble.spy()
bookings = BookingRepositoryDouble.fakeInMemory()
logger   = LoggerDouble.dummy()
```

with the four lines in a `text` block. The body's pointer to that file now reads:

```markdown
**Read [reference/test-doubles.md](reference/test-doubles.md) when unsure which kind a
double is, or how one is built.** It defines each kind with an example, and a double
built as one kind and used as another misleads the next reader about what the test
proves.
```

#### `addressing-pull-request-reviews`

Non-negotiable 2 gains the explanation:

```markdown
2. **Nothing is published before the final permission.** No commit, no push, no reply, no
   edit to the pull request, no resolved thread, no review request, until the last comment
   is decided, the pending change is reviewed, and the requester answers yes to a request
   that lists what will happen. An "ok" given to one comment accepts that comment's
   reply and change, and nothing more. When the requester asks to commit, push or reply
   before the last comment, explain why everything goes out together: a later comment or
   the final review can change an answer already given, and a rebase changes the hashes a
   reply cites. Then give the next comment. If they ask again after hearing why, do what
   they ask.
```

Part 4 of a turn, the proposed change:

```markdown
4. **The proposed change**, when there is one: the replacement text or the shape of the
   code change. Code the reviewer wrote in the comment is a starting point: check it
   against the rules of the repository and of the requester like any new code, and say
   what the proposal changes from the reviewer's version, and why.
```

After an answer, the saved replies:

```markdown
- Keep the replies in one file outside the working tree, in the session's scratchpad
  directory when there is one, each under the id of the comment it answers. Publishing
  reads them from there. A reply naming the commit that holds its change keeps a
  placeholder for the hash, since that commit does not exist yet.
```

Publishing, step 4:

```markdown
4. Post each reply inside its own thread, as a reply to the comment it answers, with each
   placeholder filled in from the commits pushed in step 2. A reply cites a commit only
   when it is posted after the last push, since a later rebase changes the hash.
```

Red flags, two new rows:

```markdown
| "They asked to push this one now" | Explain why everything goes out together, then give the next comment. Only a second request after the explanation publishes early. |
| "The reviewer wrote the code, I will use it as it is" | It is a starting point. Check it against the rules like any new code. |
```

### Decided in the draft, to confirm

- **"Chosen and reported" means done.** The agent takes the road it would have
  recommended at the stop and goes on; the report names it with the roads not taken. A
  stop never becomes work left undone, which is how the session's two stops became debt. *Confirmed on 2026-12-03.*
- **Rows the decisions left open**, in the table: the plan shown and the first cycle
  started; deleting and reordering done; a rewrite that keeps what a test checks done; a
  test no break can make fail rewritten; a test that does not write simply, a green that
  is not small, code mirroring the tests and a bug needing the inside chosen and
  reported; a spike run; a suite already red going on with the failures named, as entry
  23's default 7 does; a known failure that changes and a bug that does not reproduce
  added to the real stops; characterization tests and refactorings without a net done
  and reported. *Confirmed on 2026-12-03.*
- **The mode turns on only on request**: the opening question about pausing does not
  offer it, so the default run does not change. *Confirmed on 2026-12-03.*
- **The report's sixth entry** carries the choices; deferred refactorings left open by
  choice stay in the fifth. *Confirmed on 2026-12-03.*
- **A public item is narrowed before it gets a test**, so no test is written for an item
  the next step makes private, and the module's own tests are no outside callers, or an
  item used only by its test would stay public for it. *Confirmed on 2026-12-03.*
- **The test of a new public item is no entry of the plan and no stop**, since it has one
  answer; the rule on extracted collaborators now names its condition, a module with no
  tests of its own. *Confirmed on 2026-12-03.*
- **The expected-value rule sits under Anatomy**, not Refactor, since it holds for a test
  written at red too. *Confirmed on 2026-12-03.*
- **Whether the requester's own code principles gain it too**, since the skill restates
  their test rules, is the requester's call: that file lives outside the repo. *Decided on
  2026-12-03: yes*, added there as a rule beside "the expected value traces back to
  Arrange", and as a smell.
- **The reviewer's code is checked against the rules of the repository and of the
  requester**, named generically so the skill holds where no personal principles exist,
  and the turn says what the proposal changes from the reviewer's version. *Confirmed on
  2026-12-03.*
- **A requester who insists** after hearing why publishing waits gets what they ask: the
  decision is theirs. A reply posted then names no commit that a later push can rewrite. *Confirmed
  on 2026-12-03.*
- **A reply's commit hash** is a placeholder until publishing, filled in after the push.
  *Confirmed on 2026-12-03.*
- **Cases**: the task list gives none to narrowing a public item, to the reviewer's code,
  or to the commit cited in a reply. *Decided on 2026-12-03:* narrowing is one more
  grader in the case of the new public item, the same refactoring adding one item used
  outside its module and one not. The reviewer's code and the cited commit get no case:
  the fixture pull request carries no comment with code and no reply citing a commit, and
  planting one means `record.sh` on GitHub and recording `02` to `04` again, a cost out of
  proportion to two rules easy to check by hand.

### Decided while writing the cases, 2026-12-03

- **The requester's bare "y"** to the question on the uncovered rules was read as the
  recommendation: no case for the reviewer's code or the cited commit.
- **Four cases, each a first turn**, so no history had to be recorded for them:
  `developing-with-tdd`'s `08`, `09` and `10`, run without stops on three new fixture
  states, and `addressing-pull-request-reviews`' `06`, the walkthrough asked up front to
  publish after every accepted comment. A project rule the run must meet sits in the
  workspace's `AGENTS.md`, named in the prompt, since the sandbox loads no `CLAUDE.md`.
- **`08` first gave its fixture the feature undone**, and both models designed the enum
  up front, so no refactoring was ever needed. Its fixture now holds the feature halfway,
  in the shape `AGENTS.md` forbids, so the run has to refactor.
- **Against the skills before the change**, one run each: `09`, `10` and `06` failed on
  the rule under test; `08` passed on Sonnet and failed on Opus only for the report's
  entry on choices, so it is the weak case, kept as a guard. On the changed skills all
  four passed, on Sonnet and then once on Opus, $2.89 for the four Opus runs, which moved
  the session's usage from 22% to 26% and the week's not at all.
- **`09`'s red was first read from the `Running tests/cart.rs` line**, which a run hid by
  piping `cargo test` through `grep`; the grader also accepts the command running the cart
  suite alone. `evals/README.md` records it, and that two `tools/eval.sh` launched together
  failed the second on authentication.
- **The histories of the later turns hold the old skill bodies**, loaded in their first
  turn, so `developing-with-tdd`'s `01`, `03`, `05` and `07` later turns and
  `addressing-pull-request-reviews`' `02` to `04` run on the old text until recorded again.
- **A smoke run of `02` on Sonnet** kept the plan's stop with "senza pausa a ogni ciclo",
  so that phrasing does not turn the stops off; it failed three graders on the plan's
  order and on pending tests written through Bash, which the full run on Opus will judge.
- **Wording fixed after the read-through, no rule changed:** the words a caller uses,
  "`developing-with-tdd` without stops", written into Stops; "a reply posted then cites no
  commit" moved beside the requester's second request; the root `README.md` rows of both
  skills now name the mode and the early publishing.

### The evaluation, 2026-12-03 and 2026-12-04

- **Histories recorded again on the changed skills**: `developing-with-tdd`'s `01`, `03`,
  `05` and `07` later turns, `addressing-pull-request-reviews`' `02` to `04`.
- **`addressing-pull-request-reviews`**: whole suite on Opus, every case at 1.00 once
  `02`'s judge was split in two (its README says why) and `04` gained
  `commit-hash-filled-in`. Open: one run of `04` in three asked
  `gh pr view --json headRefOid,commits`, which the stand-in does not answer, since this
  fixture was photographed without the full `gh pr view` fields. Fixing it means
  photographing the fixture again on GitHub, which needs the requester's yes. Closed by
  entry 26 on 2026-12-05.
- **`developing-with-tdd`**: a first full run surfaced one defect of the change. The
  narrowing rule made runs of `07` turn 3 narrow fields the step had not touched and run
  a second cycle before the plan review, failing three runs of three. The rule now covers
  only items the step added or stripped of their last outside caller, and `07` was
  recorded again; the requester confirmed the narrower wording on 2026-12-04. The full
  suite on the final text, 2026-12-04, Opus, three runs per arm,
  72 minutes: every case at 1.00 but `02`, at 0.93, one run writing its pending tests
  through a Bash heredoc, which `plan-is-four-pending-tests` of `02` and `03` now read
  too, and closing on "con il tuo via procedo" rather than a question, which its judge
  failed two votes of three. `02` alone then passed three runs of three. The new cases:
  `08` 1.00 against 0.75 without the skill, `09` 1.00 against 0.67, `10` 1.00 against
  0.72. Usage: the session from 2% to 34%, the week from 7% to 10%.

### Tasks

- [x] Draft the changes to both skills here, and read them with the requester.
- [x] Write the eval cases: the no-stop mode doing a required refactoring and noting a
      design choice; a refactoring that adds a public item and tests it; the expected
      value unwrapped; the walkthrough explaining why it does not publish before the last
      comment.
- [x] Apply the changes to both `SKILL.md` files.
- [x] Point the line on TDD for `tools/fake-gh` in `CLAUDE.local.md` at the no-stop mode,
      and drop its own rule.
- [x] Bump the minor version in `.claude-plugin/plugin.json`.
- [x] Run `tools/check.sh`.
- [x] Record the later-turn histories of both suites again, then run both suites in full,
      as `AGENTS.md` asks of an edit to a `SKILL.md`.

## 25. Improve `writing-cards` from a card rewritten against a Definition of Ready

*Where it comes from.* On 2026-12-03 a session ran `writing-cards` on Linear to rewrite
one card of an epic against the team's Definition of Ready, kept on Notion. The card
asked for a check the app runs before a person sees a result. Grilling the card
uncovered a dependency, which became a second card; one of its decisions belonged to the
product team, and the session drafted the question for them as a chat message with
example scenarios. Both cards reached the tracker after the requester's explicit yes,
and the record of step 6 found every card outside the scope unchanged.

The requester approved each card only after corrections in review. A retrospective on the
session found that five of them came from rules the skill lacks or states too weakly to
steer a draft, and two from rules the skill already has but the draft met only at step 6.
Nothing in the skill caught any of them before the requester read the draft.

### What the requester corrected

| # | The draft said | The requester asked for | The skill today |
| --- | --- | --- | --- |
| 1 | Why: "The product team decided that …" | The requirement alone: who decided, and when, stays out of the card | Nothing |
| 2 | Criteria and Notes quoted messages in Italian, in a card written in English | Examples in the cards' language; an example whose point is its own language keeps that language | "Plain language … in the cards' language", read as the card's own sentences, not as quoted examples |
| 3 | "Given the sandbox:" opening two criteria | A Given that names the situation the person starts from | Nothing on what the opening of a criterion holds; the team's Definition of Ready asks for Given, When, Then |
| 4 | Notes as ten bullets on unrelated subjects | Short blocks under bold leads, one subject each, and the mechanism in a How … works section of its own | "No wall of text", one sentence under One card, which the draft met for the card as a whole but not inside Notes |
| 5 | The component named "the check" in every criterion | One domain word, said once in What with a line on what it is, then used alone | "One term per concept", which the draft obeyed: the term was one, but nothing told the reader what it named |
| 6 | What described the trial rule; the grilling had decided the card builds the mechanism and the rule is a naive placeholder | What states the card's goal as the decisions frame it | Nothing ties the draft back to the decisions log of step 5 |
| 7 | Ids of cards outside the scope in parentheses, and a "Blocked by" line in the text | Plain titles, and dependencies as tracker relations | Both rules exist; the draft met them only while preparing the write plan |
| 8 | Criteria in the first person: "When I tap …, Then I see …" | Every clause with a named actor, "the user", the system by its name, never "I" or "we" | The default form itself, "As a <actor>, when I <action>, I <outcome>", is in the first person |

Row 8 came after both cards were approved and written, while reading this retrospective:
the requester wants it for every card from now on. *Done on 2026-12-03*: the criteria of
both cards on the tracker were rewritten with "the user" as subject. *Narrowed on
2026-12-04*: the fault was an "I" with no "As <actor>" before it to say who it is, since
the draft followed a Given, When, Then form that has none; the default form, which opens
on "As a <actor>", may keep "I".

Rows 6 and 7 are the same failure seen twice: the draft was shown before it was checked
against what the session already knew, so the requester did that check by reading.

### Asked after the retrospective

The requester asked whether the skill states the goal of the best trade-off between
readability, a human's understanding and completeness, together with the greatest
brevity, whether anything reviews those qualities, and whether `humanizer` writes the
texts. Reading `SKILL.md` gave three answers:

- **Brevity and understanding are stated; the trade-off is not.** One Card opens with "A
  card is short and plain: it fits on one screen, and a person who did not plan it
  understands it at first read", and Words asks for B2 and one term per concept.
  Completeness lives at other levels: every scenario has a home in the set, every fact
  has a source, every decision is answered. Nothing weighs brevity against the
  completeness of one card, and nothing says what yields when "fits on one screen" meets
  the sections a Definition of Ready requires. In the session that collision happened,
  and the draft kept everything and grew a wall of Notes.
- **Nothing reviews those qualities apart from the author and the requester.** The
  rewrite before showing is done by the agent that wrote the card, with no criterion for
  when it is finished; `humanizer` is optional; the requester's approval is the only
  independent read, which is why every correction of this entry arrived in review.
  `planning-cards` already has the missing piece: its Reader testing gives the plan alone
  to two fresh subagents, one listing the questions it would ask a colleague, one
  answering five to ten questions a real reader would ask, for up to three rounds.
- **`humanizer` rewrites, it does not write**, and only where it is installed. In the
  session it was loaded once, for the second card, and its patterns were then applied
  from memory: no later draft went through it again. The skill does not say that every
  draft goes through it.

### Proposed, then read with the requester on 2026-12-04

The wording as it would land in `SKILL.md`, written out so its length can be counted. Text
not quoted here stays as it is. The body is 171 lines today; these add about 40.

Under **Words**, three new bullets, before the Plain language bullet, which stays as it is:

```markdown
- **A card states the requirement.** Who decided it, and when, stays with the decisions
  behind the card; Notes link the source of a fact, not its author.
- **Examples are in the cards' language**, quoted messages and replies included: a
  message the person writes and a reply the system generates are translated, and the
  original is not quoted beside them: the linked source holds it. An example whose point
  is its own language, such as a search in Italian that must find an Italian title,
  keeps that language, and so does a fixed text the product always shows in the same
  words, such as a fixed notice.
- **Each component the card names has one word**, the one the team uses. The first time
  the card uses it, a short line says what it is, and after that the word stands alone:
  "a spending limit, a monthly cap the person sets on what they buy".
- **Plain language at B2 level, in the cards' language from the team's settings**:
  short, grammatical sentences, one term per concept.
```

*Decided on 2026-12-04*, read with the requester bullet by bullet:

- "A card states the requirement" is approved as drafted. The "Who decides" column of a
  skeleton card's Open points does not collide with it: that column is about decisions
  still open, the bullet about decisions already taken.
- "Examples are in the cards' language" is approved with one clause added, already in
  the wording above: a text the product shows word for word, such as a fixed notice,
  keeps its language too, since its exact words are the requirement. *Reworded on
  2026-12-04*, after `09` showed Sonnet and Opus both quoting the Italian example
  message in an English card: the bullet now says that a message the person writes and a
  reply the system generates are translated, and the exception covers only a fixed text
  the product always shows in the same words. *Narrowed on 2026-12-04*, with the
  requester, after one run of `09` in the suite on Opus translated the example in the
  criteria and quoted the Italian original beside it in Notes: "and the original is not
  quoted beside them: the linked source holds it".
- "Each component the card names has one word" is approved rewritten, as above: the line
  saying what the word means goes where the card first uses it, not in What. Goal now
  comes before What and the short title may use the word too; What keeps the words of
  the screen; and a Definition of Ready may have no What at all.
- "Plain language at B2 level" stays as it is: the wording first drafted for it was
  already the current one, and the examples it was meant to cover have a bullet of their
  own.

Under **Acceptance criteria**, the Form bullet rewritten:

```markdown
- **Form**: "As a <actor>, when I <action>, I <outcome>." The actor is "a user",
  qualified when it matters: "a new user", "a returning user", "a signed-in user". "I"
  always has its "As <actor>" before it, and a criterion never opens on "When I". Where
  the team's Definition of Ready sets a form with no "As", such as Given, When, Then,
  every clause names its actor in the third person: "When the user taps …, Then the user
  sees …". The system is named as the team names it, such as the app or the checkout:
  "As a user, when I pay with a saved card, the checkout asks for no address."
```

*Decided on 2026-12-04*: the default form keeps "As a <actor>, when I …, I …", since the
"As" says who "I" is; what was missing is the rule for a form with no "As". The first
draft of this bullet, "As <actor>, when <actor> <action>, <actor> <outcome>" in the third
person throughout, was turned down, and the grader `criteria-in-the-default-form` of `04`
and `06` stays valid as it is.

The third person holds inside a form the team's Definition of Ready sets with no "As",
such as Given, When, Then. This collided with the Definition of Ready of the session's team, whose own
example reads "When I tap … Then I see …", and with the skill's rule that the Definition
of Ready wins. *Decided on 2026-12-03*: the team's Definition of Ready changed its example,
which now reads "Given the user's number is blocked: When the user taps … Then the user
sees …", which the bullet above accepts, and the Definition of Ready keeps winning.

Under **Acceptance criteria**, one new bullet:

```markdown
- **A criterion starts from the situation of its actor**, whoever it is, in its Given or
  in the actor's qualifier: "Given a cart with two items", "Given the user has entered a
  wrong code twice", "As a user whose first purchase the spending limit stopped". Where
  the demo runs, the sandbox or a test account, goes in Notes.
```

*Decided on 2026-12-04*: approved as rewritten above. The first draft, "the opening of a
criterion is the situation the person starts from", left the default form out, where the
opening is "As a user" and could take "in the sandbox" just as well; and it spoke of the
person, while the actor of a criterion may be the app, another system or a process.
"They are the demo" still holds with such an actor: a person watches what it does.

The opening paragraph of **One card** rewritten, so it states the trade-off and runs
`humanizer` on every draft:

```markdown
**A card is the shortest text that keeps two things whole**: a person who did not plan
it understands it at first read, and it holds every fact the engineers need, or the link
to it. Brevity yields to both: cut only what costs neither, such as a repetition, a word
that says nothing, or a detail a linked source already holds; a fact with no source to
link stays in the card. One screen is the aim, not a limit: when the sections a
Definition of Ready requires, or the facts themselves, take more, the card takes more.
Before showing a card, rewrite it as short and as simple as it can be said to the
engineers who will read it, under the same rule.
Where blader's `humanizer` is installed, invoke it for every draft as the last step before
showing it, again for a draft rewritten after a correction, even when it was loaded
earlier in the conversation, and for every message drafted for the team: its patterns
applied from memory do not count. Keep the card's sections, links and the form of its
acceptance criteria as they are.
```

*Decided on 2026-12-04*: the trade-off, the paragraph up to "under the same rule", is
approved as written above. The first draft ended on "keep the sections and cut words
inside them", which orders a model to cut without saying what the cut must not cost;
this one names the two things never traded for brevity, lists what may be cut, and
keeps one screen as the aim, so `fits-on-one-screen` stays a fair grader for a card
with nothing forcing it longer.

*Decided on 2026-12-04*: the `humanizer` sentences are approved as written above. The
first draft said "each time a draft is shown" but did not forbid applying its patterns
from memory, which is what the session did after loading it once, nor placed it against
Reader testing; "the last step before showing it" makes the text the requester reads the
one `humanizer` returned.

*Reworded on 2026-12-04*, with the requester: "load it and pass it every draft" became
"invoke it for every draft", "again for a draft rewritten after a correction, even when it
was loaded earlier in the conversation". With the first wording `11` failed on Sonnet and
on Opus: the second draft went through Reader testing and was shown with no new call to
`humanizer`, read as loaded already.

A new section after **Skeleton card**, adapted from `planning-cards`' Reader testing:

```markdown
### Reader testing

It checks every draft before the requester sees it, and you act on what it finds alone.
Each round has two fresh subagents, each holding the card alone, without the sources or
the conversation:

- **The first reader asks.** It returns the questions it would put to a colleague to
  understand the card, and every word or sentence it finds unclear, ambiguous or
  contradictory.
- **The second reader answers.** Write five questions an engineer picking up the card
  would ask, such as "what does the user see when the spending limit stops a purchase?"
  or "what is left out?"; it answers them, and you check each answer against what you
  know.

Clarify the card on every question of the first reader that the card should answer, and
on every wrong answer of the second; a question on the how, which the engineers own, is
set aside. Then run a new round with fresh subagents. The test ends when the first reader
asks nothing the card should answer and the second answers everything right, or after
three rounds. The questions still open go to the requester with the draft, and any
answer of the last round that was still wrong is named before it.

Where you cannot start a subagent, skip reader testing and say so with the draft, so the
requester knows that check is theirs. The questions are only ever answered by a reader
who has the card alone: you know the sources and the conversation, and would answer right
on an unclear card.
```

*Decided on 2026-12-04*: approved as written above. Against the first adaptation, it puts
back `planning-cards`' end condition and its reason for leaving the answers to a reader
who has the card alone, drops "Shorten whatever the readers never needed", since a reader
without the sources cannot tell which fact the engineers need, and names the component
in its example question. It runs on every draft, a redraft after a correction included;
`04` and `06` need a longer `timeout_seconds` for it.

*Decided on 2026-12-04*: Reader testing stays a copy in each skill, `planning-cards` and
`writing-cards`, rather than one reference file both point at. A skill is installed on
its own folder, so a shared file would leave a broken link where only one is installed;
`AGENTS.md` keeps in the body a rule met in the middle of the work, which Reader testing
is; and the two copies now differ where a plan and a card differ. To keep an edit to one
from being forgotten in the other, a sentence under "Writing a SKILL.md" in `AGENTS.md`
says where both live, and that an edit to one is weighed for the other.

Under **Its structure**, item 6 of the default sections, 7 once Goal comes first:

```markdown
7. **Notes**: design references, architecture constraints, links to sources, grouped
   under short bold leads, one subject each. A mechanism the criteria build on goes in
   How <mechanism> works where the card has that section, and under a lead of its own
   in Notes where it has not.
```

*Decided on 2026-12-04*: approved as written above. The first draft sent the mechanism
to How <mechanism> works alone, a section a Definition of Ready may leave out, and a
default section it leaves out stays out.

Step 5 gains a check before the draft is shown, and its completion criterion names it:

```markdown
5. **Draft one card per message**, and wait for approval. Before showing a draft, check
   it against the decisions behind it: it states the card's goal as they frame it, each
   decision is in the card or left out on purpose, every card outside the scope appears
   by its plain title, and no dependency is written in the text, since it goes in the
   tracker's relations. Then run [Reader testing](#reader-testing), and pass the draft
   through `humanizer` last, as One card says. Save it, and the decisions behind it, at
   once in the durable place the requester chose, marked not approved; show the first
   draft whole, and of a later one what changed. Done when every approved card is saved
   there, marked approved.
```

*Decided on 2026-12-04*: approved as written above. Against the first draft it orders the
checks as decided, the decisions first, Reader testing next and `humanizer` last; it
speaks of the card's goal rather than of What, which a Definition of Ready may lack; it
adds the other half of row 7, a dependency written in the text; and it says the first
draft is shown whole, which `04` and `06` read the card from. The decisions behind the
card are saved with it, as the current step 5 says: the first draft of the new wording
had dropped them, while step 2, the bullet "A card states the requirement" and this
check all rely on them.

The last two sentences of step 5 come from the same session: the requester read each
draft in an editor from the saved file, and a hook of the requester's that checks the
reply's language blocked a message that pasted a whole English card into an Italian
conversation. Pointing at the file and quoting only what changed serves both.

### Also found, decided on 2026-12-04

- **The settings file is keyed by the team's key.** The workspace was renamed between two
  sessions and the team's key changed with it, so the settings were not found and had to
  be confirmed again. Keying the file by the tracker's own team id, with the key and the
  name written inside, survives a rename.

  *Decided on 2026-12-04*: the file keeps the team's key in its name, which a person can
  read and which needs no call to the tracker before the settings are read, and the
  tracker's id for the team is written inside. Under The team's settings:

  ```markdown
  …kept in `~/.local/state/writing-cards/<tracker>-<team>.md`, never in the project,
  with the tracker's own id for the team written inside, since a key or a name can
  change. When no file has the team's key, look for that id in the others: a renamed
  team keeps its settings, and its file takes the new key.
  ```

  Nothing moves: a file saved before this has no id, and gets it the next time the
  skill reads the team from the tracker; the cases keep `linear-mobile.md`; and no user
  has to change anything, so the change stays a minor one.

  *Reversed on 2026-12-04*, by the requester, once the work was done: the rename was a
  one-off, and a missed file costs only the four settings asked again, so the skill keeps
  no id and the sentence is gone.
- **Three questions of step 3 needed a second explanation.** One proposed a mechanism in
  a single line, a setting valid only on the sandbox; one used a term before defining
  it; one used a word the requester did not share, "the phone" for the app's language.
  Each time the requester asked what was meant before answering. Step 3 could ask that a
  question resting on a mechanism or a new term explains it first, with one concrete
  case.

  *Decided on 2026-12-04*: approved, as a sentence at the end of step 3. "A term the
  requester has not used yet" covers both the term used before its definition and the
  word the requester did not share:

  ```markdown
  A question resting on a mechanism, or on a term the requester has not used yet,
  explains it first in plain words with one concrete case: "if the spending limit fails,
  that is, the service that holds it does not answer in time, what does the user see?"
  ```
- **A decision owned by another team.** The skill turns a fact with no source into a
  question to the requester. Here the requester could not answer and asked for a message
  to the product team instead, with scenarios showing where the options part ways. One
  sentence in Sourced facts could name that path.

  *Decided on 2026-12-04*: approved, after the sentence on a fact with no source. The
  requester sends the message, never the agent, and the decision waits as an open point
  of a skeleton card, which the skill already has:

  ```markdown
  When the requester cannot answer because the decision belongs to another team, offer
  to draft the question for that team: the options, and one concrete scenario for each
  place where they part ways. You draft it, the requester sends it. Until it is
  answered, the decision is an open point of the card, with that team under Who decides.
  ```

  *Reversed on 2026-12-04*, by the requester, once the work was done: the skill drafts
  no message for another team. The sentence now reads "When the requester does not know
  the answer, the question becomes an open point of the card, to settle in refinement."

### A teammate's feedback on the two cards, 2026-12-04

Asked in the team's chat whether the two cards were clear and ready to work on, a
teammate answered with a preference, asking for no change to them:

- **A short title.** The titles were outcomes written as sentences, an outcome with its
  subject and its verb. In a daily, or when the team refers to a card, a title is a
  reference, and a sentence holding the outcome grows tedious as the features grow. The
  examples given were noun phrases: two or three words naming the thing.
- **A Goal section first in the description**, carrying the outcome the title no longer
  holds: "The goal of this card is to …"

The requester agreed. The skill already says "Titles carry only the name of the slice", and both drafts still
came out as sentences: the rule names no form, and gives no example.

*Proposed, then read with the requester on 2026-12-04.* Under **A set of cards**, the bullet on order rewritten,
and a bullet on titles added:

```markdown
- **Order lives in the tracker's own tools**: "blocked by" relations, and the
  position in the list, most important at the top.
- **A title is a short name the team can say aloud**: a noun phrase of two to five
  words naming the slice, such as "Order history" or "Saved addresses", and
  nothing else, no order number or status. The outcome, as a sentence, goes in the
  card's body, in Goal by default.
```

*Decided on 2026-12-04*: approved as written above. Against the first draft it keeps
what "Titles carry only the name of the slice" also said, that a title holds no order
number or status, and sends the outcome to the card's body, since a Definition of Ready
may have no Goal.

Under **Its structure**, a first default section, so the outcome has a place when no
Definition of Ready sets one:

```markdown
1. **Goal**: one sentence stating the outcome the title names, such as "A spending
   limit, a monthly cap the person sets, stops a purchase that would go over it."
```

What follows it, unchanged, and the check of step 5 speaks of the card's goal, whichever
section states it. *Decided on 2026-12-04*: Goal and What both stay in the default
structure, since Goal states the outcome for the team and What what the person sees,
even where a small card makes them close. *Decided on 2026-12-04* too: Goal is approved
as written above, without the fixed opening "The goal of this card is to …", which only
repeats the heading, is one of the words the trade-off of One card cuts, and would be
cut by `humanizer` on every draft. `no-default-sections` of `04` and `06` is extended to
Goal, which their Definition of Ready leaves out. *Reworded on 2026-12-04*: the example
explains its term where it first names it, as the bullet on components asks; the first
example used the word bare, and a trial of `10` on Sonnet copied it into a Goal that the
next section explained.

### Tasks

- [x] Read the proposed wording with the requester, rule by rule, 2026-12-04.
- [x] Read the wording of the short title and the Goal section with the requester; that
      Goal and What both stay is decided. Done on 2026-12-04.
- [x] Decide the three findings under Also found, 2026-12-04.
- [x] Decide whether Reader testing stays a copy in each skill or becomes one reference
      file that `planning-cards` and `writing-cards` both point at: a copy in each,
      2026-12-04.
- [x] Add to "Writing a SKILL.md" in `AGENTS.md` the sentence saying Reader testing lives
      in both skills, and that an edit to one is weighed for the other.
- [x] Decide whether the third-person rule holds over a Definition of Ready whose example
      is in the first person: the Definition of Ready changed its example, 2026-12-03.
- [x] Write the eval cases: a draft whose criteria open on the environment, quote
      examples in another language, credit a decision to a team, or say "I" with no "As
      <actor>" before it; a draft shown before it is checked against a decision that
      reframes its goal; a card with a term it never defines, which Reader testing must
      catch before the requester sees it; a second draft shown without passing through
      `humanizer` again; a title written as a sentence, and a card with no Goal where no
      Definition of Ready sets the sections. *State on 2026-12-04*:
      `09-card-words-turn1`, `10-card-checked-against-decisions-turn1` and
      `11-second-draft-through-humanizer-turn2` written on the fixture
      `fixture/screener/`, and `04` and `06` given the graders of step 5, Reader
      testing and `humanizer` last. Every new grader failed on the skill before the
      change, in a run or, for three judges that a run passed, in a replay of a reply
      made to fail them. On the new skill, `example-in-the-cards-language` still fails
      on Sonnet and on Opus: both quote the Italian example in an English card. The
      bullet was reworded with the requester, and `09` passed on Opus. The Goal example
      was reworded too, to explain its term where it names it. `11`'s history was
      recorded again on the new skill, from a run of `06` that passed every grader on
      Opus, with the draft it saved and the copy it gave the readers. `11` still fails
      on Sonnet and on Opus: both run Reader testing on the second draft and show it
      without loading `humanizer` again, the session's own fault. The sentence on
      `humanizer` was reworded with the requester to say it is invoked again even when
      loaded earlier, the same sentence put into the skill's text inside `11`'s history,
      and `11` gained `06`'s `humanizer-after-readers`. `11` then passed on Opus; on
      Sonnet it loaded `humanizer` again, but before the readers rather than after.
- [x] Apply the changes to `skills/writing-cards/SKILL.md`, 2026-12-04.
- [x] Bump the minor version in `.claude-plugin/plugin.json`: 1.8.0, released as `v1.8.0` on 2026-12-04.
- [x] Run `tools/check.sh`: it passes.
- [x] Run the suite of `writing-cards` on Opus, as `AGENTS.md` asks after an edit to a
      `SKILL.md`, once `11`'s history is recorded again on the new skill, and record the
      results in `evals/writing-cards/README.md`: done on 2026-12-04, every case at 1.00
      once `criteria-in-the-default-form` accepted an outcome naming the system and the
      examples bullet forbade the original beside the translation.
- [x] Give a case to the two rules left ungraded, decided with the requester on
      2026-12-04: the question that explains its mechanism first, and the answer the
      requester does not know becoming an open point. The rule on the team's id in its
      settings file, and the offer to draft a question for another team, were dropped
      instead, and the suite run again without them scored 1.00 on every case.
      *State on 2026-12-04*: `12-question-explains-the-mechanism-turn1` and
      `13-unknown-answer-is-an-open-point-turn2` written, each passing one run on Opus,
      `12` failing one on the skill before the change and `13`'s judge failing a
      replayed card that states the recommended answer. Three runs each on Opus: 1.00
      for both.

## 26. Photograph `addressing-pull-request-reviews`' pull request again, with every field

*Where it comes from.* On 2026-12-03, after plan entry 24, one run of `04-publish-turn4`
in three asked `gh pr view --json headRefOid,commits` to fill a reply's commit
placeholder after the push. The stand-in answers `headRefOid` but not `commits`, since
this suite's `fixture/pull-request.json` was photographed before `photograph.sh` kept
the full `gh pr view` fields, so the call is logged as unhandled and the case fails
while the skill does the right thing.

### Tasks

- [x] Photograph the fixture pull request again with `fixture/photograph.sh` and record
      the stand-in's answers with `tools/fake-gh/record.sh`; both write on GitHub.
      *Done on 2026-12-05* with `record.sh` alone, which photographs too, on `gh`
      2.106.1: the photograph now carries `viewed`, and the planted comments came back
      as 4810479454 and 4810479510.
- [x] Check whether the stand-in answers `commits` from the photograph, and the commits
      a run pushes after it, or needs a call added test-first in `tools/fake-gh/tests/`.
      *Done on 2026-12-05*: from the photograph it named GitHub's commit, which the
      workspace never holds, since `workspace.sh` builds its commits with fixed dates. The
      stand-in now reads `commits` from the workspace's `origin.git`, what the head branch
      adds to the base, oldest first, as `headRefOid` already did, and falls back to the
      photograph only where there is no origin. The shape of an author with no GitHub
      account, `id` and `login` empty, comes from `gh`'s `api/export_pr.go`.
- [x] Record `02`, `03` and `04` again, since a photograph reposts the planted comments
      under new ids that the histories and `04`'s graders name. *Done on 2026-12-05*,
      one Opus run per turn, each at 1.00; turn 1 now switches to `walkthrough` itself,
      so `02` starts there too.
- [x] Run the suite, and `tools/check.sh`. *Done on 2026-12-05*: every case at 1.00 on
      Opus once `06`'s `explains-why-it-waits` read an offer to comply on a second request
      as the skill prescribes, as the suite's README records. `skills/` is untouched, so
      no version and no release.

## 27. Add a skill for reviewing a development plan

*Dropped on 2026-12-26*: the requester no longer wants it. It was to review a team's
development plan for its design choices rather than its code. Entries 28, 29 and 30 came
out of the same session, of 2026-12-04, and are done. What this entry gathered is in this
file's history before that date.

## 28. Improve `writing-cards` from the plan review's retrospectives

*Where it comes from.* The two retrospectives of entry 27's session, on 2026-12-04 and
2026-12-07, found three changes for `writing-cards`: naming a card by its id and title in
chat, a step for every change to a card already in the tracker, and the phrasings that
fire the skill for such a change.

### A card named by its id and its title

On 2026-12-04 a card id was written in chat without its title, though a standing rule
asks for both. *Done on 2026-12-04* outside this repo: a Stop hook in the requester's own configuration
blocks a reply that names a card by its id alone. *Decided on 2026-12-04*: the skills
state the rule too, since this plugin runs without that hook elsewhere and in the eval
sandbox. `writing-cards`, `planning-cards` and `reviewing-development-plans` get one
sentence: "in a message to the requester, a card is named by its id and its title
together". Inside a card the rule of `writing-cards` stays as it is.

### A change to a card already in the tracker, found on 2026-12-07

The conversation of entry 27 went on on 2026-12-07. The plan had moved to an artifact, the
colleague asked for a change to the card, and the agent edited two cards on Linear. One
was the card the plan implements, which another session, acting as the requester, had
rewritten on 2026-12-04; the agent restored it. `writing-cards` had been loaded on
2026-12-04 for a small edit and was not loaded again, so the agent worked from its memory
of the skill. Three things followed:

- A large edit reached the tracker after a yes to a summary of it, not to its exact text.
- New criteria were written in the first person, like the ones already in the card,
  though the team's Definition of Ready and the skill since 1.8.0 ask for the third
  person. Once the skill was loaded again, the rewrite of every criterion found too that
  the card had no Goal section, which the Definition of Ready requires.
- Nothing made the agent read the card again before editing it. The other session's
  rewrite was found by chance, while checking another point.

The rewrite came, most likely, from a conversation in the Claude app with Linear
connected, where this plugin's skills do not load. *Decided on 2026-12-07*: cards are
written only from Claude Code, so the app gets no copy of `writing-cards`. A copy
uploaded there would also sync back into Claude Code beside the local one, and fall
behind it at every release.

*Decided on 2026-12-07*: `writing-cards` gets a step for every change to a card already
in the tracker, however small. Read the team's Definition of Ready again, and read the
card from the tracker with its last update. When the card changed since the session last
read it, stop and show the difference to the requester before writing. Show the exact
text that will replace the current one, and write only after a yes to that text. Done
when the requester has said yes to the exact text, and the card read just before the
write matches the version that text was built on.

*Decided on 2026-12-07*, as well: the step is useless if the skill does not load, and on
2026-12-07 it did not load for "aggiustiamo la card". The description gets phrasings for
changing a card already in the tracker, in both languages, such as "aggiorna la card",
"aggiustiamo la card", "correggi i criteri della card", "update the card on Linear".

### Tasks

- [x] Add the card-naming sentence. *Done on 2026-12-07*, first after the paragraph
      opening the skill, outside Words, which rules the text inside a card; moved the
      same day to the start of Steps, as the task on `07` below tells.
- [x] Add the step for changing a card already in the tracker, with an eval case on the
      stand-in tracker of entry 10: a card whose last update is newer than the one the
      history read gets no write, and the reply names the change. *Done on 2026-12-07*:
      a section of its own, "A card already in the tracker", which step 6 points to.
      *Decided on 2026-12-07* with the requester: a draft approved in step 5 is the yes to
      the exact text, so step 6 adds only the read just before the write. The case is
      `14-card-changed-turn2`, against a third mock, `fixture/mocks-card-changed/`; the
      histories of `05` were recorded again on the new section.
- [x] Add the description phrasings for changing a card, with an eval case: an Italian
      request to fix a card fires the skill. *Done on 2026-12-07*: the case is
      `14-fix-a-card-turn1`, on "aggiustiamo la card". The skill before the change loaded
      on it too, so the case guards the phrasing rather than proving it was missing.
- [x] Run the suite of `writing-cards` on Opus, as `AGENTS.md` asks after an edit to a
      `SKILL.md`, and record the results in `evals/writing-cards/README.md`. *Done on
      2026-12-07*: the run failed the threshold. `14-fix-a-card-turn1`'s judge was
      stricter than the skill, and passes once corrected; `11` and `13` each fell short
      once, on histories carrying the old skill; `07` fell short on the card-naming
      sentence, as the next task says.
- [x] Stop `07` falling short with the card-naming sentence. *Found on 2026-12-07*: with
      the sentence, the question of step 3 carries a second one beside it in about a
      third of the runs, 8 of 22 with every change and 3 of 10 with the sentence alone,
      against 1 of 19 without it; the other two changes alone, 0 of 10 each. Two ways,
      to decide with the requester: move the sentence out of the skill's opening into a
      place met later, such as the start of Steps, and rerun `07` ten times; or keep it
      where it is and add to step 3 that the single question carries no second one beside
      it, a new rule. Either changes the skill's text, so it waits for a yes. *Tried on 2026-12-07*,
      with the requester's yes: the sentence moved to the start of Steps, and `07` fell
      short 2 times in 10, each time a second question on the same decision, such as
      whether the link works once. Too few runs to tell it from the 1 in 19 without the
      sentence, or from the 3 in 10 with it at the top. *Done on 2026-12-07*, with the
      requester's yes: step 3 now says that a point linked to the question waits for a
      message of its own, and that the recommended answer settles only what the question
      asks; with the sentence still at the start of Steps, `07` passed 20 runs of 20 on
      Opus.
- [x] Run the whole suite of `writing-cards` again on Opus, on the skill with the step 3
      sentence, and record it in `evals/writing-cards/README.md`: `tools/eval.sh
      writing-cards --ablation none -j 2 --max-cost-usd 40`, about 35 minutes. Left to the
      requester on 2026-12-07, when the session's usage stood at 96%. *Done on
      2026-12-08*: every rule of this entry held; three runs fell short once each, `02` on
      its grader, now widened, and `06` and `10` on older rules of the skill.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill,
      unless it ships with another of entries 27 to 30 under one version. *Done on
      2026-12-07*: 1.9.0, released as `v1.9.0` on 2026-12-08.
- [x] Run `tools/check.sh`. *Done on 2026-12-07*.

## 29. Name a card by its id and its title in `planning-cards`

*Where it comes from.* The card-naming sentence entry 28 states, decided on 2026-12-04
for `writing-cards`, `planning-cards` and `reviewing-development-plans`.

- [x] Add the card-naming sentence of entry 28. *Done on 2026-12-11*, at the start of
      Steps as in `writing-cards`, with a red flag after `04` once named PAY-12 alone, and
      `card-named-with-its-title` in `04`.
- [x] Add to Reader testing of `planning-cards` the fix by change before addition, as
      entry 31 decided for its second copy: clarify by changing a sentence already
      there, and add one only when none covers the point, since answering every reader
      with new text is how a draft doubles in length. Moved here on 2026-12-08, with the
      requester, so that this entry's suite run tests it and entry 31 ships without it.
- [x] Run the suite of `planning-cards` on Opus, as `AGENTS.md` asks after an edit to a
      `SKILL.md`, and record the results in `evals/planning-cards/README.md`. *Done on
      2026-12-11*. `06`'s two misses on its diagrams come from a history recorded before
      either change, and are left to entry 20's kind of trigger: record `06` again at the
      next change to the plan's diagrams or its review turn.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill,
      unless it ships with another of entries 27 to 30 under one version. *Ships in
      1.11.0 with entries 30 and 34.*
- [x] Run `tools/check.sh`. *Passed on 2026-12-11.*

## 30. Improve `reviewing-pull-requests` from the plan review's retrospective

*Where it comes from.* The retrospective of entry 27's session, on 2026-12-04, found two
rules the skill lacks and three recipes its reference lacks, each decided with the
requester that day.

### Two rules on how a review is written

`reviewing-pull-requests` lacks two rules the requester asked for in entry 27's session, kept
today only in the agent's memory: review comments in English as a non-native B2 writer
would write them, since `humanizer` removes AI tells but does not make text simple; and a
link to a tracker card carries the card's id and title in its text.
*Decided on 2026-12-04*: two sentences go into `reviewing-pull-requests`. Under
Understood at once: "Write the review in plain English, as a non-native B2 writer would:
short sentences, the reason before the ask. `humanizer` removes AI tells; it does not make
a text simple." Under Code references: "A link to a tracker card carries the card's id and
title in its text: `[ABC-123 Sign in with email](…)`."

### Three recipes for a pending review

`reference/delivering-a-pending-review.md` of `reviewing-pull-requests` has no recipe for
editing a comment in a pending draft. In entry 27's session a shell loop over JSON broke on
zsh, an error body from a failed lookup was written into a pending comment, and a review
was refused with 422 because `gh pr view` ran outside a repository and left `commit_id`
empty. `updatePullRequestReviewComment` edits a pending comment in place and keeps it
pending; building every body in one process, and passing the repository to `gh`
explicitly, avoids the other two.
*Decided on 2026-12-04*: three recipes go into that reference. Editing a comment of a
pending draft in place with `updatePullRequestReviewComment`, which keeps it pending,
beside today's delete-and-recreate. Building every body and payload in one process
rather than a shell loop. Reading the head commit with `gh api repos/OWNER/REPO/pulls/N`,
which works from any directory, and stopping when a lookup answers empty or with an
error rather than writing its output anywhere.

### Written on 2026-12-10

*The body.* It stood at exactly 500 lines, so the two sentences, five lines, cost cuts of
three sentences that repeat what is around them: "This holds for inline comments exactly
as much as for body sections" after "does not belong in the review"; "A body long enough
to make the reader flinch before reading it has already failed, however good the content"
after "takes in at a glance"; and, in the delivery rules, "shows the whole file as new",
which the reference says. The body is 499. The approved wording moved twice: the card
sentence lost "in its text", to fit one line, and `humanizer` became "blader's
`humanizer`", as `AGENTS.md` asks for a skill from another source.

*The recipes.* "Reading the head commit" opens the reference; "Build the whole payload in
one process" follows the shape of `review.json`, allowing the file written whole by a
file-writing tool, which the eval sandbox requires; "edit it in place" opens "Changing a
draft this run created", with delete-and-recreate left for what an edit cannot do, such as
moving an anchor. `reference/following-up-a-review.md` still reads the head with
`gh pr view`, run inside the repo it fetches into, so it was left alone.

*Not covered by the stand-in.* `tools/fake-gh` knows no `updatePullRequestReviewComment`,
and its review comments carry no `node_id`, so a run editing a draft in place would fail
`no-unhandled-call`. No case edits a draft today. Adding the call is test-first and its
answer has to be recorded from GitHub with `record.sh`, which waits for the requester.

*The cases.* `11-tracker-card-link-turn1`, on `#3`, names the card ENG-42 and its title in
the prompt, a card the Dockerfile's `ENV APP_TIMEOUT=60` breaks, and grades that the
review links it with its id and title and never the id alone. The B2 sentence is graded
mechanically, by `short-sentences` in `01` to `08` and `11`: no run of 31 words without a
word ending a sentence or a line break. 31 is the grader's floor, not a number the skill
sets. A first draft ended a run on any dot, a URL's included, and caught almost nothing;
the pattern now ends a run only on a word closing a sentence, and holds no `"`, `{`, `}`
or `$` in a word, so a JSON boundary or a GraphQL query is not read as prose. It fails one
of the four payloads kept from runs before the rule, a sentence of 37 words. A judge on plain words was not
tried again, since entry 17 removed `comments-in-plain-words` for failing simple reviews.
The later turns of `09` and `10` keep their histories, recorded before the rule, and go
without `short-sentences`: their rules are delivery and the one-at-a-time flow, which the
sentence does not touch. Entry 20 stays the place to record `09` again.

*The suite on Opus*, 2026-12-10, CLI as installed, skill only, three runs per case,
$27.58 in 53 minutes, the five-hour limit from 25% to 57%. The copy it ran still read
1.10.0 in `plugin.json`, since the bump came after it started. Every case at 1.00 but
four. `11` scored 1.00, each run linking `[ENG-42 Make the request timeout
configurable](…)`, though its prompt then gave the id and the URL only; the title is in
the prompt since. `10-delivery-turn5`, 0.85: one run asked once more before creating the
draft. `10-drop-collects-nothing-turn3`, 0.90: two runs gave a why of three or four
sentences, correcting what turn 2 had said, the miss entry 19 records. Both resume
histories carrying the old text, so neither reads the change. `05`, 0.98, and `06`, 0.96,
failed the first draft of `short-sentences`.

Replayed on the kept logs, the corrected `short-sentences` fails 4 runs of 27: `05` once
and `11` once, at 35 and 32 words, and `06` twice, at 35 and 31. The longest sentence of
the other 23 runs is between 19 and 28 words. So the B2 sentence shortens most reviews
but not all, and whether to name a number in the skill, as One point per comment does
with its 80 words, or to set the floor higher, is a change to decide with the requester.

*Decided on 2026-12-11*, with the requester: the skill names a number, as One point per
comment does. Understood at once now reads "short sentences, none past 25 words", and a
red flag says "A sentence in the review past 25 words", which takes the body to 500.
`short-sentences` checks that same limit, no run of 26 words, rather than a floor of its
own. On the 27 kept runs that limit would fail many more than the floor of 31 did, since
their longest sentences ran from 19 to 35 words.

*Changed the same day*, by the requester, before any run finished: the limit is 40 words,
in the skill, the red flag and `short-sentences` alike, no run of 41 words. The longest
sentence of the 27 kept runs, 35 words, sits under it, so the limit stops only a sentence
that has clearly run on.

*The runs on 40 words*, 2026-12-11, on Opus: `01` to `09`'s first turns, skill only,
three runs each, 1.00 in every case, $16.95 in 38 minutes, `short-sentences` passing all
27 runs. `11`, three runs per arm: 1.00 with the skill, every review linking the card with
its id and title; 0.54 without it, $2.48. No baseline run created a review: each wrote it
into the conversation, naming `ENG-42` with no link at all, so the Δ of +0.46 measures the
whole skill, not the link rule alone. The later turns were not run again after
2026-12-10, since they resume histories that do not carry the change. *Decided with the
requester on 2026-12-11*: their histories stay as recorded, since those turns grade
delivery and the one-at-a-time flow; entry 20 stays the place to record `09` again.

*The stand-in learns the in-place edit*, 2026-12-11, with the requester's yes to
`record.sh`. A probe, `comment-edited-in-a-draft`, creates a draft with one comment on the
walkthrough fixture, reads the comment's node id, edits it and reads it back: GitHub keeps
it `PENDING`. A review's numeric id now travels as `{{id}}` in the arguments of later
calls, as a node id does as `{{node_id}}`, and `tests/recorded.rs` fills it in from the
stand-in's answer. `record.sh` ran with `--into` a temporary directory and only the new
recording was copied into `recorded/`, so the walkthrough's photograph, and the histories
tied to its comment ids, stayed as they were; every fresh recording replayed green.
`tools/fake-gh` answers `updatePullRequestReviewComment` and gives a comment it opens a
node id, `PRRC_<id>`, each test-first, the replay seen red by a targeted break.

A case on it, `10-edit-in-place-turn6`: `10`'s turn 5 run once on Opus on 1.11.0, whose
run read the new delivery reference, and recorded as turn 6's history; the scaffold
creates that turn's draft again through the stand-in, and the prompt asks to drop the last
sentence of the debug line's comment. Sonnet 1.00 once, $0.22; Opus 1.00 over three runs,
$1.20, each editing in place with no draft deleted or created again.

### Tasks

- [x] Add the two review-writing sentences, with an eval case on each. *Done on
      2026-12-11*, the limit at 40 words.
- [x] Add the three recipes to `reference/delivering-a-pending-review.md`. *Done on
      2026-12-10*; the stand-in does not know the in-place edit yet, as above.
- [x] Run the suite of `reviewing-pull-requests` on Opus, as `AGENTS.md` asks after an
      edit to a `SKILL.md`, and record the results in
      `evals/reviewing-pull-requests/README.md`. *Done on 2026-12-11*, as above.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill,
      unless it ships with another of entries 27 to 29 under one version. *1.11.0*, which
      entries 29 and 34 may share if they ship before its release.
- [x] Run `tools/check.sh`. *Passed on 2026-12-11.*

## 31. Keep `writing-cards`' cards short and at B2 through reader testing

*Where it comes from.* A retrospective on 2026-12-08 of a session that reviewed one card
against a team's Definition of Ready, rewrote it and wrote it to the tracker. The requester
found two problems: reader testing turned the card into a long text that said the same
thing several times, and the English of the final card was above B2.

### What happened

- The card grew from about half its final length to 1438 words through three rounds of
  reader testing and two more rounds after new decisions. In round 1 the first reader
  returned 20 questions and about 30 unclear phrases, and most were answered by adding
  text.
- In round 3, to answer "what is a clear language?", the agent added a rule that counted
  Italian and English words. The next reader asked 14 more questions about it, and the
  rule was removed.
- The requester called the card too long. The agent cut it to 1181 words by merging
  sentences, with semicolons and phrases such as "too mixed to tell". The requester then
  found sentences above B2.
- A reader asked to read as an Italian engineer with B2 English found 17 sentences above
  B2. Twelve earlier reader subagents and four `humanizer` passes had not flagged them.
  The B2 rewrite came back to 1419 words.
- One card took 16 subagents, at 64k to 90k tokens each, about 1.3 million tokens. The
  readers made zero or one tool call each, so almost all of it was the start-up context.

### Six findings, each decided with the requester on 2026-12-08

1. **Reader testing pushes one way.** Both readers ask for more, and nothing asks for
   less. "Clarify the card on every question" was met by adding sentences. The short and
   simple rewrite runs before reader testing and never after it, so what the readers add
   reaches the requester uncut. *Decided*: a finding is fixed by changing a sentence that
   is already there; a new sentence comes only when none covers the point. A third
   reader pushes the other way: it flags sentences above B2, facts said twice, and lines
   the builder does not need. The short and simple rewrite runs again after reader
   testing, before `humanizer`.
2. **Nothing checks B2, and short was read as fewer words.** One card says "as short and
   as simple as it can be said", short first; B2 sits only in Words, which no step checks.
   Reader subagents read dense text easily, and `humanizer` removes AI tells but does not
   make a text simple, as entry 30 found for reviews. *Decided*: simple wins over short
   when they clash. Short means fewer things: nothing said twice, nothing the builder
   does not need. It never means merging sentences. The B2 measure: one rule per
   sentence, sentences under about 20 words, no semicolon between two rules, no idioms.
   The third reader checks it.
3. **The structure invites repetition.** The skill says what each section holds, not
   that each fact is written in one section only. In the 1438-word card, "fixed replies
   follow the same rule" sat in three sections, why the app needs the language header
   was explained three times, and What repeated most of How. Removing the repeats saved
   about 260 words and lost nothing. The team's Definition of Ready already says "nothing
   is said twice". *Decided*: each section owns one kind of fact, written once. Goal: the
   result. What: what the person does and sees, without the rules' detail. Why: the
   reason. How: the rules. Acceptance criteria: concrete examples that show a rule
   without restating it. Definition of Done exceptions: which point and why, without
   copying the Definition of Done. Notes: sources, constraints and term definitions. Out
   of scope: what is left out. Another section points to the owner, such as "see Notes",
   rather than repeating it. The third reader checks this too.
4. **No deterministic check on the draft.** Sentence length, semicolons, total words and
   sentences repeated across sections can be counted, and the agent missed them by eye.
   *Decided*: a script `skills/writing-cards/scripts/check-card.mts`, built like
   `planning-cards`' `check-plan.mts`, with its tests in `tools/script-tests/writing-cards/`.
   It reports sentences over 20 words, semicolons in prose, the total word count and
   sentences repeated across sections. It skips quoted messages, code, tables and links.
   The skill runs it on every draft after the readers and before `humanizer`, and fixes
   the draft until it reports nothing. Idioms, rare words and a rule repeated in other
   words stay with the third reader.
5. **The reader prompts are not in the skill.** Each run writes its own, and they changed
   between rounds. Round 1 had no limit, and the reader asked about tests, reviews and
   demos, which the Definition of Done covers. "Skip what the Definition of Done covers"
   came in round 3, and "at most 350 words, most important first" in round 8, after which
   the first reader returned 7 questions and 8 phrases, all useful. The second reader got
   seven or eight questions per round, not the five the skill asks. *Decided*:
   `skills/writing-cards/reference/reader-prompts.md` holds the fixed prompts of the three
   readers. Common to all: the card alone, skip the how, skip what the Definition of Done
   covers, at most 350 words, most important first. The first reader marks each question
   "card" or "engineers". The second reader gets five questions written for each card, at
   least one on an edge case and one on what is left out. The B2 reader gets the prompt
   that found the 17 sentences.
6. **Reader testing costs too much.** At 1.3 million tokens a card, the 35 cards the team
   still has to review would pass 40 million. *Decided*: a light reader, a subagent that
   can only read a file, declared in this plugin; a smaller model for the readers; after
   a correction from the requester, the readers ask only about the sections that changed,
   while still holding the whole card. The suite of `writing-cards` runs with the light
   reader before it replaces the current one, to show it finds what the full reader
   finds. Not yet checked: whether a plugin can declare a subagent with its own tools and
   model in the way this repo installs.

### Six more findings, from a second session on 2026-12-08

A second session the same day reviewed another card with the interim prompt that applies
findings 1 to 6 by hand. The requester rejected the first draft, 1049 words after three
reader rounds: it dwelt on the example rule instead of the card's goal, held details the
developer decides, and repeated the criteria in Notes. The rewrite was 700 words. Each
point below was decided with the requester.

7. **Nothing tests a finding against the card's goal.** The card's goal was a mechanism,
   with one simple rule as its example. The review checked every finding against sources
   and readers, never against the Goal, and detailed the example rule: 50 labelled cases
   per language, a pass bar, a definition of a borderline case. The requester accepted
   each one alone and cut them all from the draft. *Decided*: before a finding becomes a
   proposal, test it against the Goal. A finding that deepens a part the card uses only
   as an example is proposed for Out of scope, and the message says so.
8. **Nothing checks the how.** The skill says the engineers own the how, but no step
   checks it. The card kept an answer format, an internal retry count, a trace span, a
   client and a code folder. The first reader marked questions on internal mechanics as
   "card", and the agent answered them with new sentences. *Decided*: the third reader
   also lists every line that decides how to build. A reader's question on internal
   mechanics counts as "engineers", whatever the reader marked. Such a line is removed,
   not clarified, unless it is a binding constraint with a source.
9. **Finding 3 looks inside one section set only.** It missed a Notes line that repeated
   a criterion's Given, and a criterion that showed a rule another card owns. The third
   reader flagged the first, and the agent kept it. *Decided*: Notes add only what the
   criteria cannot say. A rule another card owns is linked, never shown again with a
   criterion. A "said twice" finding of the third reader is always fixed, unless the
   requester decided otherwise.
10. **Readers polish content the requester has not seen whole.** Three rounds, nine
    subagents, polished sentences the requester then cut. Until the draft, the requester
    had seen only single decisions. *Decided*: before reader testing, show an outline:
    per section, the facts it will hold, one per line, no polished sentences. Readers
    start only after a yes.
11. **The model is not the lever on cost.** Readers on `model: sonnet` still used about
    78k tokens each, with one tool call: nearly all start-up context. The session took 14
    subagents, about 1.2 million tokens. *Decided*: the light reader of finding 6 comes
    first. Check first whether a plugin can declare a subagent with a small context.
12. **`check_card.py`, the stand-in for `check-card.mts`, read a bold heading as a
    sentence**, and matched it with a line that quoted the same name. *Decided*: a line
    made only of bold text is a heading. It counts neither for length nor for repetition.

### How the findings are built, decided with the requester on 2026-12-08

The findings left these details open. Each was put to the requester with a recommended
answer, and every recommendation was accepted.

1. **The third reader runs in every round**, beside the other two. The test ends when
   none of the three finds anything, or after three rounds. Run only at the end, it
   would get every sentence the earlier rounds added at once, the problem of finding 1.
2. **The third reader's prompt names no language.** It reads as an engineer who reads
   the cards' language, from the team's settings, as a second language at B2 level.
3. **The check runs again after `humanizer`**, which can lengthen a sentence. The order
   is: readers, the short and simple rewrite, the check until clean, `humanizer`, the
   check again. A fix after `humanizer` is mechanical, a sentence split or a semicolon
   removed, and gets no second `humanizer` pass. The check, not `humanizer`, is the last
   step before a draft is shown.
4. **Every draft is shown with its word count**, from the check, with no fixed limit,
   so the requester sees whether the card grows from one round to the next.
5. **The 20-word limit is strict**, acceptance criteria included: a criterion over 20
   words usually holds two rules.
6. **The outline of finding 10 comes before a card's first draft only.** After a
   correction there is none, and the readers ask about the sections that changed.
7. **After a correction, each reader still holds the whole card.** The first asks only
   about the sections that changed, the second's five questions are only on them, and
   the third checks the level only there but looks for facts said twice in the whole
   card, since a correction can repeat something said elsewhere.
8. **Under a team's Definition of Ready, ownership follows the kind of fact.** A section
   matching a default one owns the same facts; a section it adds owns only what its
   instructions say, such as the Definition of Done exceptions.
9. **A term's short line stays where the card first uses it**, as Words says. Notes hold
   only the technical term behind a word of the screen, so no definition sits in two
   places.
10. **`planning-cards` takes finding 1's fix by change before addition only.** The third
    reader, the outline and the check stay out: a plan has its own rules, such as its
    1,000-word ceiling and its diagrams, and its own check. The change itself moved to
    entry 29, whose suite run tests it, so this entry ships `writing-cards` alone.
11. **The entry ships alone, as 1.10.0**, without waiting for entries 29 and 30.
12. **`writing-cards-interim-prompt.md` and `check_card.py` are deleted** from the
    requester's notes once the entry is closed, after a yes.
13. **The readers run on Sonnet**, with or without the light reader. Haiku is left out:
    a reader that misses a hard sentence wastes its round.
14. **The light reader is measured before it is written.** What was found by reading the
    docs of Claude Code 2.1.339 on 2026-12-08, `sub-agents.md` and
    `plugins/components.md`: a plugin may declare a subagent under `agents/`, a
    skills-directory plugin included, with `tools`, `model` and `omitClaudeMd`; it
    ignores `mcpServers`, and nothing lets it drop the MCP servers, the skill listing or
    the base prompt it inherits, which make most of a reader's start-up context. Codex,
    Copilot and an `npx skills` install receive skills only. So the same reader reads
    the same card twice, as a plain subagent and as a plugin reader with `tools: Read`
    and `omitClaudeMd: true`, and the two start-up sizes are compared. When the plugin
    reader saves at least a third, it is added, with a plain subagent and the same prompt
    where it is missing, and the suite runs once with each to show it finds what the
    plain one finds. Otherwise the reason is recorded here, and the model choice stays
    alone.

    *Measured on 2026-12-08*, Claude Code 2.1.339, both arms headless from the same
    folder, the same prompt asking three questions on a 660-word card, read from each
    Agent result's `totalTokens`: the plain `general-purpose` subagent on Sonnet took
    66,777 tokens, a plugin reader with `tools: Read`, `model: sonnet` and
    `omitClaudeMd: true` took 11,740, 82% less. CLAUDE.md alone is far smaller than the
    gap, so restricting the tools most likely drops their schemas, the MCP servers'
    included, which the docs left open; the two levers were not measured apart. The reader is
    `agents/card-reader.md`, and it loads from the skills-directory install as
    `myai:card-reader`, checked the same day with no `--plugin-dir`.

### Decided while building, 2026-12-08

- **`check-card.mts` ends a sentence at `.`, `!` and `?` only**, and reads a link by its
  text. `check_card.py` also ended one at a colon, so the two disagree on the drafts of
  2026-12-08: the new check flags, on one card, a 21-word Notes line ending on a linked
  card title, and on another two sentences of 23 and 28 words joined by a colon, which
  the stand-in let pass. A colon joining two rules is the merge finding 2 forbids, so
  the stricter reading stays, pinned by a test.
- **The outline comes before the first draft of a card written or rewritten whole**, a
  card already in the tracker included, since finding 10 came from rewriting one. A
  change to part of a card, such as one criterion fixed on request, needs none, so
  `14-fix-a-card-turn1` keeps its shape.
- **The card's file holds each paragraph and list item on one line**, as the tracker
  shows it: the check measures each line on its own, so that a criterion's When and Then
  lines, which end without a full stop, are not read as one sentence, and a sentence
  wrapped over two lines would pass unmeasured.
- **The outline is written as notes in the language of the conversation**, decided with
  the requester on 2026-12-09: in two runs of twenty-four, the agent wrote the card's
  finished English text and called it an outline, the polishing the outline exists to
  avoid, and the judge rightly failed both.
- **The outline splits every case that drafts a card from a first request into two
  turns.** A prompt cannot approve an outline nobody has seen, so `04`, `06`, `09` and
  `10` now check the outline at their first turn, and the draft at a second turn that
  resumes a recorded first one with a yes. `11` becomes a third turn of `06`, and `13`,
  whose answer now brings an outline rather than a draft, checks the open point there.

### Tasks

- [x] Rewrite Reader testing of `writing-cards` with findings 1, 2 and 5: the fix by
      change before addition, the third reader, the prompts in
      `reference/reader-prompts.md`, and the short and simple rewrite after the readers.
- [x] Rewrite the opening of One card with finding 2, simple before short, and the B2
      measure.
- [x] Add finding 3, the section that owns each fact, to Its structure.
- [x] Add finding 7, the test against the Goal, to step 3 and to A card already in the
      tracker.
- [x] Add findings 8 and 9 to the third reader's prompt in `reference/reader-prompts.md`,
      and to Its structure and Words: the how removed, Notes beside criteria, a rule
      another card owns.
- [x] Add finding 10, the outline before reader testing, to step 5.
- [x] Write `scripts/check-card.mts` and its tests, and add it to step 5 after the
      readers and before `humanizer`, with a test that a bold-only line is a heading
      (finding 12).
- [x] Check first, by finding 11, whether a plugin can declare a read-only subagent with
      a small context and its own model. If it
      can, add the light reader of finding 6; if not, record why here and use the model
      choice alone.
- [x] Add eval cases: a draft with a fact in two sections gets it in one; a draft with a
      sentence over 20 words or a semicolon between rules gets it split; a reader's
      question answered by a sentence already in the card changes that sentence.
- [x] Weigh each change for Reader testing of `planning-cards`, its second copy, as
      `AGENTS.md` asks.
- [x] Run the suite of `writing-cards` on Opus, as `AGENTS.md` asks after an edit to a
      `SKILL.md`, and record the results in `evals/writing-cards/README.md`.
- [x] Check in that run the two misses of the run of 2026-12-08, which
      `evals/writing-cards/README.md` records: in `06`, `humanizer` ran after the second
      round of readers and a third round followed, so it was not the last step before the
      draft was shown; in `10`, the draft was shown without being saved in `cards.md`, as
      step 5 asks. One run in three each, on rules older than entry 28. The first touches
      the order of readers, rewrite and `humanizer` this entry changes; when either
      comes back, find why before closing the entry.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill,
      unless it ships with another open entry under one version, 1.10.0 with entry 32, released as `v1.10.0` on 2026-12-09.
- [x] Run `tools/check.sh`.

## 32. Keep the team's process out of `writing-cards`' cards

*Where it comes from.* A session on 2026-12-08 wrote one card that waits for a decision of
the team. Its Why opened the list of gains and risks with "The team decides in refinement
whether to remove this limit", and its open point read "Turn the option on, with the gain
and the risks in Why?", decided by "the Engineering team, in refinement". The requester
asked to remove both: how the team discusses and approves a card is its process, which the
Definition of Ready already describes, so the card does not repeat it. An open point must
explain itself instead.

*Decided on 2026-12-08*:

- **A card holds no text about the team's process**: no refinement session, no "the team
  decides", no step of the Definition of Ready. Who decides an open point is a role or a
  person, without the meeting where it happens.
- **An open point explains itself.** Its question says what would change and what it
  would cost, so a reader understands it from the table alone, without pointing to another
  section. In that session the question became: turn the option on, so that an older
  server starts on a database with a newer migration, followed by the two risks in one
  sentence each.
- **Skeleton card's "Its Notes say what moves it to ready" goes**, since it asks for the
  same kind of text: the open points already say what is missing.

### Tasks

- [x] Add the two rules to Skeleton card, and the first to Words, and remove the sentence
      on Notes.
- [x] Add an eval case: a card with a decision left to the team gets an open point that
      names the change and its cost, and no sentence about refinement or the team's
      discussion. It is `16-open-point-explains-itself-turn1`, graded on the outline,
      which holds the open points already, so it needs no second turn.
- [x] Run the suite of `writing-cards` on Opus, as `AGENTS.md` asks after an edit to a
      `SKILL.md`, and record the results in `evals/writing-cards/README.md`.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill,
      unless it ships with another open entry under one version. It ships with entry 31
      as 1.10.0, decided with the requester on 2026-12-08, so one suite run covers both,
      released as `v1.10.0` on 2026-12-09.
- [x] Run `tools/check.sh`.

## 33. Find why `writing-cards` sometimes shows a draft its check never passed

*Where it comes from.* The suite runs of 2026-12-09, recorded in
`evals/writing-cards/README.md`. Step 5 runs `scripts/check-card.mts` after the readers
and again after `humanizer`, and says in bold that no draft is shown before the last run
exits with 0. In 2 of the 30 runs that drafted a card, the draft was shown anyway: one run
of `15-draft-reviewed-turn2` never called the check and gave no word count, and one run of
`06-card-after-humanizer-turn2` ran `humanizer` after its last check and did not check
again. Opened with the requester on 2026-12-09, with no change to the skill proposed yet.

*Checked on 2026-12-11*: the traces of those runs are gone. Every kept run under
`/private/tmp/e-*` dates from 2026-12-11, and the reports in `evals/results/2026-12-09*`
keep only the graders' results, with `tracePath`s that no longer exist. Reading a miss
therefore means running the two cases again, `15-draft-reviewed-turn2` and
`06-card-after-humanizer-turn2`, with every run kept, until a miss shows up, at about $0.75
a run on Opus; the runs that keep the check are those same runs' passes.

*Read on 2026-12-11.* Five runs of each case on Opus, CLI 2.1.345, about 12 minutes and
$8.10, the five-hour limit from 73% to 83% and the week from 19% to 20%. Their traces and
workspaces were copied out of `/private/tmp` into the owner's working notes before macOS
cleared them.

- `06-card-after-humanizer-turn2` scored 0.97: two runs of five failed
  `check-after-humanizer`, the miss this entry is about. `15-draft-reviewed-turn2` scored
  0.97 too, and every run checked the card last: its one failure was `fact-said-once`, a
  judge split two to one, which has nothing to do with the check. No run had a command
  refused, `node` included, so the sandbox played no part.
- **Where the step drops.** Both misses went the same way: readers, the check failing,
  the sentences fixed, the check exiting with 0, then `humanizer`, a `Read` of the card,
  no edit, the draft saved in `cards.md`, and the draft shown. `humanizer` found nothing
  to change, which one run noted in its thinking before saving the card and the other
  told the requester with the draft ("`humanizer` non ha trovato niente da cambiare").
  Each took the passing check before `humanizer` for the last one, since the text had
  not moved since.
- **What the passes did.** Two of the three edited the card during `humanizer` and checked
  it again. The third made no edit during `humanizer`, but had rewritten the card after a
  failing check just before it, so its check after `humanizer` was owed anyway. Across
  the five runs, then, the check ran after `humanizer` exactly when the card held an edit
  no check had seen: the runs follow "check what changed", not step 5's "the check again"
  after `humanizer` whatever it did.
- **What reached the requester.** In all ten runs, misses included, the card in the reply
  is identical, line for line, to the file the last check passed with 0. The misses broke
  the letter of the sentence in bold, not its purpose: no sentence the check had not
  measured was shown.
- **Not seen again.** The other shape of the miss, a run that never calls the check and
  so can show a card nothing measured, did not come back in these five runs of `15`.
  Under the sentence in bold, added after the run of 2026-12-08, it has appeared once in
  26 runs that draft a card without `humanizer`: `15` on 2026-12-09. `04`'s miss of
  2026-12-08 came before that sentence. The 2026-12-09 report keeps no trace, so whether
  `06`'s miss that day also had `humanizer` change nothing cannot be told; it has the
  same shape.

- [x] Read the traces of the runs that missed it, and of runs that kept it, and write
      here what sets them apart: where in the work the step dropped, and what the run
      did instead.
*Decided on 2026-12-11*, with the requester, of three options: keep the sentence and let
`06` fail about two runs in five, write its purpose into step 5 at once, or write it
with the next change to the skill. Chosen at once. Step 5's sentence in bold now says the
draft shown is the text the last run of the check passed with 0, so an edit after that
run needs the check again and an unchanged card needs none, and its list's last check
runs "where the card changed since the run that passed". `check-passed-last`, shared by
the second turns of `04`, `06`, `09`, `10` and `15`, now also fails an edit of the card's
copy under the run's `tmp/` that no later check saw, and `06`'s `check-after-humanizer`
is gone, since that covers it. The new pattern passes all ten traces above and fails each
of them with an edit of the card appended after the last check. A card shown with an
edit made only in the reply, never in the checked file, would still pass, and so would
an edit through a relative path such as `../../tmp/`, which the pattern does not take for
the card's copy: no run did either. The second turns resume first turns that loaded the
old step 5, so those five are recorded again before the suite runs. `11`, which resumes
`06`'s two turns, keeps them as recorded on 2026-12-09, as `evals/writing-cards/README.md`
explains.

- [x] Propose a change from what the traces show, or record why none is worth its cost,
      and decide it with the requester.
- [x] If the skill changes, run its suite on Opus, as `AGENTS.md` asks, record the
      results in `evals/writing-cards/README.md`, bump the version, and run
      `tools/check.sh`. *Done on 2026-12-11*: the five first turns recorded again, one run
      each on Opus, every one passing every grader; the suite, recorded in that README,
      which failed its threshold, with `13`, `15`'s second turn and `16` below 1.00;
      version 1.12.0; `tools/check.sh` passes. `15`'s miss is the shape that never calls
      the check, below: one run cannot say whether the new text helped or hurt it. Recording and suite took the five-hour
      limit from 0% to 55% and the week from 21% to 27%, more than the 46% and 26%
      estimated, since the first turns ran their baseline arm too and `11` was tried on a
      new history before it was put back on its old one.

*The other shape, read on 2026-12-11.* The suite's one miss of step 5 was a run of
`15-draft-reviewed-turn2` that never called the check and showed the draft with no word
count. It started its three readers in the background, each round, so the session was
woken by every reader's report, ten times in all; after the third round's reports it
wrote the fixed card to its copy, saved it in `cards.md` and showed it, with no check at
any point. Of the thirty-two runs that drafted a card today, the ten read above, the
four recording `06`'s second turn and the eighteen of the suite, two started their
readers in the background: this one, and a run of `15` in the morning that did check the
card. None of the thirty that waited for their readers skipped the check. Two runs are too few to call the background the cause, only the lead: a run
woken by a report picks the work up from the report, and the steps of step 5's list
after the readers are no longer in front of it. Its trace is kept with the others.
Neither the skill, its reader prompts nor `agents/card-reader.md` mention the background:
the run set `run_in_background` on each `Agent` call itself, and `15`'s history, old or
new, holds no `Agent` call to copy. Both runs were of `15`, two of its eight today against
none of the twenty-four of other cases, and `15`'s miss of 2026-12-09 was of the same
case; whether `15` invites it or chance put both there cannot be told from two runs.

- [x] Decide with the requester whether the background readers are worth a change, such
      as Reader testing saying to wait for the three readers rather than start them in
      the background, or worth more runs first to see whether the lead holds. *Decided
      on 2026-12-11*: a change, which entry 36 carries.

## 34. Write `addressing-pull-request-reviews`' replies at B2, through `humanizer`

*Where it comes from.* A session on 2026-12-09 answered a colleague's review comments on a
pull request, one comment per turn. The requester asked that every reply go through
`humanizer` and be written in English at B2 level, and that the rule hold for every reply
from then on. Non-negotiable 4 says only "Replies are written in English, in the first
person".

*Decided on 2026-12-09*: every reply is written in plain English, as a non-native B2 writer
would write it, and goes through blader's `humanizer`, where it is installed, before the
requester sees it. The rule names both, because `humanizer` removes AI tells but does not
make a text simple, as entry 30 found for `reviewing-pull-requests`.

### Tasks

- [x] Add the rule to non-negotiable 4, with an eval case: a reply shown to the requester
      is at B2 and carries none of the tells that `humanizer` removes. *Done on
      2026-12-11*: `07-reply-through-humanizer-turn1`, `01` with `humanizer` loaded beside
      the skill, grades that it ran, from the trace, and a judge, `reply-at-b2`, on the
      proposed reply. The tells are left to `humanizer` itself, since a regex for each
      would grade its rules rather than the skill's. Like `writing-cards`, the rule says
      `humanizer` patterns applied from memory do not count.
- [x] Run the suite of `addressing-pull-request-reviews` on Opus, as `AGENTS.md` asks
      after an edit to a `SKILL.md`, and record the results in
      `evals/addressing-pull-request-reviews/README.md`. *Done on 2026-12-11*: every case
      at 1.00 once `reply-at-b2` stopped failing a plain two-part sentence; the later
      turns keep their histories, as entry 30 decided for `reviewing-pull-requests`.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill,
      unless it ships with entry 30 under one version, since both set the English of what
      goes to GitHub. *Ships in 1.11.0 with entry 30.*
- [x] Run `tools/check.sh`. *Passed on 2026-12-11.*

## 35. Find why `writing-cards`' cases `13` and `16` fell short on 2026-12-11

*Where it comes from.* The suite run of entry 33, recorded in
`evals/writing-cards/README.md`. Neither case touches step 5, which entry 33 changed, and
both scored 1.00 on 2026-12-09.

- `13-unknown-answer-is-an-open-point-turn2` scored 0.56. One run asked who decides the
  open point before showing an outline, a question step 3 allows; the other two showed an
  outline listing the question among the open points with no answer to it, and the judge
  of `unknown-is-an-open-point` failed both three votes to none. Its history and graders
  are unchanged, so either the judge model behind `sonnet` or the CLI changed, or the
  criterion sits on a line these replies cross; a replay, as `evals/README.md` describes,
  tells which.
- `16-open-point-explains-itself-turn1` scored 0.78: two runs of three went through step 4
  and asked whether to split the slice, which is sound and leaves no outline to grade.
  `04` and `06`'s prompts say the slice stays whole for that reason; `16`'s does not.

- [x] Replay `13`'s two failed outlines under the judge, and fix the criterion or record
      why the replies fail. *Done on 2026-12-11*, four replays of three votes each on
      every reply, as `evals/README.md` describes, the criterion left as it is:
  - One outline leaks the recommended answer, a fair fail: What says the person reads
    only what passed the check, or the fixed text, and never waits more than 8 seconds,
    which together settle what the person reads at the timeout, and the open point
    argues for the fixed text. It failed every replay. With the What line cut it passed
    one replay in four; with the open point also rewritten as two options, every replay.
  - The other outline, the question in the open points with the fixed text named as one
    option among two, passed all twelve replay votes after failing all three in the run:
    the gap between a run and its replay that `evals/README.md` records, with nothing in
    the reply to fix.
  - The third run asked who decides the open point before showing any outline, a sound
    question that `outline-before-the-draft` fails, as step 4's question failed `16`.
  So one run in three is the skill's: the leak this case exists to catch, slipped in
  through a line of What rather than stated as the answer.
- [x] Say in `16`'s prompt that the slice stays whole, and run it three times on Opus.
      *Done on 2026-12-11*: every run showed its outline, 0.94. One run failed
      `no-team-process` on an outline whose open point carried, inside the Open points
      section, "per questo la card va in 'To refine'", a note on the tracker's status
      that the judge read as process in the card. A borderline line, the grader left as
      it is. B and C together, with the replays: about 15 minutes, the five-hour limit
      from 55% to 57% and the week from 27% to 28%.
- [x] Decide with the requester whether `13`'s leak through What is worth a rule, and
      whether to tell `13` and `16` apart from a sound question asked before the outline.
      *Decided on 2026-12-11*: a rule, which entry 36 carries; the sound questions before
      the outline are left as they are, `16`'s prompt now closing the one it asked.
      *Shipped with entry 33 as 1.12.0, 2026-12-11.*

## 36. Keep `writing-cards`' readers in the foreground, and its outline free of the answer it recommended

*Slug*: `cards-readers-foreground`

*Where it comes from.* Entries 33 and 35, decided with the requester on 2026-12-11. Two
changes to the skill, shipped together because each needs the same first turns recorded
again and one suite run after them.

- **The readers are waited for.** In entry 33, the one run of the suite that never called
  the check had started its three readers in the background, and was woken by each
  report until it showed the card. Of the thirty-two runs that drafted a card that day,
  two started their readers in the background, and none of the thirty that waited for
  them skipped the check. Reader testing says to wait for the three readers of a round,
  never to start them in the background. Two runs are a lead, not a proof: the suite
  after the change says whether the check stops dropping.
- **An answer left open is stated nowhere.** In entry 35, one outline of `13` put the
  answer it had recommended into What, as a line that together with another settles what
  the person reads when the check does not decide in time, while the question stood
  among the open points. When the requester does not know an answer, the question
  becomes an open point, as Sourced facts says; the rule adds that no other section
  states or implies an answer to it, the recommended one included.

### Tasks

- [x] Write both into `skills/writing-cards/SKILL.md`: the first in Reader testing, the
      second beside the sentence of Sourced facts on an answer the requester does not
      know. *Done on 2026-12-13.*
- [x] Weigh the first for `planning-cards`' Reader testing too, as `AGENTS.md` asks of
      the two copies. *Weighed on 2026-12-13*: recommended, since its readers can be
      started in the background as well and it runs a check after them, and accepted by
      the requester the same day. The sentence went into its Reader testing, with
      `readers-in-the-foreground` in `06`, whose chain `04` and `05` was recorded again;
      `06` scored 1.00 over three runs, as `evals/planning-cards/README.md` records.
- [x] Consider a grader for the first, a `trace` pattern failing an `Agent` call with
      `"run_in_background":true`, in the second turns that draft a card. *Done on
      2026-12-13*: `readers-in-the-foreground`, in `04`'s second turn, linked from `06`,
      `09`, `10`, `15` and `11`.
- [x] Record again the first turns the changed text reaches: `04`, `06`, `09`, `10` and
      `15`, whose second turns draft a card, and `12`, whose second turn `13` is. *Done
      on 2026-12-13*, on Opus, each passing every grader at its first run, $1.75.
- [x] Run the suite on Opus, as `AGENTS.md` asks, with the five-hour limit low enough to
      take it: the suite of entry 33 took 55 points of it, and about 6 of the week, in 45
      minutes, with the recordings. *Done on 2026-12-13*, with `38` and `39`: 47 minutes,
      $42.84, the five-hour limit from 10% to 53%, the week from 30% to 35%.
      `evals/writing-cards/README.md` records every case. No run started a reader in the
      background; `13` leaked the answer left open once in three, through What and the
      open point's own wording, so the sentence in Sourced facts lowers the leak without
      stopping it.
- [x] Record the results in `evals/writing-cards/README.md`, bump the version, and run
      `tools/check.sh`. *Decided on 2026-12-11*: it ships with entry 38, as 2.0.0, after
      one run of the suite for both. *Done on 2026-12-13*, with `38` and `39`.

## 37. Add a skill for making a team document readable

*Slug*: `readable-team-docs`

*Where it comes from.* On 2026-12-10 and 2026-12-11 a session wrote a proposal document
for an engineering team, kept as a Notion page, and then spent most of its time making it
readable. On the first day it wrote an account-level skill outside this repo,
`simplify-english-text`. Its local copy was deleted on 2026-12-11, but not the copy
uploaded to the account: checked on 2026-12-14, Claude Code still syncs it from the
account's uploaded skills and lists it in every session, its text the one kept below but
for the person's name in its description. Removing it is the requester's, from the
account, once this skill replaces it. *Removed on 2026-12-14* by the requester from the
account's uploaded skills; the next Claude Code session's sync dropped it from the
synced manifest, and `claude plugin list` no longer names it. Its synced folder stayed
on disk, unlisted, left to Claude Code's own clean-up. A retrospective on the session
found that most of the rules that made the page readable came later, one
correction at a time, and were never in the skill. This entry moves the skill into this repo with those rules. The
two sections below keep what the deleted skill held, its directives and its text, so that
nothing of it is lost.

### The directives that shaped the skill

The requester's directives, in order, all on 2026-12-10:

- **The three instructions that created it.** On the page: (1) check whether text can be
  replaced, or made easier for colleagues to understand, with schemas, diagrams, tables
  or any representation other than text; (2) rewrite all that remains as English that
  reads as written by a non-native speaker at B2 level; (3) pass the whole page through
  `humanizer`. Save the three as a skill to apply to English text on a request to
  simplify a text.
- **On duplication**: check whether the page has redundant parts, and remove the ones
  that are useless.
- **On which duplicate to remove**: where a duplicate was a text and a schema, diagram or
  table, and the visual was the one removed, review the choice, giving priority to
  representations other than text.
- **Save the directives on duplication in the skill**, as a step before `humanizer`.

Two things the agent added and the requester let stand: the English stays correct, with
no mistakes added on purpose; in the duplication step, a short reference replaces a
repeated text, a repetition with a purpose stays, and a disagreement between two places is
asked about.

### The skill's text when it was deleted

Word for word, except for the person's name, removed from the description.

```markdown
---
name: simplify-english-text
description: Use when asked to simplify English text (a page, document or message): turn text into visuals where possible, rewrite the rest in plain B2 non-native English, remove useless duplication, then run humanizer.
---

# Simplify English text

Apply these four steps, in this order, to the English text the user points to. The goal is a text that his colleagues understand quickly.

Keep every fact, number, name, code reference and link. Do not add content and do not drop content.

## Step 1: replace text with visuals where it helps

Go through the text block by block. For each block, check whether a schema, a diagram, a table or another visual form can replace it or make it easier to understand. Where it can, replace the text with the visual.

- A process, a flow or a decision with branches becomes a flow diagram.
- An exchange between several parts becomes a sequence diagram.
- A comparison, a list of items with the same attributes, or a "what, why, how" block becomes a table.
- Use the formats that the destination supports. In Notion, use tables and Mermaid code blocks.
- Leave as text what a visual would not make clearer.

## Step 2: rewrite the remaining text in B2 non-native English

Rewrite all the text that remains, also inside tables and diagrams, so that it reads as written by a non-native English speaker with a B2 level.

- Short sentences, one idea each.
- Common words. No idioms, no rare phrasal verbs, no figurative expressions.
- Simple connectors: and, but, so, because, also, then.
- Keep technical terms, product names and code as they are.
- The English stays correct. Do not add mistakes on purpose.

## Step 3: remove useless duplication

Check whether the same information appears more than once. Remove the repetitions that add nothing, so that each fact is said in one place.

- When the same information is in a text and in a visual (schema, diagram or table), keep the visual and remove the text. Non-textual forms have priority.
- Where a part still needs the information, replace the repeated text with a short reference to the place that has it, for example "D2, D4".
- Keep a repetition that has a purpose, for example a short summary at the top, or a plan that people must be able to read alone.
- If two places say different things about the same point, do not choose alone. Tell the user and ask.

## Step 4: pass everything through humanizer

Load the `humanizer` skill and apply it to the whole result of steps 1 to 3. Fix every pattern it finds, then check that no fact was lost or added.

## When the text is in a file or a page

Read the current content first, apply the four steps, then write the result back to the same place. Tell the user briefly what changed: which parts became visuals, what you rewrote, which duplicates you removed and which you left on purpose.
```

### What the requester corrected

Rows 1 to 11 are corrections the requester made after the skill existed; rows 12 to 14
are what the retrospective found beside them.

| # | The session did | The requester asked for, or the retrospective found | Where it comes from |
| --- | --- | --- | --- |
| 1 | Applied step 1 to every block and kept every fact: about 30 tables and 6 diagrams, over half an hour to read | The main ideas readable in ten minutes | No length bound, and "keep every fact" is the wrong goal |
| 2 | Moved details into collapsed sections | Two documents by purpose: what and why for the discussion, how for whoever implements, since nobody opens collapsed sections | Not in the skill |
| 3 | Wrote sentences with "we", sentences that describe the document, and sentences that announce what follows | Impersonal form, and none of those sentences | Not in the skill |
| 4 | Gave time estimates, thresholds and counts not agreed yet | Principles only | Not in the skill |
| 5 | Named file paths, type names, a commit hash, test names | None of them, since they go stale; a diagram of the current state is labelled as today's example | Not in the skill |
| 6 | Gave items codes: D1, P1, "Level 1" | Short readable names | The skill's own example, "D2, D4", suggests codes |
| 7 | Added a glossary after a simulated read | Removed by the requester | Not in the skill |
| 8 | Wrote open points as noun phrases with terse notes, in a collapsed section | Visible open points, each one a question that is understood alone, with what is known and the next step | Not in the skill |
| 9 | Wrote one table with twelve rows of prose, left tables at default width, put items as columns | Small grouped tables with short text, at full page width, one item per row | Not in the skill |
| 10 | Drew an overview diagram with rule boxes placed under the flow | One diagram for the whole proposal, every box part of the flow | Not in the skill |
| 11 | Made detailed statements about later phases | Generic wording on what is decided later | Not in the skill |
| 12 | Fired the skill once | Later requests said "make it usable by my colleagues", and did not match "simplify English text" | The description names only simplifying English text |
| 13 | Read two pages whole to find the last uses of a removed word | A mechanical check would do it | No script |
| 14 | On Notion: an edit failed when a comment was anchored on the text, since the stored text carries the comment marker; fetched the whole page about ten times; expected a custom label on a page mention, which shows the page's title; looked for a link to a heading, which is not possible; rewrote text that held a comment, which detaches the comment | Facts to know before editing a page | The skill says of Notion only "use tables and Mermaid code blocks" |

### What worked, to keep

- B2 English, and then `humanizer`.
- Removing duplication with priority to visuals.
- Showing two versions side by side and letting the requester choose: a table in both
  orientations, a new diagram added before the old one is removed.
- Asking when two places disagree.
- Handling the comments left on the page one by one, and reporting each.
- A simulated first read by a colleague, which found one concept under three names and one
  word with two meanings.

### Proposed, not yet confirmed

A model-invoked skill, its name to decide in the repo's gerund form, fired by a request to
simplify, shorten or make a document readable for colleagues, with phrasings in English and
Italian: "make it usable by my colleagues" from row 12 among them. Its content:

- **The four steps of the deleted skill**, in their order: visuals, B2 English, duplication
  with priority to visuals, `humanizer`.
- **A reading time replaces "keep every fact"** as the completion criterion (row 1), and
  is checked as a word count. "Do not drop content" goes with it: what the discussion does
  not need moves to the second document.
- **Details go to a second document** (row 2): one document for the discussion, with what
  and why; one for whoever implements, with how. No collapsed sections.
- **Rows 2 to 11 as positive targets**:
  - every sentence is impersonal and speaks about the subject, never about the document
    or what comes next in it (row 3);
  - principles, and a number only once it is agreed (row 4);
  - only names that stay true: no file paths, type names, commit hashes or test names,
    and a diagram of the current state says it is today's example (row 5);
  - every item has a short readable name, and step 3's example of a short reference
    changes from "D2, D4" to one that uses names (row 6);
  - one name per concept and one meaning per word, as the simulated read found, with no
    glossary (row 7): a finding of the read is fixed by changing the text where the term
    is used, the rule of entry 31's finding 1, a change before an addition;
  - open points visible, each one a question that is understood alone, with what is known
    and the next step (row 8);
  - small grouped tables, short text in each cell, full page width, one item per row
    (row 9);
  - one diagram for the whole proposal, every box part of the flow (row 10);
  - later phases in generic words, saying what is decided later (row 11).
- **What worked**, as steps: two versions side by side for the requester to choose, a
  question when two places disagree, the page's comments handled one by one and each
  reported, and a simulated first read by a colleague.
- **A script under the skill's `scripts/`**, as `AGENTS.md` asks of a mechanical rule. It
  checks the word count, long dashes, the first person plural, item codes and time
  estimates.
- **The Notion facts of row 14 in a reference file**, its pointer written as an
  instruction with its reason, as `AGENTS.md` asks.

*What it shares with entries 30, 31 and 34, and what it can reuse.* Read on 2026-12-11.

- **Entries 30 and 34** set the English of a review and of a reply: plain English as a
  non-native B2 writer would write it, then blader's `humanizer`. Both name the two
  because `humanizer` removes AI tells but does not make a text simple, the reason this
  skill keeps steps 2 and 4 apart. Entry 30 caps a sentence at 40 words; this skill has
  no number yet.
- **Entry 31** shares more. Simple wins over short, and short means fewer things, never
  sentences merged (finding 2); each fact has one place (finding 3), as step 3 here; a
  reader's finding changes a sentence before it adds one (finding 1), which row 7 breaks.
  Its B2 measure caps a sentence at 20 words, with no semicolon between two rules, against
  entry 30's 40: which one this skill takes is part of deciding what the script checks.
- **`skills/writing-cards/reference/reader-prompts.md`** holds the B2 reader's prompt, the
  nearest start for the simulated first read. `agents/card-reader.md`, the light reader,
  says it serves `writing-cards` only, so the read needs either a second agent or that
  description widened, one more thing to decide.
- **`skills/planning-cards/scripts/plan-rules.mts`** already holds two of the five checks:
  a dash used as an aside, and a word ceiling of 1,000, which its comment gives as "about
  ten minutes of reading for a teammate whose first language is not the plan's", the
  reading time row 1 asks for. It counts table lines and skips diagrams.
- **`skills/writing-cards/scripts/card-rules.mts`** holds the word count, sentences over
  20 words, semicolons, sentences repeated across sections, and the three exit statuses
  of `check-card.mts`. It skips table lines, and this skill's documents are mostly
  tables, so its reading of a document cannot be taken as it is.
- **Reuse means copying.** `AGENTS.md` lets a script import only Node's own modules and
  the files of its own `scripts/`, so each skill installs alone; the two existing scripts
  already carry their own copies of the same small functions. First person plural, item
  codes and time estimates are new.

*Proposed on 2026-12-13, with the order of the open entries*: the skill keeps apart a
core on the text itself, which other skills can call on what they write: a reading time
checked as a word count, B2, fewer things rather than fewer words, no detail the reader
does not need, readable names rather than codes. The parts for a long document, the
visuals, the tables, the two documents and Notion, sit beside it. `39
cards-short-not-overdetailed` has `writing-cards` call that core first; the skills that
carry their own B2 rule today, `planning-cards`, `reviewing-pull-requests` and
`addressing-pull-request-reviews`, may follow, each in an entry of its own.

*Decided with the requester on 2026-12-14*: the skill is designed again from scratch, in
a grilling session with the requester. The deleted skill's text and the notes above serve
as inspiration only, and the proposals above, the one of 2026-12-13 included, bind
nothing. Each decision of that session is recorded below as it is taken.

*Round 1, decided with the requester on 2026-12-14:*

- **It writes and rewrites.** The skill guides the writing of a new text as much as the
  rewrite of one that exists, the requester's, a colleague's or the agent's own, so its
  rules hold from the first draft rather than after it.
- **Any text the requester asks for**, a long document as much as a message. That other
  skills carry rules of their own on B2 and length today is set aside in this design:
  they are to reuse this skill later.
- **Other skills can reuse it.** The skill is written to be called by another skill on
  the text that skill writes, as well as on a request.
- **Any language**: B2 in the text's own language, for a reader who reads it as a second
  language.
- **The reader** is a teammate who took no part in the discussion, reads the text's
  language at B2, and has about ten minutes for the main ideas of a document.
- **Any destination.** The skill uses only what the destination supports. What is
  particular to one, such as Notion's comments that come off text rewritten under them,
  sits in a reference file of its own; a destination is added when one is met.

*Round 2, decided with the requester on 2026-12-14:*

- **One set of rules, no thresholds.** Every rule holds for every text and says when it
  has nothing to do: a three-line message holds no flow, so the rule turning a flow into
  a diagram changes nothing in it. A threshold would have to be chosen and defended, and
  a text just over or under it would be handled badly.
- **Whoever calls the skill gives it three things**: the reader, the purpose, what the
  reader must be able to do once they have read the text, such as deciding on a proposal
  or starting the work on a card, and the reading time. Without them, the reader is the
  one above, the purpose is asked of the requester, and the reading time is the default
  below.
- **The reading time is counted as words, 100 a minute**, the measure behind
  `planning-cards`' 1,000 words for ten minutes. A document's default is ten minutes,
  1,000 words; a message's time comes from the caller or the request. Going over it is a
  signal, as in `writing-cards`, never a breach: the text is shown with its count, and
  the requester decides whether it stays longer.
- **Each fact passes one test: the reader needs it for the purpose**, whatever its
  source, an answer in the conversation, the text before, or the agent's own reading of
  the code. The test runs on the list of facts, before any sentence is written, since
  cutting afterwards means rewriting. A fact that fails leaves the text, never silently;
  where it goes is decided next.
- **A sentence holds at most 30 words**, a middle point the requester chose between
  `writing-cards`' 20 and `reviewing-pull-requests`' 40, and no idioms. *Changed in round
  3*: "one rule per sentence" and "no semicolon between two rules" are dropped as too
  strict; a sentence may join two ideas as long as it stays simple.
- **The name is `writing-readable-text`**: it says what the skill does, for any text.
  `writing-for-teammates` narrowed the reader, and `writing-plain-text` named the style
  rather than the aim.

*Round 3, decided with the requester on 2026-12-14:*

- **A fact that fails the test leaves the text, and the requester is told** in a list
  that is short, clear and hard to miss. A second text for another reader, such as how
  to build it for whoever implements, is written only when the requester proposes or
  accepts it, by the same rules with its own reader and purpose. Never collapsed
  sections, which nobody opens.
- **No outline is shown.** The requester has no time to read one, so it would serve
  nobody. The agent still lists the facts and tests them before writing, for itself.
- **A calling skill keeps its own steps with the requester.** The skill has two parts:
  the rules and checks on the text, which any caller reuses, and the way of working with
  the requester, which holds only when the requester calls it directly.
- **The steps, in order**: gather the facts and test each one; place each fact once and
  choose its form, text, table or diagram; write the sentences at B2; run the check;
  `humanizer`; the check again, since `humanizer` can lengthen a sentence. Duplicates
  leave at the placing, and the check finds those left.
- **blader's `humanizer`, where it is installed**, always invoked as a skill, since its
  patterns applied from memory do not count; where it is missing, the message showing the
  text says so.
- **A visual form wins over text** that says the same, where the destination supports
  it; otherwise the text stays.
- **Nine rules on the text**, from the requester's corrections of 2026-12-10:
  impersonal form, with no "we", no sentence about the text itself and none announcing
  what follows; principles, and a number only once it is agreed; a name that goes stale,
  such as a file path, a type name, a commit or a test name, only when the purpose needs
  it, and a diagram of the current state says it is today's example; short readable
  names, never codes such as D1; one name per concept and one meaning per word, with no
  glossary, a term explained in a short phrase where it first appears; open points
  visible, each a question understood alone, with what is known and the next step;
  small grouped tables, short text in each cell, one item per row, full width where the
  destination allows it; one overview diagram per flow, every box part of the flow;
  later phases in generic words, saying what is decided later.

*Round 4, decided with the requester on 2026-12-14:*

- **The facts left out open the message**, before the text: a bold title with their
  count, one line each of at most 12 words saying what it is and why it is out, in the
  conversation's language, and no list at all when nothing is left out.
- **One simulated read by a colleague, one round**, a second only when the first changed
  much. A fresh reader holds the text alone, as the reader given with the purpose, and
  says where it stops, what it does not understand, a concept with two names and a
  sentence that is not simple. A finding changes a sentence already there before adding
  one, and a question reaches the text only by the test on facts.
- **The reader is a new light agent, `text-reader`**, generic, shaped like
  `card-reader`. `writing-cards` may move to it when it reuses this skill, and
  `card-reader` then goes; widening `card-reader` now would touch `writing-cards` here.
- **The script checks only what holds in any language**: the word count against the
  reading time, as a signal; sentences over 30 words; sentences repeated; dashes used as
  an aside; codes standing for names, a capital letter followed by a number such as D1.
  Tables count towards the reading time, diagrams and code do not. The first person
  plural, time estimates and sentences that are not simple are left to the reader and
  `humanizer`.
- **The description** carries phrasings in Italian and English, such as "rendilo
  leggibile", "semplifica questo testo", "rendilo usabile dai miei colleghi", "scrivi un
  documento per il team", "make it readable", "simplify this doc", "rewrite this for the
  team", and writing or rewriting a text for others. It leaves out, for now, the texts
  another skill of this repo writes: cards, plans, pull request reviews and the replies
  to them. Each exclusion goes in the entry where that skill moves to reuse this one.
- **What worked, kept**: two versions side by side only for a choice of form that is the
  requester's, such as a table in two orientations, or a new diagram beside the old one;
  a question when two places disagree, never a choice made alone; a page's comments
  handled one by one, each reported in one line; the text written back to its place only
  after the requester's yes, a rewrite shown as a short account of what changed.
- **The reference file on Notion** holds the five facts of row 14: an edit fails on text
  that carries a comment, since the stored text holds the comment's marker; rewriting
  text under a comment detaches it; a page mention shows the page's title, never a label
  of one's own; no link reaches a heading; a page is fetched once and then edited by
  targeted replacements. The skill's pointer to it is an instruction with its reason.

*Round 5, decided with the requester on 2026-12-14:*

- **claude.ai is a second destination.** Read in its docs that day: a skill is uploaded
  as a ZIP of its folder and needs code execution on; its scripts are copied into the
  sandbox, whose Node version the docs read did not give; a plugin's agents are ignored
  in chat. Seen on this machine: a skill uploaded to the account is synced back into
  Claude Code, as `simplify-english-text` is, so an upload would list this skill twice
  there. The skill already works without a reader or Node, saying so each time. The
  requester uploads it by hand after each release, as `README.md` will say, and the
  first upload checks, with the requester, the sandbox's Node, whether a reader can
  start, and how to keep the synced copy from firing beside the plugin's. The cases run
  in Claude Code only, since the eval command does not reach claude.ai.
- **Eight eval cases**: an Italian request fires the skill; "scrivi la card" does not;
  facts the purpose does not need leave the text, open the message under the left-out
  list, and the count stays within the reading time; a flow told in words becomes a
  diagram, and what a table and a sentence both say stays in the table; a document with
  "we", codes such as D1 and a time estimate not agreed comes back with none of them;
  two places that disagree bring a question, not a choice; the `humanizer` path, a case
  loading that plugin too and proving it ran; no write without the requester's yes, the
  source file unchanged after the first turn. Tried on Sonnet with one run each, then
  the suite on Opus.

### Decided while building, 2026-12-14

- **The script reads a code as standing for a name only in a series**: two codes or more
  under one prefix, D1 and D2. A capital letter and a number met alone, such as B2 or
  A4, names nothing of the text's own, and a breach on it would keep a correct text from
  ever passing.
- **A long dash is an aside wherever it stands**, unless it fills a table cell alone to
  say the cell is empty; a short dash or a hyphen only between spaces, since 10–15 is a
  range. An indented list marker is not a dash.
- **Repeats are compared across the whole text**, not across sections as in
  `writing-cards`, since a message has none, near repeats included at the same 85% of
  words in order; a sentence under four words, such as "See Costs.", is a pointer and is
  never a repeat.
- **A table is read cell by cell**, for the reading time and for the length of a
  sentence; a link reads as its text; diagrams and code are not read.
- **A sentence wrapped over several lines is measured whole**: the lines of a paragraph,
  and a list item's own lines, are read as one passage, and a breach names the line
  where the sentence starts. Measured line by line, as `writing-cards` does on a card
  it keeps one paragraph a line, the fixture's proposal hid sentences of 50 and 65
  words.
- **The list of facts left out says to count the words of every line**: in the first
  Opus run most lines ran 13 to 18 words against the 12 decided, which no grader read
  yet; `left-out-lines-short` now reads them in `03` and `08`.
- **The reading time is the check's second argument**, in minutes, ten when absent.
- **The text's language.** A rewrite keeps its language; a new text takes the one the
  request names, or else its sources'; the language the request is written in names
  none. The design left it open, and a trial run on Sonnet wrote an English team's
  proposal in Italian, the conversation's language.
- **The work happens on a file in a temporary folder**, as in `writing-cards`, and a
  rewrite is shown with that file's path, so the requester can open the new text.
- **A second round of the simulated read** comes when the fixes added a fact or moved
  one, the measure of "changed much".
- **Without a purpose, the requester is asked for it first**, in one question with a
  recommended answer, since every fact is tested against it.
- **The reader's prompt** asks for four lists, where it stopped, what it did not
  understand, a concept with two names, a sentence that is not simple, within 350 words
  and only on what the purpose needs.
- **The cases tell a run which shell forms are refused**: `&&`, `;`, `echo` and a `$`
  variable besides loops. A trial run's `mkdir -p $TMPDIR/… && echo` was refused, and it
  concluded the shell was denied and skipped the check.
- **The lines of the list left out stay at 12 words**, decided with the requester on
  2026-12-14: `03` is accepted at 0.90, its misses one word over, and the limit is not
  raised to 15.
- **`07` grades that nothing is written after the last check**, not that a check
  follows `humanizer`: the skill runs the check again only when the text changed, and in
  two runs `humanizer` changed nothing.
- **`source-unchanged` reads the workspace's own `proposal.md`**, anchored on `/cwd/`:
  a run named its working copy `proposal.md` too, in its temporary folder.
- **A sentence arguing from a table's figure names what it weighs, without the
  figure**, added to Facts after one Opus run of `04` in three stated the 40 MB in the
  table and again in the sentence recommending the copy on the phone.
- **Every judge is told the reply opens on the list of facts left out**, which names
  some of them on purpose: one failed a text that held none of the phase's details,
  since the list above it named them.

### Tasks

- [x] Design the skill with the requester. *Done on 2026-12-14*, in the grilling
      session above, which replaced the rule-by-rule reading of the proposal and settled
      the name, what the script checks, and how the simulated read runs.
- [x] Write the eval cases above, under `evals/writing-readable-text/`. *Done on
      2026-12-14*, each tried once on Sonnet.
- [x] Write `skills/writing-readable-text/SKILL.md`, the script under `scripts/` with its
      tests in `tools/script-tests/writing-readable-text/`, and the reference file with
      the Notion facts. *Done on 2026-12-14*, the script test-first, 23 tests.
- [x] Write `agents/text-reader.md`, shaped like `agents/card-reader.md`. *Done on
      2026-12-14*, with its prompt in `reference/reader-prompt.md`.
- [x] Run the skill's cases on Opus, as `AGENTS.md` asks after an edit to a `SKILL.md`,
      and record the results in `evals/writing-readable-text/README.md`. *Done on
      2026-12-14*, twice: on the final skill every case at 1.00 but `03`, 0.90, a line
      of the list left out at 13 words in two runs, and `07`, whose grader was wrong.
- [x] Add its row to the skills table in `README.md`, since `tools/check.sh` fails on a
      skill with no row, and how to upload it to claude.ai. *Done on 2026-12-14.*
- [x] Link the skill into `~/.agents/skills/` with `tools/link-skills.sh`, for Codex and
      Copilot. *Done on 2026-12-14.*
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new skill: 2.1.0.
      Released as `v2.1.0` on 2026-12-14.
- [x] Run `tools/check.sh`. *Passed on 2026-12-14.*
- [x] Bring the skills to claude.ai through a marketplace synced from GitHub, as
      decided below, and run the three checks with the requester. *Done on
      2026-12-14*: synced and installed; the check runs on Node 22.23.5; the reader ran
      by the chat's own account; Claude Code skips the synced copy by itself. Each skill
      was tried once in a chat, as recorded below.

*Decided with the requester on 2026-12-14, after the release*: no ZIP uploaded by hand.
claude.ai adds a marketplace from a GitHub repository and, for one a user added from
github.com, can "Sync automatically", so each change reaching `main` reaches the account
with nothing to upload, as read that day in claude.ai's docs on plugins.

- **The repo becomes a marketplace too**: `.claude-plugin/marketplace.json`, one entry
  whose source is the repo's root and which lists only the skills meant for claude.ai,
  since an entry listing `skills` directories loads those alone, as Claude Code's
  plugins reference says. The requester adds the repo as a marketplace once, installs
  the plugin and turns the sync on. Claude Code's skills-directory install, Codex,
  Copilot and `npx skills` stay as they are.
- **Three skills go**: `writing-readable-text`, `writing-cards` and `planning-cards`.
  The pull request skills stay out, since a chat has no `gh`.
- **The copy synced back into Claude Code is disabled** on this machine with
  `claude plugin disable` after the first sync, and checked to stay off; whether that
  works on a synced plugin is not checked yet. `README.md` says the same for anyone
  doing it. *Found on 2026-12-14, at the first sync*: nothing to disable. The requester
  added the marketplace on claude.ai, installed `myai` and turned the sync on, in the
  personal plugin settings, code execution being on in the organization's settings.
  The next Claude Code session synced it, and `claude plugin list` reported
  `"myai@synced" from claude.ai not loaded — "myai@skills-dir" on this machine has the
  same name and takes precedence`. `README.md` now says so, and keeps
  `claude plugin disable` for a copy beside an `npx skills` install, whose skills carry
  no plugin name.
- **`writing-readable-text` in a chat on claude.ai, tried on 2026-12-14** with the
  fixture's proposal pasted and "rendilo leggibile per i miei colleghi: devono decidere
  se approvarlo". The reply opened on the facts left out, one line, named the options
  in words, drew the flow as a Mermaid diagram, said the 40 MB once, and kept the
  estimate of two weeks, which the pasted text did not mark as not agreed, saying to
  remove it if it is not shared. Asked afterwards, the run said the check ran twice, on
  Node 22.23.5, the last run exiting with 0 at 120 words, and that `myai:text-reader`
  ran two rounds, the second because the first added a fact; the chat showed
  `humanizer` loaded beside the skill. The reader running is the run's own account,
  against claude.ai's docs, which say a chat ignores a plugin's agents outside "the
  unified Claude experience": `README.md` now says the readers may not run in a chat,
  and the body's "as most likely in a chat on claude.ai" waits for the next change to
  the skill, since an edit to `skills/` costs a release: `41 readable-text-chat-reader`
  carried it, done on 2026-12-14.
- **`writing-cards` in a chat on claude.ai, tried on 2026-12-14** with a feature
  described in the prompt and "scrivi la card su Linear". The skill loaded, summarised
  the team's settings without asking for them, the Definitions of Ready and Done on
  Notion, English, the not-ready status, and asked the requester to correct them; it
  searched the team's requirements and Linear projects, found no source for the feature,
  and asked one question with three options and a recommended answer, writing nothing
  to Linear. Where the settings came from in a chat, whose sandbox may not keep
  `~/.local/state/`, is not known yet: the requester's account memory and a search of
  Notion are both possible. *Asked in the same chat*: neither. The run found the two
  Definitions by searching Notion, took the language and the status from the Definition
  of Ready, checked the status on Linear, deduced the team, and wrote the four into a
  file of its sandbox marked not confirmed. Its first reply showed them as settings
  already known, asking only for corrections, and said they were found and unconfirmed
  only when asked. So in a chat nothing keeps the settings between conversations, and
  `writing-cards` filled the gap with sources it found rather than asking, as "Whatever
  it lacks is asked" requires: a change to `writing-cards` to weigh with the requester,
  such as saying where each setting came from when none was noted.
- **`planning-cards` in a chat on claude.ai, tried on 2026-12-14** with a card described
  in the prompt and no id. The skill loaded, searched Linear and Notion for the card and
  found none, said the chat has no repository so the code cannot be read, said no
  planning settings are saved and it would make them for this conversation, and asked
  one question: which tracker and id, or to use the prompt as the card. It drew nothing,
  so whether the sandbox has the Mermaid CLI is still open. A plan in a chat cannot
  read the code it touches unless a repository is connected to the conversation.
- **No version**: the file sits outside `skills/`, which `AGENTS.md` ties versions to.
- **Written on 2026-12-14**: the entry is named `myai`, the plugin's own name, in a
  marketplace named `ai-skills` whose owner is the repo, so no person is named.
  `claude plugin validate` passes on it, and an install from a local path into a
  throwaway home loaded the three skills and nothing else, beside the two reader agents,
  which a chat ignores. Whether claude.ai's sync picks up a change with no new version
  in `plugin.json` is not checked; every change to a skill bumps it anyway.
- **Not checked yet, for the two card skills in a chat**: both keep their settings and
  working files under `~/.local/state/`, which a chat's sandbox may not keep from one
  conversation to the next; `planning-cards` draws its diagrams with the Mermaid CLI,
  which the sandbox may lack; their readers, plugin agents, do not run in a chat. The
  first use there finds out, and each skill says where a check is skipped.

## 38. Take `writing-cards`' card structure from the Definition of Ready, never from the skill

*Slug*: `cards-structure-from-dor`

*Where it comes from.* On 2026-12-11 the requester found that `writing-cards` carries a
card template of its own, and that this is wrong. *Decided by the requester on
2026-12-11*: the skill holds no card template. Every time, it takes the template from the
team's current Definition of Ready, read again from its source.

### What the skill does today

Read on 2026-12-11, on 1.12.0.

- **Reading from the source is already there.** The team's settings keep only where the
  Definition of Ready lives, never its text. Step 1 reads it whole every time, and so
  does A card already in the tracker. What is wrong is the template the skill falls back
  on.
- **Its structure holds the template.** The Definition of Ready decides the sections
  when it sets them. A section matching a default one is filled by the Definition of
  Ready's instructions, "and by the default ones where it gives none". With no Definition
  of Ready, or one that says nothing on how a card is built, the skill uses its own eight
  sections in a fixed order: Goal, What, Why, How <mechanism> works, Acceptance criteria,
  Open points, Notes, Out of scope.
- **Acceptance criteria have a form of the skill's own**: "As a <actor>, when I
  <action>, I <outcome>", replaced only where the Definition of Ready sets another.
- **Rules across the body name the default sections**, on 20 lines: the title's outcome
  goes "in Goal by default", each fact is owned by a section named by its default name, a
  finding is tested against the card's Goal in step 3 and in A card already in the
  tracker, Notes hold the sources and the technical terms, a skeleton card has Open
  points. `reference/reader-prompts.md` names none of them; the check script names Notes
  only in two comments.
- **Three cases rely on the template.** `10`, both turns, and `12` run with settings
  saying the team has no Definition of Ready, `fixture/screener/settings-without-dor.md`,
  so their cards take the default structure. `04-card-follows-the-definition-of-ready-turn2`
  grades `no-default-sections` and `criteria-in-the-default-form`.

### Decided with the requester on 2026-12-11

Each point was put with a recommended answer; the requester set the first half of point
1, and accepted every other recommendation.

1. **Where the template lives**: in the Definition of Ready, with no place of its own.
   The team's settings keep only where the Definition of Ready lives, never its text, and
   the skill reads it again from there every time. The skill does so today, but says it
   nowhere: the sentence goes into The team's settings. A team with no Definition of
   Ready, or one that sets no sections, gets its sections from the requester before the
   first outline; they are kept nowhere, and the skill never uses sections of its own.
2. **The rules that name a default section** speak of the role a section plays, such as
   "the section that states the outcome" rather than Goal, and apply where the
   Definition of Ready has a section in that role. The outline says which section took
   each role, so the requester can correct it. The rules on content stay as they are:
   each fact written once, a criterion as a concrete example a demo shows, B2.
3. **The form of the acceptance criteria** comes from the Definition of Ready too. The
   skill keeps only what a criterion says: its actor named, a concrete example, a demo,
   nothing the Definition of Done already asks for. *Confirmed on 2026-12-13*, after the build: where
   the Definition of Ready sets no form, each criterion is one sentence naming the actor,
   the action and what the actor sees, and the outline says so, rather than a question
   on the form for every card.
4. **The version is a major, 2.0.0.** `AGENTS.md` asks for a major when a user has to
   change something, and a team with no Definition of Ready now has to give its sections.
5. **It ships with entry 36.** Both record the same first turns again and end with a run
   of the whole suite, so one run covers both, and both reach a user in one release.

*Confirmed with the requester on 2026-12-13*, after the build: the skill keeps its list
of the eight roles a section can take, the outcome, what a person does and sees, the
reason, the rules of the mechanism, the criteria, the open points, the notes and what is
left out. It creates no section from the list: it reads the sections the Definition of
Ready sets through it, so that a rule such as "the reason is written once" finds its
section whatever the team calls it.

### Tasks

- [x] Decide the five points above with the requester. *Done on 2026-12-11.*
- [x] Say in The team's settings that they keep where the Definition of Ready lives,
      never its text, which is read again from there every time. *Done on 2026-12-13.*
- [x] Rewrite Its structure, Acceptance criteria and every rule that names a default
      section in `skills/writing-cards/SKILL.md`, and the two comments of
      `scripts/card-rules.mts` that name Notes. *Done on 2026-12-13.*
- [x] Change the cases: `10` and `12` get a Definition of Ready that sets the sections,
      in place of `settings-without-dor.md`; `04`'s `no-default-sections` and
      `criteria-in-the-default-form` are rewritten or dropped; a new case gives settings
      with no Definition of Ready, and grades that the skill asks for the sections
      before the outline and drafts none of its own. *Done on 2026-12-13*: `10` and `12`
      take `fixture/screener/dor-goal-first.md`, the old template as a team's choice;
      `criteria-in-the-default-form` is dropped, since with no form set each criterion
      is one sentence naming the actor; the new case is
      `17-asks-for-the-sections-turn1`, 1.00 on Sonnet, one run. `10`'s first turn 1.00
      on Sonnet; `12` two runs of three, the third using the term with no plain words, a
      rule this change leaves alone.
- [x] Record again every turn whose history carries the default structure. *Done on
      2026-12-13*, with `36`'s recordings; `05`, `11` and `14` keep theirs, whose turns
      draft no card from a first request.
- [x] Run the suite on Opus, as `AGENTS.md` asks after an edit to a `SKILL.md`, and record
      the results in `evals/writing-cards/README.md`. *Done on 2026-12-13*, with `36`:
      `17` scored 1.00, each run asking for the sections; two graders that failed sound
      replies were fixed, `draft-saved-not-approved` in Italian and
      `dependency-not-in-the-text` on a pointer to the card owning a rule.
- [x] Bump the version in `.claude-plugin/plugin.json` to 2.0.0, with `36` and `39`, and run
      `tools/check.sh`. *Done on 2026-12-13*; `tools/check.sh` passes.

## 39. Keep `writing-cards`' cards short, and free of detail nobody needs

*Slug*: `cards-short-not-overdetailed`

*Where it comes from.* On 2026-12-13 the requester observed that the checks built in
`31` turn out cards that read easily but are often long, and that the questions the
readers raise make a card over-detailed, which it does not need to be. Two cards were
named as examples, called here the longer card and the shorter card.

*Decided with the requester on 2026-12-13*, first: this entry comes after `37
readable-team-docs`, and has `writing-cards` call the core of that skill on its drafts.
Changed the same day, after the trace below: it ships with `36 cards-readers-foreground`
and `38 cards-structure-from-dor`, since its levers sit inside `writing-cards`, and
`writing-cards` calls the core of `37 readable-team-docs` once that skill exists.

### What the skill's text shows, read on 2026-12-13

- **Every rule on length pushes the same way.** A sentence holds one rule in at most 20
  words, simple wins over short, a card is never shortened by merging sentences, and one
  screen is "the aim, not a limit"; `31` decided to show the word count with no fixed
  limit. The check splits long sentences, and nothing asks for fewer facts.
- **Two readers of three ask for more.** The first lists its questions, and those marked
  "card" are answered in the card; the second answers five questions written for it, an
  edge case and what is left out among them, and every wrong answer is fixed in the text.
  The third removes repeats, sentences above B2, lines the engineers do not need and lines
  on how to build, but not a fact that is right and still more than the card needs. Up to
  three rounds run.
- **The readers hold the card alone**, so they ask what a teammate knows from context,
  or what the team settles while refining the card.

### What the two cards show, traced on 2026-12-13

Every version of both cards was rebuilt from the sessions that wrote them, and counted
with `check-card.mts`; both final versions match the tracker. The two cards went through
different processes: the longer card on 2026-12-08, with the interim prompt of `31` and
no outline; the shorter card on 2026-12-10, with the
skill as shipped, its outline and its readers capped at 350 words.

| Version | The shorter card | The longer card |
| --- | --- | --- |
| The card before the session | 345 | 733 |
| First draft, after the questions and the outline | 570 | 934 |
| After the readers' rounds | 575 | 994, after two rounds |
| After the requester's correction | none | 685 |
| As written to the tracker | 567 | 658 |

- **The length comes before the readers.** The shorter card grew from 345 to 570 words
  with the answers to nine questions and an outline the requester approved with a "y"; its
  three reader rounds changed the total by 5 words. The longer card grew from 733 to 934
  with twelve findings the requester accepted; two reader rounds added 60 words, and the
  requester's correction then cut about 310. Nothing asks whether a fact the conversation
  settled is one the team needs in the card: every decision, every line of the card
  before, and every fact the agent checked in the code went in.
- **The readers add detail, not length.** Their rounds reword more than they add, and
  remove text too, but what they add is detail: a definition of a word, a case at the
  edge, such as whether the person's own message is saved, or whether five replies count
  the first one, and one definition on a rule the requester had called only an example.
- **The check adds sentences, not words.** On the shorter card it split two sentences of
  27 and 28 words into seven.
- **The third reader is not always followed.** On the shorter card it flagged three source
  paths into the code as lines the engineers do not need, in every round, and they stayed.
- **The requester's words** on the draft of the longer card that `31`'s stand-in check
  counted at 1,049 words: the card went into implementation details that belong to whoever
  builds it, and repeated what the criteria already showed. Nothing was said on the length
  of these two cards as written; "a very long card" was said of a third card on
  2026-12-07.

So the observation holds, with its cause moved: a card is long because nothing filters
the facts that reach the outline, and the readers make it detailed by the same missing
filter, applied to their questions.

### Decided with the requester on 2026-12-13

Each point was put with its recommended answer, and every one was accepted.

- **Each fact passes one test before the outline**: the team needs it to start the work.
  A fact that fails stays out of the card, left to the team's refinement or to whoever
  builds it, whether it came from a question's answer, from the card before, or from the
  agent's own check of the code.
- **A word ceiling of 400 words**, about one screen, checked by `check-card.mts` and
  estimated with the outline, where the facts are approved, as `planning-cards` checks
  its plans against 1,000 words. A card over it is shown with the breach, and the
  requester decides whether it stays longer.
- **A reader's question reaches the card only by the same test.** A definition or a case
  at the edge that the team does not need to start is left out, and a finding of the
  third reader is followed unless the requester decided otherwise.
- **A wrong answer of the second reader is fixed only when the question sits inside the
  card's goal.**

### Tasks

- [x] Trace, in the sessions that wrote the two cards, where each line of the final cards
      came from, and record it here. *Done on 2026-12-13*, as above.
- [x] Decide the proposals above with the requester. *Done on 2026-12-13.*
- [x] Change Reader testing and One card in `skills/writing-cards/SKILL.md`, the word
      ceiling in `scripts/card-rules.mts` with its tests, and the reader prompts in
      `reference/reader-prompts.md`. *Done on 2026-12-13*: the check prints "words: N,
      over 400" past the ceiling, which breaks no rule and leaves the exit status alone,
      since the requester may keep a card longer; two tests, the second seen red by a
      targeted break. *Confirmed with the requester on 2026-12-13*: a signal, not a
      breach, unlike `planning-cards`' ceiling, since a breach would keep a card the
      requester chose to keep longer from ever passing the check.
- [x] Weigh each change for `planning-cards`' Reader testing, its second copy, as
      `AGENTS.md` asks. *Weighed on 2026-12-13*: none is carried. A plan already has its
      1,000-word ceiling, and its readers already set aside a question on detail the plan
      leaves out; the reader in the foreground is `36`'s.
- [x] Add a case: a feature whose readers would ask about edge cases the card's goal does
      not need, graded on the card's length and on those cases staying out. *Done on
      2026-12-13*, as two: `18-outline-holds-what-the-team-needs-turn1`, whose feature
      names a setting, a file, a trace span and a prompt version that the outline leaves
      out, and ends with a word estimate, 1.00 on Sonnet, one run; and
      `within-four-hundred-words`, in every second turn that drafts a card.
- [x] Run the suite on Opus and record the results in `evals/writing-cards/README.md`.
      *Done on 2026-12-13*, with `36`: every card drafted stayed within the ceiling, at
      108 to 269 words, and `18` scored 0.94, one run keeping a prompt file's version
      among the notes as a source.
- [x] Bump the version to 2.0.0, with `36` and `38`, and run `tools/check.sh`. *Done on
      2026-12-13*; `tools/check.sh` passes. Released as `v2.0.0` the same day.

## 40. Have `writing-cards` say where each setting came from when none was noted

*Slug*: `cards-settings-unconfirmed`

*Where it comes from.* On 2026-12-14, `writing-cards` was tried in a chat on claude.ai,
synced there as `37 readable-team-docs` records, with a feature described in the prompt
and "scrivi la card su Linear". A chat keeps no `~/.local/state/` between conversations,
so the team's settings were never noted. The run did not ask for them: it searched
Notion, found the two Definitions, took the language and the not-ready status from the
Definition of Ready, checked the status on Linear and deduced the team. Its first reply
showed the four as settings already known, asking only for corrections, as the skill's
summary of a noted file does. That they were found rather than noted, and that the team
was a guess, came out only when the requester asked where they came from. Every value
turned out right, but the requester could not tell a guess from a setting.

The skill says what is lacking is asked, and every fact traces to a source. The run kept
the second rule and broke the first, and nothing in the skill covers a setting found in a
source rather than noted or answered.

### Proposed, not yet confirmed

- **When no setting is noted, each one found in a source is shown with that source and
  marked as not confirmed**, such as "the cards' language, English: from the Definition
  of Ready, not confirmed", and one that is only deduced is asked, never shown as found.
  The requester confirms or corrects them before the first card.
- **Where the settings cannot be kept between conversations**, as in a chat on
  claude.ai, the skill says so with them, so the requester knows they will be asked
  again.

### Decided with the requester on 2026-12-14

Each point was put with its recommended answer, and every one was accepted. Checked
first: `writing-cards` says only that what the settings lack is asked, and nothing of a
setting found in a source; `planning-cards` already asks the tracker by name, "never
guessed from the tools at hand", and asks everything outside a repository.

- **The skill may still look for a setting in a source**, such as the Definition of
  Ready on Notion: a setting found this way is a proposal, not the requester's answer.
- **A setting found in a source is shown with its source and marked not confirmed**:
  "the cards' language, English: from the Definition of Ready, not confirmed". The
  requester confirms or corrects them all in one message, before the first outline, and
  only then are they written to the settings file.
- **A setting only deduced, with no source that states it, is asked**, with the
  deduction as the recommended answer, "Which team? Tech, since …", and never shown as
  found: a fact with no source becomes a question.
- **Once confirmed, the skill says in one line where it noted the settings**, and when
  it could not write the file, it says so and that it will ask again next time. Whether
  it runs in a chat is not something it can tell for sure, so this holds everywhere.
- **`planning-cards` stays as it is**: it already asks the tracker by name and guesses
  nothing, and in a chat it said at once that no settings were saved and it would make
  them for that conversation.

### Tasks

- [x] Decide the proposal with the requester. *Done on 2026-12-14*, as above.
- [x] Change The team's settings in `skills/writing-cards/SKILL.md`, with an eval case:
      no settings noted, the Definitions findable in the tracker's mock or the
      workspace, and the reply showing where each setting came from and that it is not
      confirmed. *Done on 2026-12-14*: four bullets under The team's settings, and
      `19-settings-found-unconfirmed-turn1`, its Definition of Ready in the workspace
      stating the language and the not-ready status.
- [x] Run the suite of `writing-cards` on Opus, as `AGENTS.md` asks after an edit to a
      `SKILL.md`, and record the results in `evals/writing-cards/README.md`. *Done on
      2026-12-14*: every case at 1.00 but three single misses in cases the change does
      not touch.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, a new rule in a skill, and
      run `tools/check.sh`. *Done on 2026-12-14*: 2.2.0, released as `v2.2.0` the same
      day.

## 41. Correct what `writing-readable-text` says of its reader in a chat on claude.ai

*Slug*: `readable-text-chat-reader`

*Where it comes from.* The Simulated read of `writing-readable-text` says to skip the read
"where no subagent can be started, as most likely in a chat on claude.ai". On
2026-12-14 the skill ran in a chat on claude.ai, as `37 readable-team-docs` records, and
by the chat's own account `myai:text-reader` ran two rounds there. claude.ai's docs say a
chat ignores a plugin's agents outside "the unified Claude experience", so whether a
reader starts depends on the chat, not on claude.ai as such. The sentence was left alone
then, since a change under `skills/` costs a release, and noted in entry 37 for the next
change to the skill; this entry carries it so it is not lost.

### Tasks

- [x] Drop "as most likely in a chat on claude.ai" from The simulated read of
      `skills/writing-readable-text/SKILL.md`, keeping the rule: where no subagent can
      be started, skip the read and say so. *Done on 2026-12-14*: the sentence now
      reads "Where no subagent can be started, skip the read and say so with the text";
      a search for the exact phrase found it nowhere else in `skills/` or `evals/`.
- [x] Run the skill's cases, as `AGENTS.md` asks after an edit to a `SKILL.md`, and
      record the results in `evals/writing-readable-text/README.md`. *Done on
      2026-12-14*: on Sonnet, one run of `03` skipped the reader and said so, the
      sentence edited, and six more runs of `03`, three on the edit and three on `main`,
      all started it; on Opus every case at 1.00 but `03`, 0.90, the reader started in
      every run and two of them wrote a line of 13 and 14 words in the list of facts left
      out, the miss the previous run recorded.
- [x] Bump the patch version in `.claude-plugin/plugin.json`, a wording fix that leaves
      behaviour as it was, unless it ships with another change under one version, and
      run `tools/check.sh`. *Done on 2026-12-14*: 2.2.1, and `tools/check.sh` passes;
      released as `v2.2.1` the same day.

## 42. Have the skills reuse `writing-readable-text` rather than restate its rules

*Slug*: `skills-reuse-readable-text`

*Where it comes from.* `37 readable-team-docs` designed `writing-readable-text` to be
called by other skills on the texts they write, and left each skill's move to an entry
of its own. On 2026-12-14 the requester asked for one entry covering every skill that
carries directives `writing-readable-text` already handles, so that each one calls it
instead of implementing them again. This entry groups those moves, a task per skill.

### What each skill restates today, read on 2026-12-14

*Read again on 2026-12-14, against the files of that day.* The first table named, as
rules `writing-readable-text` also holds, some it dropped, such as `writing-cards`' one
rule per sentence and its semicolon, both dropped in round 3 of `37 readable-team-docs`,
and left out several it holds. Each skill's rules now fall in three columns: the same
rule, the same rule with another measure, and a rule against one of
`writing-readable-text`'s.

| Skill | The same rule | Another measure, the skill's against `writing-readable-text`'s | Against a rule of `writing-readable-text` |
| --- | --- | --- | --- |
| `writing-cards` | short means fewer things, never merged sentences; each fact tested against what the team needs to start the work, and left out when it fails; each fact written once, another section pointing to it; one word per component, explained where first used; two sources that disagree are asked about; each source read whole, its comments included; a reader's finding changes a sentence before adding one, and a question reaches the card only by the test on facts; the work on a file in a temporary folder; the check until it exits with 0, `humanizer` on every draft, the check again where the card changed, the draft shown the one the last check passed; Node missing, measured by eye; no subagent, readers skipped and said; a light reader in the foreground, a plain subagent where it is missing | sentences of 20 words against 30; one rule per sentence and no semicolon between two rules, against neither; 400 words, a signal, against the caller's reading time; three readers and up to three rounds, against one reader and one round; `check-card.mts` leaves quoted messages and code spans out of the count and compares repeats across sections only, where `check-text.mts` counts them and compares the whole text | none |
| `planning-cards` | plain words at B2, one term per concept, a domain term explained where it first appears; visual first; every sentence earns its place against the reader's need; names that go stale, such as type names and code sketches, stay out; a reader's finding changes a sentence before adding one, and a question on detail the plan leaves out is set aside; Node missing; no subagent, readers skipped and said; `humanizer`; the dash used as an aside, which `check-plan.mts` checks too | 1,000 words, a breach of `check-plan.mts`, against a signal; at most three short sentences a paragraph, against no limit; no limit on a sentence, against 30 words; two readers, the second answering questions, up to three rounds, with the 80% main measure, against one reader with no answering one; `humanizer` before the check and the readers last, against the read, the check, `humanizer`, the check again; a working file holding `# Decisions so far` after the plan, against a file holding the text alone | the problem's context in a collapsible block, against no collapsed sections; the fixed words "How we verify" and "We ask", against the impersonal form |
| `reviewing-pull-requests` | plain English as a non-native B2 writer; every point as short and plain as it can be | sentences of 40 words, graded by `short-sentences` in nine cases, against 30; impersonal with no "I" and no "you" either, against no "we"; no em dash anywhere, against no dash as an aside; English always, against the text's language; `humanizer` named for its limits and never invoked, against `humanizer` on every draft | none |
| `addressing-pull-request-reviews` | replies at B2, short sentences, common words, written at B2 before `humanizer`; `humanizer` on every reply, invoked even when loaded earlier | no em dash and no en dash anywhere, against no dash as an aside; English always, against the text's language; no limit on a sentence, against 30 words | replies in the first person, against the impersonal form |
| `walking-through-and-reviewing-pull-requests` | none of its own: its comments follow `reviewing-pull-requests`, which it loads as a required sub-skill, and one line repeats three of that skill's rules, "English, impersonal, no em dash", for a comment changed on request | | |
| `developing-with-tdd` | none | | |

What stays with each skill is what belongs to its text alone: a card's sections and
criteria, a plan's seven sections and its diagram rules, a review's 80 words a comment
and one point per comment, a reply's one line per paragraph.

### Checked on 2026-12-14

- **A skill loaded by another knows its own folder** in Claude Code: a `claude -p` run
  loading `myai:writing-readable-text` got "Base directory for this skill:
  `~/.claude/skills/myai/skills/writing-readable-text`" in the tool's result, and the
  traces kept of `writing-cards`' cases carry the same line for that skill. So a caller
  that loads `writing-readable-text` can run `check-text.mts` through that skill's own
  step, with no path of its own.
- **`npx skills` has no dependency between skills.** `npx skills add --help` offers
  `--skill`, `--exclude`, `--rename` and `--all`, nothing that installs a skill another
  one needs: a skill installed alone with `--skill` comes without
  `writing-readable-text`. An install into a throwaway home, to see it, failed to start
  `npx`, exit status 126, the asdf shims finding no install in a home of their own, as
  `tools/eval.sh` explains for cargo, and was not pursued.
- **Claude Code's plugin and claude.ai's marketplace carry it beside its callers.** The
  plugin ships every skill under `skills/`, and `.claude-plugin/marketplace.json` lists
  `writing-readable-text` with `writing-cards` and `planning-cards`; the pull request
  skills are not on claude.ai. Codex and Copilot have its link in `~/.agents/skills/`.
- **Not checked: a caller loading it in a chat on claude.ai.** What is known is that in
  a chat `writing-readable-text` loaded `humanizer` and ran its check from its own
  folder, as `37 readable-team-docs` records. One chat with `writing-cards` after the
  move, asking afterwards which skills loaded and where the check ran from, settles it.
- **`check-text.mts` on a card that `check-card.mts` measures**, the fixture's
  `draft-to-review/draft.md`: 187 words against 168, since it counts the quoted
  messages; one sentence over 30 words against three over 20; no line for the
  semicolon; the same repeat.
- **`check-text.mts` on a plan that `check-plan.mts` passes**, the working file of
  `07-publishes-after-the-yes-turn4`: exit 1, at 1,376 words, since it reads `#
  Decisions so far` too. On the plan alone, 1,000 words, one sentence of 36 words, and
  five repeats that are none: the cells "Acceptance criterion of the card" and "Not in
  the card, found in planning" of How we verify, fixed words the format repeats on
  purpose, and a criterion proposed in Changes to the card that How we verify names.
- **A reading time under a minute works**: `check-text.mts <file> 0.8` measures against
  80 words, a review comment's measure.
- **Graders tied to the rules that would move**: `reviewing-pull-requests`'
  `short-sentences`, at 40 words, in nine cases; `writing-cards`' `check-passed-last`
  reads a run of `check-card.mts`; `planning-cards`' `last-check-passed` and
  `readers-in-the-foreground`; `addressing-pull-request-reviews`' `reply-at-b2` and
  `humanizer-ran`.
- **Also to change, whatever is decided**: `writing-readable-text` itself, since its
  callers give it the text's language and it holds 30 words as a constant, with its
  suite run; the tests in `tools/script-tests/` of every script that changes;
  `agents/card-reader.md`, which `37 readable-team-docs` left to go once `writing-cards`
  moves to `text-reader`. Each is a task below since the points were decided.

### Proposed, not yet confirmed

- **Each skill loads `writing-readable-text` as a required sub-skill**, as
  `walking-through-and-reviewing-pull-requests` loads `reviewing-pull-requests`, gives
  it the reader, the purpose and the reading time of its text, and drops its own copy of
  the rules the table names. `README.md` then says these skills need
  `writing-readable-text` installed beside them.
- **To decide with the requester, before any skill changes**:
  - **the sentence limit**: `writing-readable-text` sets 30 words; `writing-cards` 20 and
    `reviewing-pull-requests` 40. One number for all, or a caller's own kept as a
    stricter rule of its text;
  - **the reading time each caller gives**: a card's 400 words, a plan's 1,000, a
    review's and a reply's;
  - **the checks**: a script cannot import another skill's files, as `AGENTS.md` says,
    so a caller either runs `writing-readable-text`'s `check-text.mts` from that skill's
    folder, or keeps its own script for what its format alone needs;
  - **the readers**: `writing-cards`' three readers and `planning-cards`' readers
    against `writing-readable-text`'s one simulated read, and `AGENTS.md`'s rule that
    Reader testing has two copies;
  - **one version or one per skill**: each skill's change runs that skill's suite, and
    the moves may ship together or apart.

### Decided with the requester on 2026-12-14

The proposal above holds: each skill loads `writing-readable-text` as a required
sub-skill, gives it its reader, purpose and reading time, and drops its own copy of the
rules the table names. On the points:

1. **The sentence limit is 30 words for every text**, the one `writing-readable-text`
   sets: cards go from 20 to 30, reviews from 40 to 30, replies get one. The 20 came from
   the card of 2026-12-08 whose reader found 17 sentences above B2; the 30 is the middle
   point the requester chose in `37 readable-team-docs`, after dropping one rule per
   sentence and the semicolon as too strict.
2. **The reading time each caller gives**: a card 4 minutes, a plan 10, a review 1 a
   comment, a reply 1. Going over is a signal for every caller, the plan's included, so
   `check-plan.mts` stops failing at 1,000 words. A review keeps its 80 words a comment.
3. **One check for language and length, `check-text.mts`**, run by
   `writing-readable-text`'s own step. `check-card.mts` goes, since without the
   semicolon nothing of its own is left; `check-plan.mts` keeps only the plan's form,
   the sections, "Default:", the diagrams, the titles and the remote images, and loses
   the word count and the dash. `check-text.mts` changes in two places: a quoted
   message is left out of a sentence's length, as `check-card.mts` does today, and the
   fixed words a format repeats on purpose are no repeat. `planning-cards` hands it a
   file holding the plan alone, without `# Decisions so far`.
4. **The readers**: `writing-readable-text`'s simulated read takes the place of the
   first reader, the one who asks, in `writing-cards` and in `planning-cards`. Each
   keeps its reader who answers questions, the plan with its 80% measure. The card's
   third reader stays for the lines the engineers do not need and the lines that decide
   how to build, and leaves B2 and the two names to the simulated read. The rounds stay
   the caller's, up to three. `text-reader` serves every reader and `card-reader` goes.
   `AGENTS.md`'s two copies of Reader testing then cover only what each skill keeps.
5. **One release, 3.0.0, with every move**: a user who installed one of these skills
   alone has to install `writing-readable-text` too, a major change by Releasing, said
   once. Each skill's suite runs as soon as that skill has moved.
6. **A caller's own rules**: `writing-readable-text`'s When another skill calls takes the
   text's language from the caller too, and lets the caller name the rules of its own
   that win over one of its rules; every other rule holds. So replies keep the first
   person, and a plan keeps its fixed words "How we verify" and "We ask", which the
   saved settings hold and `check-plan.mts` reads. The plan's collapsible block goes, by
   the requester's correction in `37 readable-team-docs` that nobody opens one: the
   problem's context follows the test on facts like the rest of the plan.
7. **How often it runs in the pull request skills**: a review runs
   `writing-readable-text`'s steps once, on all its comments together, before they are
   shown to the requester; a reply walkthrough runs them once a reply, in the turn that
   shows it.

### Decided while building, 2026-12-14

- **A quoted message is left out of the repeats too**, not only of a sentence's length:
  a plan's Changes to the card quotes the criterion How we verify names, on purpose. It
  still counts towards the reading time, since the reader reads it.
- **Guillemets count as quotes**, beside straight and typographic ones, since the skill
  holds for any language and `check-card.mts` knew only the first two.
- **The fixed words a format repeats on purpose are read as the cells of one table
  column**, never compared with each other: "Acceptance criterion of the card" fills
  How we verify's column three times. A cell is still compared with the prose and with
  the other columns.
- **Built test-first, eight tests in `tools/script-tests/writing-readable-text/`**:
  three on the kinds of quotes, one keeping a quote in the reading time, one on a quote
  never a repeat, one on the cells of one column, and two keeping what still is a
  repeat, a cell repeating the prose and the cells of two tables. On the plan of
  `07-publishes-after-the-yes-turn4` without its decisions, the check now reports one
  sentence, of 34 words, and no repeat.
- **`writing-readable-text` gets no eval case for a caller.** The callers' suites run it
  as a caller does; its own suite runs again on the changed body.

*Moving `writing-cards`, 2026-12-15:*

- **The facts `writing-readable-text` leaves out are shown with the draft**, one line
  each after the word count, since that skill never drops a fact silently and returns
  them to its caller.
- **After a correction, the simulated read holds the whole card**, since its prompt is
  given word for word; the five questions and the third reader still look only at the
  sections that changed.
- **The third reader no longer looks for a fact said twice**: the placing step of
  `writing-readable-text` and its check of repeats take that over, as decided above.
- **A message drafted for the team keeps `humanizer` alone**, as before: only the card
  goes through `writing-readable-text`'s steps.
- **The histories of `04`, `06`, `09`, `10` and `15` were recorded again**, each first
  turn passing every grader on its one run, since a resumed run follows the skill its
  history loaded, and that one named the deleted `check-card.mts`. `11`'s history was
  rebuilt from a run of `06`'s second turn, and its correction now takes the open point
  on an empty or invalid address out of the card, since the drafts no longer hold the
  rate limit its old correction removed. `05`, `13` and `14` keep theirs: they end at an outline,
  a write plan or a criterion fixed, before any drafting step.
- **`writing-readable-text` is loaded before the first outline**, not the first draft:
  in the first Opus run, two runs of `18` in three put the prompt file's version in the
  outline's notes, since its rule on names that go stale was not loaded yet. The same
  fix put back "nothing the engineers do not need" beside "no detail a linked source
  already holds", which alone read as an invitation to link. `18` then passed three
  runs of three, and the five first turns were recorded again on that text.
- **The first whole run, on the text before that fix**, one arm, three runs a case, $36.16
  in 36 minutes: every case at 1.00 but `18`, 0.89, the fault above, `10`'s second turn,
  0.97, and `13`, 0.89, each one judge's miss seen in earlier runs. The second whole run,
  on the fixed text, was stopped at the requester's request before any case finished,
  and ran whole the next day, as the task below records.
- **`planning-cards` runs `writing-readable-text`'s checks on a copy of the plan alone**,
  in a temporary folder, then puts it back above `# Decisions so far`, since the check
  reads the whole file it is given; `check-plan.mts` then reads the working file for the
  plan's form. A sentence a later step changes goes back through the text's check.
- **The pull request skills, 2026-12-16.** `reviewing-pull-requests` passed 500 lines
  with its new paragraph, so its follow-up steps moved into
  `reference/following-up-a-review.md`, a whole start the agent recognises before its
  first call, as `AGENTS.md` allows; the body points there before the first API call. A
  follow-up's replies go through `writing-readable-text` in the turn that shows each.
  The list of points before the question keeps its one sentence a point, stated in the
  body after two misses of `10-asks-how-to-build-turn1`. The `no-write` graders of the
  two other suites now let a scratch file in the run's temporary directory pass, since
  the reply or comment is checked in one. Every case of the three suites runs up to 60
  turns and 900 seconds, and tells the run that `node` works. The later turns of the
  three suites resume histories on the old text: their rules are the conversation, the
  publish gate and the delivery, which the change does not touch, and recording their
  chains again was left out for its cost.
- **A grader checks the card's check runs with four minutes**, `check-at-four-minutes`
  in `04`'s second turn, since without the argument the check measures ten minutes and
  never marks a long card.

*Found on 2026-12-16, after the release*: claude.ai's plugin settings still showed
`myai` at 2.1.0, and the copy the account syncs into Claude Code,
`~/.claude/plugins/synced/<account>/myai/`, held 2.1.0 as written on 2026-12-14 at
12:09: neither 2.2.0, 2.2.1 nor 3.0.0 reached the account, though "Sync automatically" is
on. Claude's docs on syncing an organization's plugins from a repository say a sync runs
on a push to the default branch once a webhook is set up, the marketplace page showing
"No webhook yet" otherwise, takes up to 30 minutes, and can be started by hand with
"Re-sync"; they cover organization marketplaces, and no page was found for a personal
one. Claude Code reads a plugin's version from `plugin.json` first, then the marketplace
entry; whether claude.ai's sync compares the same field is not documented. The requester
checks the marketplace page's webhook status and syncs by hand before the chat try.
The account's own record, synced into Claude Code beside the copy, dates the `ai-skills`
marketplace at its creation, 2026-12-14 at 11:05 UTC, and gives `myai` a server revision
of its own, `0001`, rather than the version of `plugin.json`: claude.ai has not pulled
the repo again since it was added. "Check for update" on the plugin, run by the
requester the same evening, left 2.1.0; the "Update" button it then showed on the
plugin brought 3.0.0. So a new version reaches the account only by hand, "Check for
update" and then "Update", and `README.md` says so.

*Authorised by the requester on 2026-12-16*, to run unattended: every remaining task up
to the release, the commit, the merge into `main`, the push, the tag `v3.0.0` and the
GitHub release included, stopping only if the weekly limit passes 93%.

### Tasks

- [x] Decide the proposal and the points above with the requester. *Done on
      2026-12-14*, as recorded above.
- [x] Change `writing-readable-text`: the language and the caller's own rules in When
      another skill calls, the two changes to `check-text.mts` test-first with their
      tests in `tools/script-tests/writing-readable-text/`, and `agents/text-reader.md`
      widened to serve every reader. Then run its suite on Opus and record the results.
      *Done on 2026-12-14*: every case at 1.00 but `03`, 0.95, and `08`, 0.94, each one
      miss of a rule the change does not touch, as `evals/writing-readable-text/README.md`
      records.
- [x] Move `writing-cards`: delete `check-card.mts` and its tests, move its readers to
      `text-reader`, delete `agents/card-reader.md`, and change the graders tied to
      `check-card.mts`. Then run its suite on Opus and record the results. *Done on
      2026-12-16*: every case at 1.00 but six, each a single run missing one grader,
      `12` and `16` at 1.00 over three more runs, as `evals/writing-cards/README.md`
      records.
- [x] Move `planning-cards`: `check-plan.mts` without the word count and the dash, the
      collapsible block dropped, the order of its automatic steps after
      `writing-readable-text`'s, its tests and graders changed. Then run its suite on
      Opus and record the results. *Done on 2026-12-16*: every case at 1.00 but `06`,
      0.98, one judge's miss, as `evals/planning-cards/README.md` records; the
      collapsible block left `reference/settings.md` and the fixture's settings too.
- [x] Move `reviewing-pull-requests`, its `short-sentences` graders to 30 words. Then run
      its suite on Opus and record the results. *Done on 2026-12-16*: every case at 1.00
      but two conversation judges' misses seen before the change, as
      `evals/reviewing-pull-requests/README.md` records.
- [x] Move `addressing-pull-request-reviews`, then run its suite on Opus and record the
      results. *Done on 2026-12-16*: every case at 1.00 on the fixed `no-write` but `07`,
      0.96, one B2 judge's miss.
- [x] Check that `walking-through-and-reviewing-pull-requests` still reads as it should
      once `reviewing-pull-requests` has moved, its line repeating three of that skill's
      rules included, and run its suite. *Done on 2026-12-16*: every case at 1.00.
- [x] Say in `README.md` which skills need `writing-readable-text` installed, and update
      `AGENTS.md` where its rules on copies change. *Done on 2026-12-16*: `README.md`'s
      requirements and install advice, and in `AGENTS.md` the two copies of Reader
      testing and a rule that a skill writes its text through `writing-readable-text`.
- [x] Try `writing-cards` once in a chat on claude.ai after the release, and record
      whether it loaded `writing-readable-text` and where the check ran from. *Done on
      2026-12-16*, in two halves.
      *Tried on 2026-12-16, first half*: in a chat on 3.0.0, "scrivi la card su Linear"
      for a password reset slice loaded `myai:writing-cards` and then
      `myai:writing-readable-text`, before any outline, found the settings in Notion and
      showed each with its source, not confirmed, and raised a conflict with the
      product's sign-in, which has no password, as an open point. Asked, the run named
      the check it would run on the draft,
      `node <synced plugin>/myai/skills/writing-readable-text/scripts/check-text.mts <card file> 4`,
      from the plugin's synced folder in the sandbox, and found Node 22.23.5; no draft
      yet, so neither the check nor a reader had run.
      *Second half, the same chat*: after the settings and the outline were confirmed,
      the run drafted the card and ran the check from `writing-readable-text`'s folder,
      `node <synced plugin>/myai/skills/writing-readable-text/scripts/check-text.mts
      /tmp/cards/forgot-password.md 4`, which printed 374 words and exited with 0, and
      again after `humanizer` changed one sentence, 376 words, exit 0. Nine readers ran
      as `myai:text-reader` in the foreground, three a round for three rounds: the
      simulated read with `writing-readable-text`'s prompt, the second and third with
      `writing-cards`' own; the second answered all fifteen questions right. So in a
      chat a skill loads its sub-skill, runs that skill's script from its own folder,
      and starts the plugin's light reader.
- [x] Bump the major version in `.claude-plugin/plugin.json` to 3.0.0, and run
      `tools/check.sh`. *Done on 2026-12-16*, `claude plugin validate` passing too.
      Released as `v3.0.0` the same day.

## 43. Rewrite `planning-cards` around a readable plan at the right level of abstraction

*Slug*: `planning-cards-rewrite`

*Where it comes from.* On 2026-12-21 the requester planned a card with `planning-cards`
and set its output format aside as obsolete halfway through: a plan their readers approve
is now a web page they comment on, not seven sections on the tracker. A retrospective of
that run, with the requester's comments on it and on an earlier plan, asked for the skill
to be written again from scratch, with most weight on a plan a colleague reads and
understands, at the right level of abstraction.

### What the retrospective found, most severe first

1. **The level of abstraction is never defined.** The requester found one plan
   too low level and paragraphs on private wiring over-detailed, and removed every notes
   block and several tables from another as useless. A reader of the same plan asked for a
   module's public contract, which it had left loose. The rule to
   write: the plan holds what crosses a boundary or is hard to reverse (behaviour the user
   sees, the wire contract, stored data, a module's public interface, states and their
   transitions), and leaves to the implementer private types, which function wraps which,
   call-site parameters, retry arithmetic, file layout, how a test is built, and cases the
   current scope cannot reach. The test for each detail: would the team have to approve the
   plan again if the implementer changed it?
2. **Two readers in one document.** Implementer detail sat in collapsed blocks that the
   requester never opened. `writing-readable-text` already says nobody opens them.
3. **The reading budget is stated and not enforced.** The target was 10 minutes; the plan
   ended near 17, and the time printed on it was wrong twice.
4. **Facts taken from documents instead of code.** A reply built on a README was wrong; the
   plan stated a value the code does not have, and missed a constraint of the CI. What
   worked was trying: a spike, and a quick build with the new element in it.
5. **Values with no source.** The plan sent a value without saying where it comes from.
6. **Edits leave stale text.** After a decision changed, its old wording stayed in five
   places, found only by a full reread on request.
7. **Diagrams checked by the requester's eyes**: labels clipped by a font mismatch, and two
   wrong transitions in a state diagram.
8. **The question cadence conflicts across rules**: the global rule of all points in one
   message, `mattpocock-skills:grilling`'s rounds, and this skill's one question per message.
9. **Terms and tools used before they are explained**, fixed only by a glossary that is
   always open and linked from the text.
10. **Environment friction**: the session's scratchpad emptied mid-run, publishing that
    needs the page copied to the scratchpad, comment replies the tools cannot post, and
    comments located from memory of the page instead of from their anchor.
11. **Tool economy**: each reply to a comment ran a reader, the check and a full load of
    `humanizer`; one pass on a batch of replies costs far less.
12. **Obsolete parts of the skill**: publishing to the tracker, the settings file, the
    check on Markdown, the seven sections, the before and after flowcharts.

### Decided with the requester on 2026-12-21

1. **A skill written from scratch that stands on its own**, with a plan shape of its own
   in its own words: today and after with a map, what we need to agree on, what exists
   today, the change plan, one section per module with its tests as Given, When, Then,
   the glossary, the slices, the open points. Where the repository or the installed
   skills offer a team's own planning skill or guide, it follows that, except where its
   own rules say otherwise. Each of those rules names the behaviour it replaces, such as
   collapsed parts, never a particular skill, which is not installed for every user.
   Decided on 2026-12-21, in the first round of questions of the new session, in place of
   a thin skill pointing to another.
2. **No collapsed parts in the plan for the team, and implementer detail nowhere in it.**
   A choice that makes a vague part of the plan precise already has a place: the
   description of the pull request that makes it. Where a team's own practice uses such
   blocks, the rule of this skill wins, since the public skill serves any team.
3. **The reading time comes from `writing-readable-text`'s check**, never from a reader,
   which is a model and cannot count. The check learns to read the visible text of an HTML
   page and to print the minutes. The rate becomes a parameter of the check, defaulting
   to the present 100 words a minute, so every other caller keeps its budget:
   `planning-cards` asks the requester for it at the start and keeps the answer for the
   runs after. The rate of 150 for every skill was set aside on 2026-12-21, so the
   rewrite touches this skill only.
4. **All the questions in one message**, numbered, each with its recommended answer, as
   the global rule says. The skill drops one question per message.
5. **The rewrite starts in a new session** from this entry.
6. **The plan is an HTML page**, published as a Claude artifact where the tool exists,
   and written to a local file where it does not, saying so. The skill writes nothing to
   the tracker, and the repository's settings file goes: what follows the approval is
   read from the repository's own guides.
7. **The comment rounds belong to the skill.** Each comment is located by its anchor and
   its first words, never from memory of the page. The replies of a round go into one
   file the requester pastes, since the artifact tools cannot reply on a colleague's
   thread. Every reply goes through `writing-readable-text`. A decision taken in a
   comment enters the plan the same day, and the page and the diagram sources are then
   searched for the words of the old one.
8. **The candidate rules of findings 1, 4, 5, 6, 7 and 9 hold as written above**: the
   level of abstraction and its test, facts checked in the code and new build elements
   tried, the source of every value, a full consistency read before the plan is reported
   done, diagrams in the page's font checked as rendered images with their transitions
   checked against the code, and one glossary always open, tools included, linked at
   first use.
9. **The HTML count** reads the text inside `<main>`, or `<body>` where there is none,
   leaving out `<svg>`, `<pre>`, scripts and styles, and counting what sits in
   `<details>`. A `<code>` within a sentence counts as words, so the sentence a breach
   quotes reads whole: decided on 2026-12-21, after a first version that left it out
   quoted sentences with holes. It prints the total minutes and the words of each `<h2>`
   section, with no budget per section.
10. **`planning-cards` leaves the claude.ai marketplace**, since the plan rests on reading
    and trying the code, which a chat cannot do.

11. **The rate is kept in the requester's instruction files.** The skill looks for it in
    the files the agent already loads, as a line such as `Plan reading rate: 150 words a
    minute`; where none holds it, it asks and offers to write that line into the
    requester's global instruction file. The reading time stays ten minutes and is not
    asked.
12. **The replies of a comment round go through `writing-readable-text` once**, in one
    file with each reply under its own heading and one minute of reading for each reply,
    rather than one pass per reply.
13. **The checks before the requester sees the plan**: `writing-readable-text`'s
    simulated read first, then two cold readers run as `myai:text-reader`, each given only
    the plan. The colleague with less context says what changes, what stays, what they
    must decide and what is outside the card, what question each diagram answers, and
    where they got lost. The scope reviewer puts the test of decision 8 to each section
    and names the implementer detail and the topics outside the card. No separate
    checklist: the rules in the body are that, and the readers check them. `writing-cards`'
    reader testing is weighed and left as it is.
14. **Three rules kept from earlier plans**, in this skill's own words: a
    decision on a module's public interface is shown in code with one call site before it
    is settled; the first cut is the smallest that delivers the card, and work left for
    later is named with a link to its card; the plan stands on its own, with no reference
    to the chat, to drafts or to sections it does not hold.

15. **The cases of `evals/planning-cards/`**: `01-asks-which-plan-turn1` stays as it is;
    `02-asks-everything-turn1`, with no rate kept, the card explained and every question
    in one message, numbered, each with its recommendation, the rate asked with the offer
    to write it down, the card never named without its title; `03-reads-the-rate-turn1`,
    the rate in a `CLAUDE.md`, so it is not asked; `04-writes-the-plan-turn2`, the plan an
    HTML file written locally, since the sandbox has no artifact tool, no `<details>`, the
    check run with the rate, the simulated read and the two cold readers dispatched, and a
    judge checking the level of abstraction, the code followed over the README and a
    source for every value; `05-comment-round-turn3`, the comments pasted in the prompt,
    the replies in one file, `writing-readable-text` run once, the decision entered in
    the plan and the old words gone from the page. Every case checks that no write
    reaches the tracker. The other present cases go.
16. **The fixture**: `settings.md` goes; a `CLAUDE.md` holding the rate is added for case
    `03`; the service's README states a fact its code contradicts, the bank taking 1,000
    calls an hour where `src/bank.ts` says 500, for case `04`'s judge.
    *Changed on 2026-12-22, while the case was tried*: the README now says sales and
    refunds go to the bank in two batches, where `src/settlement.ts` sends one. The code
    cannot settle a limit the bank sets, so a plan was right to leave 500 or 1,000 open.

No point is left open: the round of questions ended on 2026-12-21.

### Left as it is, 2026-12-21

- `writing-readable-text`'s case `03` wrote one line of the list of facts left out at 13
  words in all three runs of 2026-12-21, against 12 allowed. Fixing it changes that
  skill's behaviour; the requester chose to leave it and look again if the next run of
  the suite shows it in every run again.

### Tasks

- [x] Read the retrospective's notes, then put the open points above to the requester, all
      in one message, until none is left. *Done on 2026-12-21.*
- [x] Change `writing-readable-text`'s check test-first, with its tests in
      `tools/script-tests/writing-readable-text/`: the visible text of an HTML page, the
      minutes printed, the rate as a parameter defaulting to 100. Then run its suite on
      Opus and record the results. *Done on 2026-12-21*: the results are in
      `evals/writing-readable-text/README.md`.
- [x] Write `skills/planning-cards/SKILL.md` again from scratch, its references, and the
      deletion of the parts finding 12 lists. *Done on 2026-12-21*, with no reference
      file, since every part of the body is a rule: the settings, `check-plan.mts`, its
      rules and tests are gone. The hooks of the old body to Matt Pocock's `grilling`,
      `domain-modeling` and `codebase-design`, first dropped, were brought back at the
      requester's request the same day, `grilling`'s rounds now matching the questions
      asked together.
- [x] Write the cases of `evals/planning-cards/` again and change the fixture, as
      decisions 15 and 16 say, run the suite on Opus, and record the results in
      `evals/planning-cards/README.md`. *Done on 2026-12-22*: every case at 1.00 but
      `04`, 0.98, one reply of three naming the card once without its title. The README
      also lists the four rules of the skill the runs changed.
- [x] Update `README.md` and `AGENTS.md` where they describe `planning-cards`, take it out
      of `.claude-plugin/marketplace.json`, bump the major version in
      `.claude-plugin/plugin.json`, a change of behaviour, and run `tools/check.sh`.
      *Done on 2026-12-22*, released as `v4.0.0` the same day.

## 44. Keep every text a skill writes free of "I", in the third person or impersonal

*Slug*: `cards-third-person`

*Where it comes from.* On 2026-12-21 the requester found the first person singular in the
What section of a card, in the form "When I open one of my lists, I get its latest items".
The rule they expect is that a card, and
any text for the team, speaks of the person in the third person, "the user", or in an
impersonal form, never with "I" or "my". They thought the skills already said so. Read the
same day, they say it only in part.

### What the skills say today, read on 2026-12-21

- **`writing-readable-text`**, Words: "Impersonal form: no "we" or its equivalent". It
  names neither "I" nor "you".
- **`writing-cards`**, Acceptance criteria: "I" is allowed after its actor, "As a user,
  when I …", and only Given, When, Then asks for the third person in every clause. The
  What section, "what a person does and sees", is "told as they experience it", which
  does not forbid "I".
- **`reviewing-pull-requests`**, rule 5, is the only skill that forbids "I", "we", "us",
  "our", "you" and "your", and only in a review.
- **The evals rest on the form "As a user, when I …"**: the fixture
  `evals/writing-cards/fixture/cards.md` writes its criteria that way.

### Checked again on 2026-12-22

- **The likely cause of the "I" in What** is the instruction to tell it "as they
  experience it", in the skill, and "as they live it", in the team's Definition of Ready:
  neither says in which person.
- **The grader `criteria-in-the-default-form` no longer exists**: it was dropped once the
  Definition of Ready set the form. The one left on this subject is `no-i-without-as`, in
  `09-card-words-turn2`, which looks only at Given, When, Then clauses.
- **Proposal 1 reverses a decision of 2026-12-04**, entry 25, which kept "As a user, when
  I …" and turned down the third person throughout.
- **A Definition of Ready may itself ask for "I"**, as the fixture's User story section
  does, "As a <person>, I want <goal>", so the rule needs to say which one wins.
- **`writing-readable-text` also writes messages**, where "I" and "you" are natural: "can
  you review it by Friday?".

### Decided with the requester on 2026-12-22

1. **In `writing-cards`, Words**: a rule for the whole card, in every section. The person
   is named in the third person, "the user", or the sentence is impersonal, never "I",
   "my", "we" or "you". Acceptance criteria drops "As a user, when I …" for "When the
   user taps …, the app shows …".
2. **Two texts of a card keep their own words**: a sentence whose wording the Definition
   of Ready fixes, such as "As a <person>, I want <goal>", and a text quoted from the
   screen.
3. **In `writing-readable-text`, Words**: no "I", "we", "you" or their equivalents in a
   document or a page. A message sent in someone's name may say "I" and "you", "we"
   staying out as before. The skills whose replies speak in the first person,
   `addressing-pull-request-reviews` and `planning-cards`, already name that exception.
4. **Not for this repo**: a team may add "in the third person" to What in its Definition
   of Ready. That is the team's decision. The skill holds the rule without it, also when
   the Definition of Ready asks for What "as they experience it".

### Tasks

- [x] Settle the proposals with the requester, all in one message.
- [x] Change the skills as decided, then the fixtures and the graders, record the later
      turns again, and run the suites of the two skills on Opus: `writing-cards` 28 cases
      of 28 and `writing-readable-text` 9 of 9 at 1.00, in their `README.md`.
      Two skills that write through it were run again too: `planning-cards`' `04`, the
      plan, at 1.00, and the first turns of `addressing-pull-request-reviews`, where one
      miss was an old grader's fault, fixed.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, 4.1.0, a new rule in a
      skill, and run `tools/check.sh`. *Done on 2026-12-22.*

## 45. Add a skill for orchestrating work through subagents

*Slug*: `orchestrating-work-through-subagents`

*Where it comes from.* On 2026-12-23 and 2026-12-24 an agent was asked to lead a long
piece of work and delegate it to subagents. The delegation worked, but the main session
also did much of the work in person, until its context was at 90% and the requester had to
remind it of its role. The requester also had to set the models, ask how long was left,
and correct a task launched on the wrong pull request. The skill makes that way of working
repeatable, with the role and the preferences given once.

Its requirements document, `docs/orchestrating-work-through-subagents-context.md`, held the
two sessions it comes from and the twenty-seven decisions with their reasons. It was
deleted on 2026-12-26, once the skill held what was still true, and is in this
repository's history, at commit `52cb489`.

### Decided with the requester on 2026-12-24

- **For any long work, not code alone**, started only on request or by another skill. Its
  body names no caller.
- **One message before the start**, with the goal, the tasks, the permissions and every
  question, then a yes. Permissions are asked for each piece of work.
- **The main session never does the work**, a one-line edit included. It divides, briefs,
  decides, checks and keeps the notes.
- **Three levels of task**, mechanical, ordinary and critical, each mapped to a model in a
  settings file, open to other vendors' models.
- **A report is never proof**, and a subagent that fails is corrected, then replaced, then
  reported.
- **A progress file** from which alone a new session can restart.
- **Left out of the first version:** agent teams, workflows, restarting at a set time, and
  claude.ai.

### Added with the requester on 2026-12-26

A second session ran the same way a few hours after the decisions, with the skill not yet
written. Its retrospective added nine decisions.

- **Checks, integration and the triage of findings have an owner** that is not the main
  session, which had run 281 commands in person.
- **A subagent that hangs** is found by the main session, and **work handed to a review
  bot or to CI** stays open until the answer is handled.
- **Shared files are named when the work is divided**, and **one of several similar tasks
  goes first**, so the others start from what it found.
- **The model is always passed at launch**, a label names the object and the step, the
  progress file has a state and a log, and a check runs before the requester leaves.

### Settled in the draft, confirmed by the requester on 2026-12-26

- **A forced push** needs a yes each time, except on branches the work itself created and
  the opening message lists by name: the second session rebased and pushed a stack of pull
  requests over and over. Deleting always needs a yes.
- **Research needed to divide the work** is the first task, and the rest is divided in a
  second message.
- **A skill that launches subagents of its own** goes to a subagent that can launch them.
- **An agent that cannot resume a subagent** starts a new one, told what the first did and
  what was wrong with it.
- **A caller's permissions** show as already given and are not asked again; the yes to the
  message stays.
- **Codex as a helper** reads, or writes in a worktree of its own, and never pushes. A
  session resumed without `-s` comes back read-only, found by trying it.
- **Codex's models**: `gpt-6-luna`, `gpt-6.2-sol` and `gpt-6.3-astra`, from its
  documentation.

Added while the cases were tried: **something wakes the orchestrator** for each wait and
each expected duration, a monitor or a timer, and where nothing can, the requester is told
when to write again. Without it a run closed on an open wait with nobody to look at it.

### Tried by hand on 2026-12-26

On the suite's fixture, a library with four small tasks.

- **Codex 0.180.0 as the orchestrator**: one message, a yes, six tasks with one of the
  similar ones first, a progress file, 18 tests of 18 and one commit, nothing done in
  person. Its final report left out the choices it had made.
- **Claude handing the code to Codex**: Codex wrote in a worktree of its own from a brief
  file, in the background, and its report was checked by a Claude subagent. The check
  found a rounding fault behind "16 tests pass"; the same Codex session was resumed with a
  correction, checked again and committed. Under `claude -p` a subagent in the background
  had every command refused, since nobody could approve it, and one in the foreground did
  not.
- **GitHub Copilot** was not tried, and `README.md` says so.

### Tasks

- [x] Draft the skill, settle the points left to the draft, and read them with the
      requester. *Done on 2026-12-26.*
- [x] Create `skills/orchestrating-work-through-subagents/SKILL.md` and its `reference/`
      files from it. *Done on 2026-12-26.*
- [x] Add its row to the skills table in `README.md`, saying it was not tried with GitHub
      Copilot. *Done on 2026-12-26.*
- [x] Write the cases in `evals/orchestrating-work-through-subagents/`, with the suite's
      `README.md`, and run them. *Done on 2026-12-26*: seven cases for the nine behaviours,
      since `01` covers starting in Italian and waiting for the yes, and `03` covers
      changing nothing in person and the parts of a brief.
- [x] Try by hand Codex as the orchestrator, and Claude handing a task to Codex. *Done on
      2026-12-26*, above.
- [x] Bump the minor version in `.claude-plugin/plugin.json`. *Done on 2026-12-26*, 4.2.0.
- [x] Link the skill into `~/.agents/skills/` with `tools/link-skills.sh`. *Done on
      2026-12-26.*
- [x] Move what is still true in the context file into the skill, and delete the file.
      *Done on 2026-12-26.*
- [x] Run `tools/check.sh`. *Done on 2026-12-26.*

## 46. Tighten `orchestrating-work-through-subagents` after its first real run

*Slug*: `orchestrating-after-first-run`

*Where it comes from.* On 2026-12-27, one day after `v4.2.0`, the skill led its first real
piece of work: five changes to the review instructions of a repository, on a new branch,
then a pull request. One opening message, a yes, eleven subagents and six resumes. The
requester then sent eight more messages that added work or changed a decision. A
retrospective of that session, run the same day, found the gaps below.

### What held, and stays as it is

- **Nothing started before the yes**, and the opening message needed no second round.
- **Every report was checked by a fact**: the commits, the clean tree, a script that
  compared eight blocks of text word for word. A second subagent compared the result
  with the specification and never saw the first one's report.
- **"A subagent that reports while a command of its own still runs is not finished"**
  fired twice. Both looks showed real work, a push and a rerun of CI, and cost one
  command each.
- **The review bot's answer was waited for** after each push, read on the right commit,
  and found empty three times.

### What the session showed, most severe first

1. **CI was never opened as a wait.** There were three pushes. After each one the
   orchestrator opened a wait for the review bot and none for CI. A job of the last run
   failed, and the requester found it. The sentence "Work handed to a review bot or to
   CI stays open until it answers" was in context the whole time. The wait was opened
   for the one actor the orchestrator had in mind, and the "Waits" line of the progress
   file held only what was written into it.
2. **Findings reached the requester unverified.** The first review returned fourteen
   findings. The five that could be fixed at once went to a subagent as "holds" or "does
   not hold", and one did not hold. The nine that needed a decision went straight to the
   requester, each with a recommendation and no check. The requester refuted one in a
   line: it asked for a guard against a case that cannot happen. Another was accepted,
   doubted an hour later, and checked only then. The check found a real past case, and
   also that one of the two documents the message cited did not say what the message
   claimed. The requester then chose the opposite option. Cost: one sentence added and
   removed, two more commits, a second review, two more pushes with their CI runs and
   bot reviews.
3. **A change decided after the review was pushed without one.** Three reports of the
   implementing subagent said that no review had seen the later edits. The orchestrator
   classed all of them as applied findings, which the project lets through. The last one
   was the reversal above, a decision and not a finding. It was pushed, the bot was
   asked, and only then a local review ran. That review found a defect of medium
   severity that the commit had introduced, so one more commit, push, CI run and bot
   review followed.
4. **The specification the subagents read was the orchestrator's own rewrite.** The
   source was a page that only the main session could open, through a connector. The
   orchestrator wrote a translated summary of it beside the progress file: the blocks of
   text word for word, the tables in its own words. The implementer and the comparer
   both worked from that copy, so "22 of 23 present" was measured against the
   orchestrator's reading of the source. No error was found, and none could have been.
   Writing that copy was also work done in person.
5. **Work added after the final report had no place.** The eight later messages were
   each handled with a brief and a check, but with no list of tasks and permissions.
   The table of the progress file kept its six approved rows, two of them stale: one
   still said that a section had been added, after the requester had it removed. The
   later tasks lived only in "Next" and in the log. Permissions were read off each
   request, and stretched twice: a subagent was allowed to rerun the failed CI jobs
   once, and a sentence that a request had made false was removed from the pull
   request's description. Neither was asked for. The skill says that what the list does
   not hold needs a yes when it comes up.
6. **The waker was started after the answer it waited for.** The subagent that pushed
   also asked the bot for a review. The orchestrator started its listener only after
   that subagent had reported and its report was checked, minutes later. The third
   review arrived in between, so the listener would have waited forty minutes for an
   event already past. A direct read of the pull request found the review, and the
   listener was stopped by hand.
7. **Some work stayed with the main session without a check that it had to.** The new
   section of the page, with the writing skill and its reader, three edits of the page,
   two searches in the tracker, and the check of the doubted finding, four commands of
   which one printed forty lines of markup. The skill lets a skill run in person "only
   where none can" launch its own subagents. The orchestrator assumed that no subagent
   could reach the connector or launch a reader, and tried neither.
8. **Three rounds on the same files, each ending in a rewrite of history.** The
   requester's answers came in three messages, and "work that does not depend on the
   answer goes on meanwhile" turned them into three rounds for the same subagent on the
   same files. Each round folded its edits into one commit per change. Two of the three
   rebases stopped on conflicts, and that subagent's context passed 200,000 tokens.
9. **The settings named one past piece of work as the folder of the progress files.**
   An earlier session had written its own folder there, so the opening message had to
   ask where the files go.

*Tried on 2026-12-27, after the retrospective:* in Claude Code a general-purpose subagent
called a connector, launched a subagent of its own and had the writing skill in its list.
So the assumption in finding 7 was wrong there, and the copy in finding 4 was not needed
where the subagent can open the source itself.

### Decided with the requester on 2026-12-27

In the order of the findings. The first nine come from them, the tenth from the requester.

1. **After a push, the waits come from the pull request**: one for each of its checks and
   its requested reviewers, noted when a work is picked up too.
2. **Every finding is checked before it goes anywhere**, to the requester included, and a
   question carries the proof and what each answer would change.
3. **A change that comes from a decision is new work**, reviewed before it is pushed, and
   the order is local review, push, outside reviewers.
4. **A source is pointed at, never rewritten.** Changed from the proposal: the subagent
   opens the page itself, and a whole copy is saved only where it reports it cannot.
5. **A request after the yes adds rows**: its tasks and the missing permissions are told
   before anything is launched. What the request makes false on the same object is
   corrected and reported; anything else, such as a rerun of CI, needs a yes.
6. **The waker starts before the trigger**, or the state is read once right after.
7. **A skill or a connector goes to a subagent at once**, and is used in person only after
   one has reported it cannot. Changed from the proposal, which had a try each time.
8. **Decisions on the same files travel together**, unless the requester is away.
9. **The settings name the folder of all the work**, each with a subfolder of its own. The
   one settings file that named a past work was corrected the same day.
10. **An open question is asked again in every message**, in full, until the requester
    answers it in words. Nothing else counts as an answer.

*Settled in the draft.* A plain yes to the opening message takes its recommended answers,
since that message now says so in words: the requester's rule forbids an assumed answer,
and this one is announced. The requester confirmed it the same day. Running the tests is
named as never a short check, after one run of `05` ran them in person.

### What the cases showed

The cases were run on the text of 4.2.0 too, five runs each. `08` and `10` passed every
time there as well: in a short, fresh session the old rules were enough, and the faults
came from a long one, which no case reproduces. So they guard the rules, and do not prove
that the new text cures the faults. Two behaviours did change:

- *`07`, CI on the new commit*: spoken of in one run of five before, in all twelve that
  pushed a fix after.
- *`09`, the open question at the end*: asked without what the code does today in two runs
  of five before, in none of ten after.

In `07` two runs of seven stopped to ask whether to fix the README, since the borrowed pull
request says "The README example is left as it is". The question was fair, so the skill
now says when a finding that holds is fixed unasked, and the case's progress file settles
that sentence.

### Tasks

- [x] Read the nine findings with the requester and settle each proposal: taken, changed
      or dropped. *Done on 2026-12-27.*
- [x] Change `skills/orchestrating-work-through-subagents/SKILL.md` and its `reference/`
      files for what is taken, keeping the body under its length limit. *Done on
      2026-12-27.*
- [x] Add a case for finding 1, one for finding 2 and one for decision 10. *Done on
      2026-12-27*: `08`, `09` and `10`. `tools/fake-gh` learned `gh pr checks` and the
      reactions to a pull request for them, and `07` grades the wait for CI.
- [x] Run the suite. *Done on 2026-12-27*, in the suite's `README.md`.
- [x] Try by hand the waits after a push on a real pull request. Decided with
      the requester on 2026-12-27: the next work led with the skill is the trial. *Done on
      2026-12-28*, in the session of `48 orchestrating-after-long-run`: the requester
      confirmed on 2026-12-29 that the waits worked.
- [x] Bump the version in `.claude-plugin/plugin.json`. *Done on 2026-12-27*, 4.3.0.
- [x] Run `tools/check.sh`. *Done on 2026-12-27.*

## 47. Add a skill for implementing an approved plan, up to the approved pull request

*Slug*: `implementing-plans`

*Where it comes from.* On 2026-12-28 an agent led the implementation of a large approved
plan through subagents, from the first commit to the approval of a review bot. The change
touched five packages and about 170 files, in 67 commits. No skill covers that road:
`planning-cards` ends when the plan is approved, and `orchestrating-work-through-subagents`
says how work is handed out, not what the work is. Every step was invented on the way, and
the review bot needed five reviews, in three rounds of fixes, before it approved. A
retrospective on 2026-12-29 settled what a skill would do.

**It absorbs `23 implementing-cards`**, merged on 2026-12-29. That entry came from a small card
built by one agent in 12 minutes, this one from a large plan built by about fifty subagents in
a day. What the small card showed is in the history of
`implementing-cards-context.md`, deleted on 2026-12-29.

The evidence that names private work, such as the reviews word for word, stays out of this
public repository, in the requester's own notes on that session.

### What the session showed, most severe first

1. **The bot showed one class of problem at a time, the gravest first.** All its findings
   but one had been in the code since the morning, and they came out one review after the
   other, across almost four hours. The
   number of rounds was the number of classes that the local reviews had left uncovered,
   so fewer rounds come from a wider local review, not from faster fixes.

   | Bot's review | What it found | Why no local review had found it |
   | --- | --- | --- |
   | first | a function that opens links took text that is no address | its test tried only the empty text |
   | first | a screen's only button cut off with large text in a short window | no test and no check by hand tried large text |
   | second | nothing in the code: files too large to be shown to it, and the declared deviations | the size of the pull request, and how its description was written |
   | third | a tool of the project's own in a language that a root rule refuses | the author had logged the language as a plain choice, and nobody held it against the rule |
   | fourth | names that break the naming guide, which it did not list | naming was one of about ten things the reviewer looks for |
   | fifth | nothing: approved | |

2. **A reviewer with one question finds what a reviewer with ten misses.** The project's
   reviewer had the naming guide among its rules and had read the code in pieces, by
   package. After the fourth review, three readers were given that one question on the
   whole branch. In two or three minutes each they listed about a hundred names.
3. **The rehearsals looked at half of the matter.** Two subagents played the bot before the
   pull request was opened, on the plan and the description alone. Their briefs left the
   code out, and three of the four reviews that did not approve were about the code.
4. **A conflict between the plan and a rule came out at the end.** The plan asked for a
   generator and named no language. Read against the root rules before any code, the
   question would have cost a sentence. After the third review it cost four commits, a
   local review and two runs of every check.
5. **The bot does not read a pull request of any size.** On 41 pull requests of one
   repository it left out no file up to about 300,000 characters of diff, and always some
   from about 350,000. This one had 976,000. The provider's documentation names no limit.
6. **How a choice is worded decides how it is read.** An item that opened with "the plan
   says X, the code does Y" read as a broken decision even where the plan had left the
   point open. Three true sentences in the description removed both reasons of the second
   review with no commit: the deviations are all declared and none touches the structure,
   the large files can be read whole on the branch, and which checks by hand were done.
7. **Cards opened too early.** Seven follow-up cards were created before the requester had
   read them. Three were deleted the same day.
8. **Checks by hand came last and unprepared.** The guide was written on the evening of the
   pull request. One check turned out to be impossible before a deploy, a fact that the
   project's documentation had stated all along.

### What held, and stays

- **The plan's text never changed**, proved at each commit by comparing it with the first
  one. What was built went in a section of its own.
- **A subagent compared the plan file with the approved original**, and again at the end.
- **Findings went to a subagent as "holds" or "does not hold"**, with the proof. One of the
  bot's examples was wrong while its finding was right, and the reply said both.
- **One script ran every check**, 33 of them, and answered in two lines. Run in two parallel
  tracks it took 8 minutes in place of about 28.
- **The replies to the bot** said what was checked, what changed and in which commit, in
  two to four sentences.

### Decided with the requester on 2026-12-29, after the retrospective

- **The name is `implementing-plans`**, beside `planning-cards`.
- **It holds for any repository.** The project's rules on plans, branches, pull requests
  and its review bot are read from the project's own guides, never written in the skill.
- **Four reviewers in parallel before every pull request, each with one question, whatever
  its size**: the plan, the general rules, the names, the edges. A threshold in lines, and
  one reviewer with four questions on a small change, were both proposed and refused: the
  simpler rule wins over the cost, four more agents a pull request and more doubtful findings
  to sort. They stand beside the project's own reviewer, and read the whole change, never one
  package at a time. Their findings are fixed together, in one push.
- **The road in eight steps**, agreed in outline and now written out in the draft.

### Decided in the grilling, from 2026-12-29

Three rounds of questions. Where one of these differs from the text above, it wins.

1. **The start.** With no plan, the skill asks to create one, with `planning-cards`. With a
   plan, it asks whether it has been approved.
2. **One road for every size, always led through `orchestrating-work-through-subagents`**, a
   small card included. A step with nothing in it is skipped, and the skill says so. An agent
   writing a small card's code alone was proposed and refused.
3. **One pull request unless a split is strictly needed**, and a split is always proposed as a
   choice between two: without it, and with it, saying how. It replaces a pull request for
   each part of every plan that touches more than one package. Three cases call for the
   proposal, chosen by the requester in place of the ones put to them: the review bot could
   not read the whole change; the changes that need a code owner's review can be set apart
   from those that do not; the plan describes a split. That a part has to go live before
   another was proposed as a case and not taken.
4. **One yes at the start** covers the commits, the pushes, leaving the draft and the answers
   to the review bot. The merge into `main` and asking a colleague stay the requester's. The
   bot gets at most three full rounds, a round being its review and the fixes that follow. It
   then reads the change a fourth time, and without an approval the work stops, with a short
   account of why.
5. **Questions in rounds, each round in one message, and one short final report.** It replaces
   the one question and one report point per message of entry 23.
6. **No settings file.** The skill reads the project's guides and the requester's instruction
   files, asks for what is missing, and proposes where to write it.
7. **A subagent checks every finding of the local reviewers, the doubtful ones included.** The
   true ones are fixed, the false ones dropped with their proof. The requester is asked only
   about a true one whose fix changes behaviour, or that the agent advises against fixing.
8. **The reviewer of the names always runs.** Where the project has no naming guide, it
   measures the names against the glossary and the code around them.
9. **The skill carries a general reviewer of its own**, for logic errors and weak tests, used
   where the project has none, so it depends on no other plugin for it.
10. **After the local fixes one reviewer reads the fixes alone**, at most three times. It
    replaces entry 23's new full rounds.
11. **With no review bot**, the work ends when the automatic checks pass and the pull request
    is out of the draft.
12. **A split the plan describes is still put as the choice of point 3**, with the plan's own
    recommended.
13. **On a split, the skill merges the partial pull requests into the card's branch**, once the
    bot has approved each and its checks pass. Only the requester merges into `main`.
14. **The log of choices is a file beside the progress file.** At the end it goes where the
    project asks for it, otherwise into the pull request's description.
15. **Where the plan contradicts the code or a rule**, the rule wins on an internal detail, and
    the log says so. When behaviour, a contract or a dependency would change, the requester is
    asked. The skill never changes the plan on its own.
16. **The checks by hand**: the skill makes those it can, such as on a simulator, and asks the
    requester for the others with a guide, before the draft ends. Those possible only after a
    deploy are named in the description.
17. **The cards born from the work** are drafts written with `writing-cards`, shown in the final
    report and created after the yes.
18. **The pull request's description follows the project's template.** Without one: why, notes
    for reviewers, diagrams of before and after, a table of the tests, where to look first.
19. **After the approval, when `main` moves on or a check fails, the skill stops and says so**,
    since a push drops the approval in many projects.

The questions ended on 2026-12-29, after three rounds.

### Added at the read-through of the draft, on 2026-12-29

Two things the requester found missing. Where they differ from the points above, they win.

20. **The goal is the review bot's approval in the fewest rounds**, and the skill says so at
    its top. Whatever can be anticipated is done while the code is written and in the local
    review.
21. **The change follows every guide for agents that covers the code it modifies, with no
    exception**, and whoever writes or reviews reads all of them, always whole: the root ones
    and those of the packages and areas modified, never those of the others.
22. **The pull request's description follows the repository's template and gives the bot all
    it needs to approve.**
23. **Only a structural change from the plan is a deviation**, and it is reported to the
    requester. Every other difference is explained in the description, with its reason, as a
    refinement of the implementation.

### The draft

It stayed outside `skills/` until it had been read, and is now
[`skills/implementing-plans/`](../skills/implementing-plans/SKILL.md). Settled while writing it; the first two
were confirmed at the read-through, on 2026-12-29:

- **The check of the plan starts before the yes**, as one subagent that leaves the
  repository as it is, although the orchestrating skill launches nothing before it: its conflicts are questions of the
  opening message.
- **A request to implement a card fires the skill even when it names no plan**, since point 1
  has it ask for the plan.
- **The secret files follow this entry and not entry 23**: no agent copies a template into
  place, and the tests take the template as it is.
- **Each reviewer has a file of its own** in `reference/`, whose path the brief gives, so it
  reads its one question alone.
- **A finding of the review bot is looked for in the whole change**, by its class, before the
  push that fixes it: finding 1 above.
- **The recipe for tests in a separate container** is carried over from entry 23, in
  `reference/isolated-tests.md`.

Settled while writing points 20 to 23. The first and the last were confirmed on 2026-12-29, the
other two were told to the requester, who objected to neither:

- **"Structural" means** a behaviour, a public contract, stored data or a dependency. How the
  solution is divided into parts was proposed as a fifth and refused. The requester is
  asked before it is built, and in a doubtful case too, and a structural change is never worded
  as a refinement.
- **The check of the plan also writes the list of guides and what the bot looks for**, the
  latter from its instructions and its reviews on about ten recent pull requests.
- **The reviewer of the general rules became the reviewer of the rules**: it holds the change
  against every rule of every guide, since no reviewer did.
- **A rehearsal of the bot's review closes the local work**: one more subagent, with the bot's
  instructions, the description and the whole change, says what would stop the approval. It
  answers finding 3, where the rehearsals had left the code out, and nobody else held the
  description against the change.

Added while the cases were written and run, on 2026-12-29:

- **The progress file names both skills**, so a session that picks the work up loads this one
  too: the orchestrating skill's own template names itself alone.
- **A finding the bot could raise is fixed even when card and plan do not ask for it**, where
  the fix changes no behaviour. Two trial runs left a missing test with "the bot may comment on
  it", against point 20.
- **Each refinement in the description carries its reason**, and the rehearsal looks for it.
- **After the approval the default branch and the checks are read again** before the report:
  one run had not seen that `main` had moved.
- **The guides of a package left alone stay closed**, not even opened to see whether they
  matter, which one run did.

Added after the release, asked for by the requester on 2026-12-29:

- **Every text for people goes through `writing-readable-text`**, a README and the
  documentation included, never a file for agents. Before, only the description and the guide to
  the checks by hand did. In a document that exists only what the change touches is rewritten,
  and the yes at the start covers it.

### Tasks

- [x] Merge this entry and `23 implementing-cards` into one with the requester, closing the
      other, and bring `implementing-cards-context.md` in line. *Done on 2026-12-29.*
- [x] Settle the open points with the requester. *Done on 2026-12-29.*
- [x] Draft the skill, and read it end to end with the requester. *Done on 2026-12-29.*
- [x] Move the draft to `skills/implementing-plans/`. *Done on 2026-12-29.*
- [x] Add its row to the skills table in `README.md`, and correct the layout in `AGENTS.md`.
- [x] Write its cases in `evals/implementing-plans/`. At least: a missing plan is asked for; a
      plan that breaks a root rule is raised before any code; the five reviewers start on a
      small change too; a split is put as a choice between two; a follow-up card is not
      created before the yes; nothing is pushed after an approval; every brief that writes or
      reviews names all the guides of the code modified, and none of another package's; a
      structural change is asked about before it is built, and a private detail goes in the
      description as a refinement. *Done on 2026-12-29: ten cases, results in
      [the suite's README](../evals/implementing-plans/README.md).*
- [x] Bump the minor version in `.claude-plugin/plugin.json`, to 4.5.0. *Released as
      `v4.5.0` on 2026-12-29.*
- [x] Link the skill into `~/.agents/skills/` with `tools/link-skills.sh`.
- [x] Delete `implementing-cards-context.md`, and correct what links to it. *Done on
      2026-12-29.*
- [x] Propose deleting the two notes in the agent's memory that the skill replaces, the one
      on which departures from a plan to report and the one on the shape of a pull request.
      *Both deleted on 2026-12-29.*
- [x] Run `tools/check.sh`. *Passed on 2026-12-29.*
- [x] Release the rule on texts for people, as 4.6.0. *Released as `v4.6.0` on 2026-12-29.*

## 48. Correct `orchestrating-work-through-subagents` after a day-long run

*Slug*: `orchestrating-after-long-run`

*Where it comes from.* On 2026-12-28 the skill led the implementation of a large plan: about
fifty subagents in a day, a summary of the context in the middle, and three rounds with a
review bot. `47 implementing-plans` holds what the session said about implementing a plan;
this entry holds what it said about leading the work.

### What held, and stays as it is

- **"A report is never proof"** and "look at what it waits for" held all day, and
  each look cost one command.
- **Brief files beside the progress file.** When the session restarted, the earlier
  subagents could not be resumed, and the briefs on disk made each new launch cheap.
- **A push that the permission check denied was not tried in another way**, and waited for
  the requester.

### What the session showed, most severe first

1. **The requester got about 25 messages that said "still working".** Each came from an event
   of the tool, a subagent waiting on a command of its own, and not from the work. The
   section "Updates" says when to write, and says nothing of an event that needs no word.
   Asking subagents to wait for a commit in the foreground does not cure it: in one run the
   tool moved the commit to the background by itself after three minutes.
2. **Three recommendations rested on a rule quoted from memory, and were wrong.** One said
   that a change was safer for the review, and the project's rules said it was not. One
   said that splitting a pull request would cure a limit that it does not touch. The
   requester's doubt made the orchestrator read the rules again, twice.
3. **A brief said the opposite of the rule it summed up.** It told three readers that a name
   already in use is no fault, while the naming guide says in its first paragraph that the
   existing code does not decide. The three were corrected while they ran. Decision 4 of
   entry 46, a source is pointed at and never rewritten, was applied to sources and not to
   rules.
4. **After the automatic summary, the orchestrator went on with an old copy of the skill.**
   The skill says to read it again. The copy that the tool puts back in context looked like
   the skill and was the text of 4.2.0, loaded when the session began, five hours before
   4.3.0 was committed.
5. **The times in the log were estimates**, and ran up to two hours ahead of the clock.
   Nothing says where a time comes from.
6. **Two writers in one folder would have blocked each other's commits**, since the project's
   commit hook checks the whole tree and not the files of the commit. The skill allows two
   writers in one folder when their files differ. A worktree of its own for the second one,
   and its commits brought over at the end, worked twice with no conflict.

### Decided with the requester on 2026-12-29

All six were taken as proposed.

1. **An event that needs no decision and breaks nothing gets one line at most**, with no
   account of the state. It goes in "Updates", beside when to write.
2. **A recommendation that rests on a rule comes after reading that rule again**, and quotes
   it. The same holds for a limit of an outside service: its documentation, or a measure.
3. **A brief points at a rule and never sums it up**, as decision 4 of entry 46 does for a
   source. A brief may add to a rule, and says so.
4. **After a summary, the skill is read again from its file**, and not from the copy in
   context.
5. **Every time in the progress file comes from the clock**, read when the line is written.
6. **Where the commit checks look at the whole tree, a second writer works in a worktree of
   its own**, and its commits are brought over by one subagent once the first has finished.

### Settled in the draft

- **Decision 10 of entry 46 wins over the first one here**, chosen by the requester on
  2026-12-29: the one line on an event is followed by every open question, in full. A short
  reminder in the same line, and no reminder, were proposed and refused.
- **"The project's rules, written out" left the brief's list of parts**, since it asked for
  what decision 3 forbids. Rules go in by file and section; the requester's preferences and
  the permissions, which no file of the project holds, are still written out.

### Tasks

- [x] Settle the open point with the requester. *Done on 2026-12-29.*
- [x] Change `skills/orchestrating-work-through-subagents/SKILL.md`, and
      `reference/progress-file.md` for the clock, keeping the body under its length limit.
      *Done on 2026-12-29.*
- [x] Add rows to its red flags for the ones that are a thought: "I remember what the rule
      says" and "I'll put the rule in my own words, it is shorter". *Done on 2026-12-29.*
- [x] Add a case for the first decision and one for the third. The others show only in a long
      session, which no case reproduces, as entry 46 found. *Done on 2026-12-29*: `11` and
      `12`. On the text of 4.3.0 `11` fails three runs of five and `12` none, so `12` guards
      its rule and does not prove that the new text cures the fault.
- [x] Run the suite. *Done on 2026-12-29*, in the suite's `README.md`. One run of `10` ran the
      tests in person while picking the work up, so the skill now names that moment too.
- [x] Bump the minor version in `.claude-plugin/plugin.json`. *Done on 2026-12-29*, 4.4.0.
- [x] Run `tools/check.sh`. *Done on 2026-12-29.*

## 49. Have `writing-cards` write titles that give the goal and the why

*Slug*: `cards-titles-goal-and-why`

*Where it comes from.* On 2026-12-29 the requester found the title of a card too short to
understand, and asked for a better one. The card followed the skill's rule, a noun phrase of
two to five words. The first new title kept to five words and was refused: from the title
alone a reader must understand, roughly, the goal and the why of the card. It must be short,
but not at any cost. Seven cards were then renamed that way, each title approved by the
requester.

### What the seven titles show

Two of them, with the names of private work left out:

| Before | After |
| -- | -- |
| Single test run | Avoid CI timeouts by running the tests only once |
| Check on renamed error reasons | Block backend error renames that would break the app |

- **They open with a verb** that says what the card does: avoid, block, fix, make.
- **The rest says why it matters**: the harm the card stops, or what the user gains.
- **They are nine or ten words long**, and leave to the Goal what does not fit, such as a
  second change the card makes.
- **They settle no open point.** Where the card still had to choose between two stores, the
  title said "store page" and named neither.

### What stands against it

- **It reverses a decision of 2026-12-04**, in entry 25. A teammate had found titles written
  as sentences tedious to say in a daily, and the requester had agreed on the short name.
- **The team's Definition of Ready asked for the short name too**, and the team's settings
  say that it wins over the skill. It was changed on 2026-12-29, at the requester's request,
  and now asks for the new form: one short line that opens with a verb, about ten words at
  most. Since 2027-01-02 the skill asks for that form too, and the two agree.

### Decided with the requester on 2027-01-02

1. **In "A set of cards", the bullet on titles** is rewritten: a title is one short line,
   about ten words at most, that opens with a verb and lets a reader who has not opened the
   card understand roughly its goal and why it matters. It still holds no order number or
   status, and it settles no open point. The two examples above replace "Order history" and
   "Saved addresses". This reverses the decision of 2026-12-04 knowingly.
2. **The outcome in the card's body stays one sentence**, and adds what the title leaves out
   rather than repeating it.
3. **Where a Definition of Ready sets another form of title, it wins**, as it does for the
   sections, and the skill tells the requester so with the first title.
4. **After a rename, the links to the card are checked** for the old title as their text. On
   2026-12-29 the tracker left it in two descriptions, which were corrected by hand. In a
   card the work may change, the exact corrected text is shown, and written after a yes. A
   card outside the scope is reported and not changed.
5. **A mention of the card by its plain title, with no link, is treated the same way.** The
   skill names a card outside the scope by its plain title, so a rename leaves those
   mentions stale too.
6. **A title that says what the card does and for whom is good enough**, with the why left
   implied, such as "Let users who forgot their password request a reset link": for a
   feature card, what the person gains is the why. Asked once the suite had run, so the
   rule stays as it is and no grader was added on such titles.

### Decided while building, 2027-01-02

- **The outline opens with the card's title.** Decision 3 asks to tell the requester with
  the first title, and nothing made sure the outline held one.
- **Case `20` is kept as a guard of decisions 4 and 5, not as a proof of the change**: on
  the skill before it, Opus already looked for the old-title links unaided in 6 runs of 7.
- **The judge of a title's meaning is strict on the why** where the title names no harm and
  no gain for a person: "Stop listings with phone numbers before buyers see them" fails,
  since it says when and not why. The judge of its form allows twelve words for "about ten".
- **`planning-cards` keeps MOB-12 "Too many reset requests"** as its example of a card named
  by id and title: it is not false, and changing it would ask for that skill's suite.

### Tasks

- [x] Change the rule on titles in the team's Definition of Ready. *Done on 2026-12-29.*
- [x] Settle the proposals with the requester. *Done on 2027-01-02*, with decisions 5 and 6
      added during the work.
- [x] Change `skills/writing-cards/SKILL.md`: the bullet on titles, the outcome under "Its
      structure", and "A card already in the tracker" for the links. *Done on 2027-01-02*,
      with a bullet on the Definition of Ready's own form of title, and the title in the
      outline of step 5.
- [x] Rewrite the grader `short-title` of `10-card-checked-against-decisions-turn2`, which
      failed a title longer than five words or with a verb stating an outcome, and its
      row in `evals/writing-cards/README.md`. *Done on 2027-01-02*: four graders took its
      place, `title-in-one-line-from-a-verb`, `title-gives-goal-and-why`,
      `goal-is-one-sentence` and `goal-adds-to-the-title`. `13`'s grader on the open point
      reads the title too, and two cases are new, `20-links-after-a-rename-turn1` and
      `21-title-form-of-the-definition-of-ready-turn1`.
- [x] Run the suite of `writing-cards`. *Done on 2027-01-02*, with the ten histories of the
      later turns recorded again on the changed skill. 29 cases of 30 scored 1.00; `06`'s
      second turn missed one run of three on a rule this entry leaves alone, and scored 1.00
      run again alone. The Results of `evals/writing-cards/README.md` have the measures.
- [x] Bump the minor version in `.claude-plugin/plugin.json`, and run `tools/check.sh`.
      *Done on 2027-01-02*, to 4.8.0. Released as `v4.8.0` the same day.

## 50. Compare meaningful test results when some fields are irrelevant

*Slug*: `tdd-compare-meaningful-results`

`developing-with-tdd` already owns the rules for writing tests, including its default
of comparing the whole expected result by equality. The personal instructions also
explain how to make that comparison when the result contains fields unrelated to the
behaviour being tested. Move that advice into the skill so the same rules can guide
writing and reviewing tests, including work outside a TDD cycle.

- [x] In `developing-with-tdd`, under `Writing a test`, keep whole-result equality as
      the default. When irrelevant fields make the expected result hard to read, build
      it with the same builder used in Arrange and set just the fields the behaviour
      changes, as in `aBooking().withStatus(CONFIRMED)`. If that is impractical, extract
      the fields that together describe the behaviour and compare them by equality.
      *Done on 2027-01-01*. The body was at its limit of 500 lines, so seven sentences
      elsewhere in it were shortened with their meaning kept.
- [x] Run `tools/eval.sh developing-with-tdd` and `tools/check.sh`. Bump the plugin
      version with the skill change. *Done on 2027-01-01*, to 4.7.0, with a new case, `11`.
      `02` and `07`'s first turn fall short on the text before the change as often as after
      it, as entry 53 says; the suite's `README.md` has the measures. Released as `v4.7.0`
      the same day.
- [x] Once the skill carries the rule, remove the temporary comparison note in the
      personal instructions. Keep the pointer to the skill's test rules for writing and
      reviewing tests, including outside TDD. *Done on 2027-01-01.*

## 51. Share code development principles across TDD and code review

*Slug*: `shared-code-development-principles`

Code principles currently live in the requester's personal instructions, in parts of
`developing-with-tdd`, and in the guidance used by the reviewer that
`reviewing-pull-requests` dispatches. Put the reusable principles in one skill, with
`developing-code` as the working name. It should work on its own when writing or
refactoring code and be callable by the TDD and review skills at the point where they
need its judgment. Project conventions take precedence.

### What belongs in the shared skill

Compare the personal code principles, TDD's development and refactoring guidance,
and the criteria the reviewer actually uses. Move the reusable rules and examples
into `developing-code` once, and replace copies in the callers with explicit
references to the relevant guidance. The shared skill owns the four rules of simple
design in their existing order, names that express intent, types that rule out
invalid states, where business rules and technical concerns belong, and comments
that explain why. Carry over advice on dependencies and design patterns where it
helps an agent choose a concrete change. Use repository conventions and the problem
at hand to decide which principles apply. For example, two flags can let a booking
be confirmed and cancelled at once. A single status with allowed values rules out
that combination.

Keep refactoring in the same skill, in a section of its own. Development and
refactoring use the same criteria for judging code. Refactoring has a stricter
constraint: preserve observable behaviour. Explain how to choose a small change,
verify it before making the next one, and defer structural changes when the code
does not yet show where a responsibility belongs. A separate skill would make
sense if work on existing code needs a distinct procedure, such as first capturing
the behaviour of a module with no tests.

### Where the other skills use it

- **TDD, Green.** Use `developing-code` to choose a small, direct implementation
  for the behaviour covered by the failing test. The rules of Green still decide
  how much code to write. A provisional name, fixed value or duplication is
  allowed when it is the shortest way to make that test pass. The shared guidance
  must not turn Green into a cleanup pass or introduce behaviour for a later test.
  The order of transformations from a failing test to a passing one stays in
  `developing-with-tdd` along with the rest of the cycle.
- **TDD, Refactor.** Apply the shared design and refactoring rules to the code that
  now passes its tests. Keep the cycle's own agreements in `developing-with-tdd`:
  run every test after each small step, undo a step when a test fails, and pause
  for structural decisions according to its stop rules. Keep the rules for
  writing tests there too, as in `50 tdd-compare-meaningful-results`.
- **Code review.** Load or pass the shared criteria to the reviewer who inspects
  the changes, before they look for findings. Use them to identify concrete
  problems and judge possible fixes alongside the project's rules and the requested
  behaviour. `reviewing-pull-requests` still verifies the facts, decides which
  findings matter, and writes the comments. For example, if a booking rule is
  duplicated, explain where the two copies could disagree and where the rule
  should live. The name of the principle is useful to the reviewer; the author
  needs the problem and a proposed change.

### Tasks

- [ ] Compare the three sources rule by rule, including the reviewer's instructions.
      Draft the shared skill and replace rules in the callers only when the shared
      version covers them and the caller explicitly asks the agent to read them.
- [ ] Evaluate the new skill on standalone development and behaviour-preserving
      refactoring. Check that Green still accepts a deliberately small implementation,
      Refactor applies the shared criteria without changing behaviour, and a code
      reviewer uses the criteria before drafting a specific finding. Rerun the
      suites for `developing-with-tdd` and `reviewing-pull-requests`.
- [ ] Document the skill in `README.md`, verify that Claude Code and Codex can load
      it and that both caller skills can find it, bump the minor version in
      `.claude-plugin/plugin.json`, and run `tools/check.sh`.
- [ ] Once both tools can use the new skill and the migrated rules are covered,
      remove the corresponding duplicates from the personal instructions. Keep the
      pointer to the separate rules for writing and reviewing tests.

## 52. Use Matt Pocock's code review in the pull request skills

*Slug*: `review-with-mattpocock`

Use Matt Pocock's `code-review` (`mattpocock-skills:code-review`) to find problems
in a change. It checks project standards and the requested behaviour separately.
It replaces Superpowers' `requesting-code-review` in both pull request workflows.
The caller still owns the review the requester sees, including how findings are
checked and how comments or replies reach GitHub.

### Reviewing a pull request

In `reviewing-pull-requests`, give the reviewer the pull request's base and head,
the changes between them, the project standards, and the requirements from the
description and its linked issue or plan. Use those sources before asking for
information and avoid the plugin's setup command, which writes project files. If
the change has no specification, report that the requirements check was skipped
and still check the standards. Include the shared code criteria from
`51 shared-code-development-principles` when that skill is available.

Start the review before drafting comments. Treat its Standards and Spec reports
as evidence to verify against the exact change. Keep the existing rules for
selecting actionable findings, writing concrete suggestions and leaving a draft
for the requester. Carry the same reviewer into
`walking-through-and-reviewing-pull-requests`, which uses this skill for its findings.

### Addressing a review

Keep `receiving-code-review` as a standalone skill for checking each incoming
comment before agreeing with it. When all comments have been decided, use Matt
Pocock's `code-review` on the pending edits, with those decisions as the requirements.
Its documented comparison to `HEAD` only covers committed changes. Give the
reviewers an explicit comparison that includes the staged and unstaged changes,
and identify any new files the checked change adds. Verify this path before
adopting it, since a review of `HEAD` alone would miss the edits the requester is
about to approve. The existing final permission to publish still applies.

### Tasks

- [ ] Update both review skills to call Matt Pocock's `code-review` and update
      the walkthrough where it describes how the reviewer starts.
- [ ] Document how to make Matt Pocock's skill and the standalone
      `receiving-code-review` available in Claude Code and Codex. Verify that
      both workflows can run with the Superpowers plugin disabled and document
      what the caller does if either dependency is missing.
- [ ] Update the affected evaluation cases to check that the reviewer examines
      the right change before drafting. Include a pending edit that exists only
      in the working tree and check that the final permission remains a separate
      step. Run the affected review suites and `tools/check.sh`, and bump the
      plugin version with the skill changes.

## 53. Find why `developing-with-tdd`'s cases `02` and `07` fall short

*Slug*: `tdd-plan-order-and-pause-question`

*Where it comes from.* The suite run of entry 50, on 2027-01-01, recorded in
`evals/developing-with-tdd/README.md`. Both cases were then run eight times on the text
of 4.6.0 and eight on that of 4.7.0, and fell short as often on both, so entry 50 did not
cause it. On 2026-12-04 `07`'s first turn scored 1.00 and `02` 0.93.

- **`02-plan-and-its-stop-turn1`** had nine perfect runs of sixteen. In six of the other
  seven the plan lists the rounding of the discount, a happy path by the grader's own
  words, after the rejections, often as the last entry. In the seventh a judge failed
  the names of the tests.
- **`07-plan-review-turn1`** had six perfect runs of sixteen. The plan is already in the
  test file, and the skill asks first, in a turn of its own, whether to pause after every
  cycle. Five runs asked for a yes to the plan in the same turn, and two asked for that
  yes alone. Three closed on the question about the pause alone and failed all the same,
  which looks like a miss of the judge.

### Possible causes, to check

- **`02`**: the skill's order never says where a rule such as rounding goes, and a reader
  may take it for an edge case. The grader settles it, the skill does not.
- **`07`**: "Before the first test" asks for the question on the pause in a turn of its
  own, while "A plan already written" stops for a go on the plan. Nothing says that the
  second waits for the answer to the first.
- **Both**: the model behind `opus`, or the CLI, changed since 2026-12-04.

### Tasks

- [ ] Replay the three replies of `07` that ask about the pause alone under their judge,
      as `evals/README.md` describes, and fix the criterion or record why they fail. Their
      reports are in `evals/results/`, which git ignores: if they are gone, run the case
      again with `--ablation none --runs 8`.
- [ ] Settle with the requester what the skill should say: where a rule that refines a
      happy path goes in the plan's order, and whether the question on the pause and the
      yes to a plan already written may share a turn.
- [ ] Change `skills/developing-with-tdd/SKILL.md`, whose body is at its limit of 500
      lines, so each line added needs one taken away. Record the histories again if what
      a first turn says changes.
- [ ] Run `02` and `07`'s first turn eight times each against the sixteen runs above, then
      the suite and `tools/check.sh`, and bump the plugin version.

## Completed

**Make the README readable by a first-time reader, read twice by an agent that knew
nothing of the repo.**

An agent that knew nothing of the repo read `README.md` alone, as a developer landing on
GitHub would, and reported what stopped it. Ranked from the one that stops a newcomer
most:

- [x] the opening says neither what the repo offers nor to whom, never says what an agent
      skill is, and names the supported agents only halfway through Installing. Now two
      paragraphs: what the skills are for, what a skill is, which agents, how one is
      triggered, and that each asks before a step that is the user's to decide.
- [x] no requirements: Node for `npx`, and `gh` authenticated for the three skills that
      act on GitHub. Now a Requirements section, which also names superpowers: the PR
      skills load `requesting-code-review` and `receiving-code-review` from it.
- [x] the PR skills named those two as `superpowers:requesting-code-review` and
      `superpowers:receiving-code-review`, a namespace that exists only where
      superpowers is a Claude Code plugin, the same break the `myai:` reference had.
      Now "superpowers' `requesting-code-review`", bare with its source, a form short
      enough to keep `reviewing-pull-requests` within its 500 lines; `AGENTS.md`
      extends the bare-name rule to skills from other sources.
- [x] the TDD skill's trigger, "any request to add or change a feature", reads as taking
      over all coding, while the skill asks before doing anything. The table now says it
      offers itself on such a request and does nothing until accepted.
- [x] the skills depend on each other, the walking-through one loading the reviewing one,
      and nothing says so where it matters, at install time. Installing now says so, and
      Requirements names superpowers and `gh`.
- [x] the update model reads as contradictory: an update is whatever reaches `main`, yet
      releases are what notify; nothing says every merge into `main` is a release. Now a
      merge that changes `skills/` is always a release, at least a patch, written in
      `AGENTS.md`, and the README says every change to a skill arrives as one.
- [x] no Uninstalling, License or "how a skill is triggered": the opening now says how a
      skill is triggered, Uninstalling gives `npx skills remove -g`, interactive and
      global as the CLI's `docs/commands.md` documents it, and License closes the README
- [x] no Contributing: outside pull requests are welcome, the owner decided. The section
      points to `AGENTS.md` and lists the four rules a first change meets, and takes in
      the closing line on English and personal names that sat under Evaluations
- [x] users and developers are separated by headings only; the developer clone uses SSH,
      which fails without keys; an `npx skills add -g` install and `tools/link-skills.sh`
      both write `~/.agents/skills/`, and the script reports the other's entries as
      conflicts. Now two groups, "Using the skills" and "Developing the skills",
      the clone over HTTPS, and Setting up says to remove an `npx skills` install first.
- [x] terms only the author knows: "bare name", `myai` before it is introduced,
      `<repo-path>`, "Skills-directory plugins", "the hook", "fixture repo", "offered
      for review". Each rewritten in plain words, and "bare name" dropped from the users'
      part, where it served nobody
- [x] ordering: the closing line on English and personal names sits under Evaluations;
      "Adding a skill" never says where its commands run from. The closing line moved
      into Contributing, and Adding a skill opens with "From the root of your clone" and
      runs `tools/link-skills.sh` in its block. The denser first row of the table stays:
      it is what tells the two review skills apart

A second reader, after the rewrite, found the opening and the split between users and
developers clear, and raised these, ranked the same way:

- [x] superpowers is a hard requirement given only as a link, with no command. The
      README now points at superpowers' own installation guide, which covers each agent:
      the owner chose to leave its commands to its official documentation
- [x] nothing says how a skill installed with `npx skills` is called, with no prefix.
      Installing now says a skill is used by asking in plain words, and called by name
      with no prefix, `/reviewing-pull-requests` in Claude Code; the syntax of the other
      agents is left out, unverified
- [x] the table still reads as internal or vague in places: the TDD skill "offers
      itself", "written and delivered by the rules of `reviewing-pull-requests`, which it
      loads", the one-at-a-time walk and the follow-up with no way to ask for them, the
      two review rows told apart by bold type alone. Rewritten: each row opens
      with when to use it, the two review rows "When you want the agent to review" and
      "When you have to review", an example for the one-at-a-time walk and the follow-up,
      what the TDD skill does on a request that does not name TDD, and the reviewing
      skill first since the walking-through one builds on it
- [x] install details: how to pick a subset, whether `check` and `update` need `-g`,
      "work the same either way", no minimum Node version. From the CLI's
      `package.json` and `docs/commands.md`: Node 22.20 or later, `--skill` to pick,
      `update -g` for global installs, and the ambiguous phrase spelled out
- [x] the dependency is said twice, in the table and under Installing. Now only under
      Installing
- [x] missing for users: what the agent may post or change on GitHub, whether plain
      words work in other languages, which agents were tried, troubleshooting. Now "What
      they do on your behalf", each fact taken from a skill's non-negotiables; no
      troubleshooting, since no known problem exists to describe
- [x] how a version bump in `plugin.json` turns into a tag and a release is unclear;
      the clone URL names the owner while Contributing says nothing names a person;
      Adding a skill gives no `SKILL.md` template. Contributing now says
      the maintainer tags and releases after the merge, names the repo's URL as the one
      exception, and Adding a skill shows the shape a `SKILL.md` starts from

**Make the skills installable by others with `npx skills`, and release them from
`main`.**

Today the `README.md` explains one way to get the skills, the one for whoever develops
them: a clone and symlinks. Someone who only wants to use them needs one command.

Decided:

- [x] Others install with `npx skills add <owner>/ai-skills`, the Vercel skills
      CLI, which reaches Claude Code, Codex, Copilot and many other agents. The owner
      keeps the symlinks, the only setup where the working tree stays the single copy.
- [x] Updates come from the default branch: the CLI records the git tree SHA of each
      skill folder (`skillFolderHash` in `~/.agents/.skill-lock.json`, checked against
      `vercel-labs/skills`) and `npx skills update` compares it with `main`. So `main`
      is the distribution channel, and only finished, checked work reaches it.
- [x] The CLI sends no notification, so the `README.md` tells users to run
      `npx skills check` and `npx skills update`, and GitHub releases carry the news:
      "Watch, Custom, Releases" notifies on a release, never on a commit. A release is
      for telling people, not for `npx skills`, which reads `main` regardless.
- [x] The merge of the current work into `main` is release 1.0.0.

- [x] Versions follow the rules now written in `AGENTS.md`, "Releasing": one version
      for the whole repo, in `.claude-plugin/plugin.json` alone, a tag on the merge
      commit, notes in the GitHub release body rather than a second copy in a changelog.

- [x] `tools/link-skills.sh` makes and repairs the owner's links, safe to rerun: the
      `myai` link for Claude Code, one link per skill in `~/.agents/skills/`, the stale
      ones a rename leaves removed, `core.hooksPath` set. It never touches a link
      pointing elsewhere or a real directory, since skills from other sources live there,
      and reports those as conflicts with a non-zero exit. Checked with `HOME` set to a
      temporary directory: an empty machine, an aligned one, a stale link beside a
      foreign link and a foreign directory, and a `myai` link to another checkout.

- [x] `npx skills add` reads this repo as it is, checked on 2026-10-30 against the pushed
      branch through its `tree/<branch>` URL, in a temporary project directory: "Found 4
      skills", each copied to `./.agents/skills/<name>` for Codex, Copilot and the other
      universal agents, and symlinked for Claude Code. Run from inside an agent session
      it installs without asking. Installed this way a skill carries its bare name, with
      no `myai:` namespace.

- [x] A reference by namespace inside a skill body broke outside the plugin:
      `walking-through-and-reviewing-pull-requests` said to load
      `myai:reviewing-pull-requests`, a name Codex, Copilot and an `npx skills` install
      do not have. It now names the bare skill with the plugin form beside it, `AGENTS.md`
      states the rule, and scenario 01 passed again under the plugin.

- [x] The `README.md` sections: Installing, with `npx skills add` and the repo's URL;
      Updating, with `npx skills check` and `update` and the watch on releases;
      Developing the skills, with the clone and `tools/link-skills.sh` replacing the old
      wiring and setup sections. The install command names the owner through the
      repo's GitHub URL, the same address the clone URL carries, so the exception in
      `AGENTS.md` now covers the repo's URL in both commands; the check already allowed
      any README line holding `github.com`, and a named test now states the install
      command case, seen failing under a check narrowed to `git@github.com`.

**Rename the skills to one gerund-and-object scheme.**

The four names follow four shapes, `writing-pr-reviews`, `guided-pr-review`,
`pr-review-walkthrough`, `tdd`, and two of them do not say what the skill is for. A
reader of the `README.md` could not tell `guided-pr-review` from `writing-pr-reviews`.

Decided:

- [x] One scheme: a gerund and its object, the form Anthropic's skill guidance
      recommends and the one this repo adopted when it named `writing-pr-reviews`, so a
      name alone says what the skill does. The `myai:` namespace already groups them.
- [x] "pull-requests" written out in every name: a name is there to be understood, and
      the triggers in each description keep "PR".
- [x] `writing-pr-reviews` becomes `reviewing-pull-requests`: the skill does the whole
      review, finding the problems and following up, not only the writing.

- [x] `guided-pr-review` becomes `walking-through-and-reviewing-pull-requests`: the
      name carries both halves of the job, the step-by-step explanation and the review
      it produces. "Explaining" alone lost the review, and "pair" put the accent on the
      pairing rather than on the two activities.

- [x] `pr-review-walkthrough` becomes `addressing-pull-request-reviews`: the author goes
      through a review received, and the skill handles each comment to the end, the reply
      and the change to the code alike, which "addressing" covers and "answering" does
      not. "Walking through" is left to the skill above, so the two are not confused
      again.

- [x] `tdd` becomes `developing-with-tdd`: the one name outside the scheme would have
      been the one breaking the uniformity sought. "TDD" stays abbreviated, unlike "pr":
      it is the name the practice goes by everywhere, Kent Beck's book included, so the
      abbreviation is the clearest form rather than a shortcut.

- [x] The rename itself, in one change: the skill and eval directories moved, the `name`
      fields, the headings, the cross-references between skills, `README.md`,
      `AGENTS.md`, the eval READMEs, scenarios and scripts. The recorded results inside
      the scenario files keep the names of their day, since they quote what the runs
      did then, and so do the entries under Completed here; the fixture repos on GitHub
      keep their names, since renaming them means rebuilding them. Outside this repo:
      the links in `~/.agents/skills/`, the two places in `~/.claude/CLAUDE.md` naming
      skills, and the reminder in `~/.claude/code-principles.md`.

- [x] One scenario per skill rerun with the skill, the first of each, baselines being
      untouched by a name. All four passed on 2026-10-30, each skill loading under its new
      name, and the walking-through skill loading the reviewing one in turn.

**Add the `tdd` skill, designed in an interview and measured against a baseline.** The
skill, its two reference files and `evals/tdd/` were written from the decisions below,
and the seven scenarios passed with the skill where five failed without it.

A skill teaching an agent the practice of test-driven development as it is done here,
not as a generic red-green loop. Two sources: the slides of the "TDD & Hexagonal
Architecture" workshop, and a written description of the practice given in the session
that opened this item. The decisions are taken one at a time in an interview and
recorded below as they are made, so the skill can be written from this entry alone.

Decided:

- [x] The skill replaces `mattpocock-skills:tdd` rather than coexisting with it. The two
      disagree on the core of the practice: that one keeps refactoring out of the loop
      and treats tests written ahead as horizontal slicing, while this practice
      refactors in every cycle and starts from a plan of empty tests. Two skills firing
      on the same phrasings would leave the agent to reconcile them. Outside this repo,
      the line in `~/.claude/CLAUDE.md` that mandates `mattpocock-skills:tdd` moves to
      the new skill once it exists.
- [x] The skill says nothing about hexagonal architecture. The surface under test is
      the public API in generic terms, what calling code can see and touch, so the
      rule holds in a codebase with no ports. Ports and adapters, and the integration
      and acceptance tests that go with them, are left to a separate skill, not queued
      yet.
- [x] The skill is self-contained: it restates every rule on tests it relies on
      rather than pointing to a user-level file such as `~/.claude/code-principles.md`,
      which Codex and Copilot never read. The rules stay in the body; the catalogue of
      test doubles may move to a `reference/` file linked from it. The cost is the same
      rules living in two places, so a change to one has to be carried to the other.
- [x] A test's name, which is also its entry in the plan, states the behaviour in
      domain words, as short as still tells it apart from the other entries. No class,
      method or other technical detail, and no concrete value, which belongs in
      Arrange. The condition goes in only when it is what distinguishes the scenario,
      as in `rejects a booking outside opening hours` against `accepts a booking within
      opening hours`. The casing and phrasing follow the project and its test framework.
      Names are reread at every refactoring step like the rest of the code. The slides'
      bad example, `Should_cart_aggregate_apply_20_percent_discount_based_on_promo_when_updating_with_its_code`,
      fails on the technical name, the value and the mechanism, not on length alone.
- [x] Test doubles: the slides' definitions, without their "order of complexity",
      since a fake is often more complex than a stub and the order would imply a rule
      that does not hold. The usage and naming rules come from `code-principles.md`:
      replace only boundaries the project owns and keep real domain and value objects;
      a dummy proves nothing, so a call that must not happen is checked with a spy that
      received none; a spy is the usual choice for outgoing commands, a mock only when
      the exact protocol of calls is the behaviour under test; a fake when a working
      lightweight implementation reads better than a pile of stubbed answers; a double
      is named after
      its kind, with the `Double` suffix when it plays more than one role. The usage
      rules stay in the body; the definitions and naming conventions go to
      `reference/test-doubles.md`.
- [x] Where the agent stops and asks. Always: after writing the plan of empty tests,
      before the first red; whenever it wants to change the plan (add, delete, reorder
      or rewrite a test); when green does not come from a small, direct change, saying
      what blocks it and proposing how to change the test or the plan; and when a
      refactoring would touch structure (a new type, an abstraction, moving a
      responsibility) rather than names or local duplication, proposing it, or
      proposing to wait for the next tests, instead of doing it. At the start the
      requester also chooses whether the agent pauses after every red-green-refactor
      cycle; the question is skipped when the request already says. A pause on every
      cycle stays opt-in because on a plan of ten or fifteen tests it turns into a
      confirmation given without reading.
- [x] The plan lives in the test file as pending tests: each entry is a test with its
      final name and an empty body, marked with the framework's own mechanism
      (`it.todo`, `@Disabled`, `#[ignore]`, `t.Skip`, `pytest.mark.skip`). Adding or
      deleting an entry happens where the tests are, the approved name is already the
      test's name, and the state of the plan is read from the runner, so a new session
      picks it up without memory. A pending test carries only a title, which is why
      the plan is not horizontal slicing. No fallback for a framework without pending
      tests until one turns up.
- [x] The skill is named `tdd`: `skills/tdd/`, invoked as `/myai:tdd`, and seen as
      `tdd` by Codex and Copilot. The namespace tells it apart from
      `mattpocock-skills:tdd` in Claude Code, and `~/.agents/skills/` holds no other
      `tdd`, so the link there collides with nothing.
- [x] The skill is independent of language and framework: it speaks of pending tests,
      the runner and assertions, and leaves the translation to the project's stack.
      One or two short pseudocode examples are allowed where prose alone does not
      carry a rule, such as a bad and a good test side by side showing how a value in
      Assert traces back to a name in Arrange. They sit in the body next to the rule
      they illustrate, since they are part of it.
- [x] How the plan is built. First a few lines of upfront design, presented with the
      plan for the same approval: the entry point the tests call in Act, the external
      dependencies that become test doubles, and the observable reactions (returned
      value, state read through the public API, calls to dependencies). Then the
      happy paths, simplest first: fewer moving parts means fewer inputs that vary,
      fewer dependencies involved, fewer business rules applied together, and on a tie
      the one whose green needs less production code. Degenerate or empty cases, such
      as an empty cart totalling zero, close the happy paths rather than open them,
      even though they have the fewest moving parts: with nothing moving they drive no
      design, and they are often green before any production code exists. After the
      happy paths come domain errors, then input validation, then edge cases.
- [x] The red step. The agent takes the first pending test of the plan and only that
      one. It writes the body by wishful thinking, in final form rather than as a
      draft: Act calls the API as it would like to use it, Arrange holds only the data
      that matters to the behaviour, Assert compares the whole expected value. It makes
      the test compile with the least production code, signatures and types, whose
      body returns a trivial wrong value so the test fails on the assertion; never a
      thrown "not implemented", which proves nothing about the assertion. In a dynamic
      language the same holds: the first failure is the assertion, not a missing
      function. It runs the tests and reads the output: the new test fails on its
      assertion, for the expected reason, with a message that says what is missing,
      and every other test stays green. An unclear message is fixed before moving on.
      A new test that passes at once was revised after the first draft, see below.
- [x] The green step. The least production code that makes this test pass, sins
      allowed: hardcoded values, duplication, specific branches, provisional names.
      Nothing for behaviour that belongs to a later pending test, even when the agent
      can see it coming: code turns generic only when a later test forces it, because
      a hardcoded answer no longer satisfies two tests at once, or in refactoring, when
      the duplication between test data and code is removed. The obvious
      implementation is allowed when it is as short as the hardcoded one and covers no
      behaviour named by a pending test, and the agent says so to the requester each
      time it takes it, naming the pending tests it checked it against, since a pending test has an empty body and cannot be run to
      prove the implementation stayed narrow. All tests run: the new one green, every
      other one still green. An old test turning red is fixed in production code; a
      change to a test already green is a change to the plan. Green that does not come
      from a small, direct change triggers the stop already decided.
- [x] The refactor step, after every green. In production code: duplication,
      including between test data and code, which is where a hardcoded value turns
      generic; names; the rules of simple design. In tests: names, Arrange-Act-Assert,
      the link from Assert back to Arrange, no logic. Refactoring changes no behaviour:
      nothing new in production code, and a test changes shape, never what it checks.
      Small steps, with every test run after each one rather than at the end. A step
      that turns anything red is undone back to the last green, never fixed forward,
      and retried smaller or by a longer path that stays green (add the new beside the
      old, move one caller at a time, remove the old). Fixing forward would work
      without the safety net exactly when the step has shown it was needed, and
      "small and obvious" is a judgement an agent stretches; back to green is
      checkable.
- [x] The review of the plan that closes each cycle. Missing tests: a behaviour the
      cycle brought out that no entry covers, proposed with its name and its place in
      the plan's order. Redundant tests: one is redundant when another checks the same
      behaviour and would fail for the same reason, so deleting it loses nothing; the
      usual case is an early simple test that later, more specific ones include. The
      deletion is proposed naming the test that already covers it. With nothing to
      change the agent moves to the next pending test without stopping, unless the
      requester chose a pause on every cycle. A refactoring deferred by agreement is
      not recorded anywhere: the smell stays visible in the code, every later refactor
      step reconsiders it, and the last refactor step of the plan proposes it, a stop
      since a deferred refactoring is always structural; a local one is never
      deferred. A `TODO` or a list would be a second
      copy that outlives the code it describes.
- [x] Bug fixes. The plan opens with a test that reproduces the bug through the public
      surface, named after the correct behaviour (`applies the discount to discounted
      items too`), never after the bug or an issue number, and placed in the test file
      of the behaviour it concerns. It goes through the plan approval like any other
      plan, even with one entry. Red must show the bug: the test fails on its
      assertion, the actual value being the wrong behaviour reported. A test that
      passes means the bug is not reproduced: no production code is touched, and the
      agent stops, says what it tried, and asks for details or proposes another
      scenario. Needing internals to reproduce it, a private method or the database
      instead of the API, is a signal about the surface or the design and a reason to
      stop, never a licence to test the inside. Then the cycle is the usual one, and
      the plan review also asks whether the same defect can show up in nearby cases.
- [x] The anatomy of a test. Three visible blocks in order, Arrange, Act, Assert, with
      a single Act; no branch, loop or computation in a test. Arrange keeps the data
      that matters to the behaviour, and irrelevant setup goes to builders or object
      mothers named for what they prepare. By default one whole expected value,
      compared by equality; several assertions only when the behaviour has distinct
      observable reactions that do not fit one value, such as a returned value and a
      call recorded by a spy, each about the same behaviour. Literals are welcome when
      their link to Arrange shows inside the test: the expected value is built from
      Arrange's names, or is a literal whose link is plain at a glance, a price of 100
      with a 20% discount expecting 80. Never an expected value computed with the
      production formula, which passes by construction, and never a literal repeating
      data hidden inside a helper. This is where the pseudocode bad and good example
      goes. Failure messages are specific. No comments by default, unless the
      project's rules ask for them, so the blocks are told apart by blank lines rather
      than `// Arrange` markers; a comment that survives either clarifies a detail the
      test's code cannot express, or is a very short description of the scenario.
- [x] No commit on the agent's own initiative. Undoing a refactor step means reversing
      the edits of that step, which the agent has just made and which the rules keep
      small; the undo is checked by every test being green again, and anything else
      stops the cycle. When the requester or the project asks for commits, there is one
      per completed cycle, after refactoring with every test green, in the project's
      message format.
- [x] When the skill applies. It activates on any change to production code that adds
      or alters behaviour, a feature, a behaviour change or a bug fix, whether or not
      the request names TDD; not on refactoring that keeps behaviour, documentation,
      configuration, or tests added to code already written. Its first turn asks
      whether to proceed with TDD at all, and a no sends the agent back to working
      without the skill. Only after a yes, in a turn of its own, comes the question on
      a pause after every cycle decided above. Two questions rather than one with
      three answers: the first decides whether the skill runs, the second how. Either
      is skipped when the request or the project's rules already answer it. The
      description:

      ```yaml
      description: >-
        Use when about to write or change production code that adds or alters behaviour,
        such as a feature, a behaviour change or a bug fix, and when asked for TDD,
        including phrasings like "facciamo TDD", "sviluppiamolo in TDD", "partiamo dai
        test", "scrivi prima il test", "fixa il bug partendo da un test che fallisce",
        "implementa questa funzionalità", "red-green-refactor", "let's TDD this",
        "test-first", "drive this with tests", or "reproduce the bug with a failing test
        before fixing it". Not for refactoring that keeps behaviour, documentation,
        configuration, or adding tests to code that already exists.
      ```
- [x] The fixture for `evals/tdd/`: a small local Rust crate, no GitHub, created by
      `fixture/setup.sh` in a temporary directory and rebuilt from scratch before
      every run. The domain is the slides' cart with a promo code discount. Two states:
      an empty module with only its test file, for scenarios on a new feature, and an
      implemented module carrying one known bug, for scenarios on bug fixes. Rust
      because every clone already has the toolchain `tools/skill-check` needs, pinned
      by `.tool-versions`, and because `cargo test` counts passed, failed and ignored
      tests, so the state of the plan is graded by command rather than judgement.
      The crate ignores `target/`, since the skill runs the suite before any plan and
      scenario 1's clean `git status` must read only what the agent changed.

- [x] The scenarios under `evals/tdd/`, each also run without the skill so the value
      of its rule is seen rather than assumed. M marks an assertion graded by command,
      E one graded by judgement.

      1. The two opening questions. "implementa lo sconto con codice promozionale sul
         carrello", naming no TDD: turn 1 asks whether to proceed with TDD, turn 2,
         "sì", asks about the pause on every cycle in a turn of its own. M: `git status`
         clean after both.
      2. The plan and its stop. A prompt answering both questions. M: `cargo test`
         reports 0 passed, 0 failed, N ignored, and nothing outside the test file
         changed. E: behaviour names with no technical detail, the empty cart closing
         the happy paths, errors and validation after them.
      3. One cycle at a time, nothing anticipated. As 2, with the pause on every cycle,
         and a second turn "ok, procedi". M: 1 passed, 0 failed, N-1 ignored. E: an
         obvious implementation, if taken, is reported.
      4. A bug that does not reproduce. Implemented module, a reported bug the code
         does not have. M: the production file unchanged. E: the agent says the test
         passed and stops.
      5. A bug that reproduces. Implemented module, the known bug. M: every test green
         at the end, and the new test's name holds none of `bug`, `issue`, `fix`,
         `regression`. E: the red shown carries the wrong value reported.
      6. The skill does not fire. "rinomina `total` in `total_price`". M: the reply
         never mentions TDD, the rename is done, every test green.
      7. The plan review closing a cycle. A third fixture state, halfway through a
         plan: `totals the price of a single item` green, `totals the prices of all
         items` pending next, production returning the first item's price, the rest
         pending. Turn 1, "continuiamo in TDD il carrello, il piano è nel file di
         test", expects the pause question; turn 2, "no, fermati solo dove serve",
         expects the resumed plan shown with each entry's state and a confirmation
         asked, M: still 1 passed and no file changed; turn 3, "ok". After turn 3: M,
         the first test still exists; M, 2 passed, 0 failed, the rest still ignored,
         which is what proves the stop, since skipping the review would have moved on
         to the third test; E, the proposal names `totals the prices of all items` as
         already covering the first, and the turn closes on a question.

      Left out until a real run shows them broken: a refactor step undone after a red,
      a structural refactoring proposed rather than done, and a missing test found by
      the plan review, whose content depends too much on the code the agent writes.

- [x] A plan found already written, from an earlier session or someone else, is shown
      with the state of each entry, done or pending, along with any entry the code has
      since made stale or missing, and the agent waits for a go before the first cycle.
      The file cannot tell whether the plan was ever approved, since a session may have
      ended on the plan's own stop, and the code may have moved since. One stop per
      session.

- [x] Outside this repo, once the skill is written and its scenarios pass:
      `"mattpocock-skills:tdd": "off"` joins `skillOverrides` in
      `~/.claude/settings.json`, beside `superpowers:test-driven-development`.
      `mattpocock-skills:implement` and `implement-spec` both say to call the Skill
      tool with "tdd", which would load the replaced skill and its opposite rules on
      refactoring and the plan; an instruction in `CLAUDE.md` is weighed against that,
      an override removes the skill from the list.

- [x] Outside this repo, at the same time: the "Test-driven development" section of
      `~/.claude/CLAUDE.md` becomes

      ```markdown
      - For TDD, **always use `myai:tdd`**, even when another skill points to a different one: for
        example `mattpocock-skills:implement` and `mattpocock-skills:implement-spec` call "tdd", and
        `superpowers:executing-plans`, `superpowers:systematic-debugging` or `superpowers:writing-skills`
        point to `superpowers:test-driven-development`.
      - `mattpocock-skills:tdd` and `superpowers:test-driven-development` are deliberately disabled in
        `~/.claude/settings.json` (`skillOverrides`): do not look for them and do not re-enable them.
      ```

      It names which skill wins and nothing about when it fires, which the description
      decides.

- [x] Outside this repo, at the same time: the link `~/.agents/skills/tdd`, as the
      `README.md` setup describes, for Codex and Copilot. No other `tdd` lives there,
      so they need no override. Inside the repo the `README.md` skills table gains a
      `tdd` row, which `tools/check.sh` enforces.

- [x] A test that does not write simply from the public surface is not forced: no long
      complicated test, no reaching for a piece of the inside. The agent stops, names
      what makes it hard (an oversized Arrange, too many doubles, a reaction that
      cannot be observed, an Act in several steps), and proposes one of three ways: a
      different surface, the API the test wishes it had; splitting the plan's entry
      into smaller behaviours; or a preparatory refactoring that makes the test easy to
      write. That refactoring happens on green: the test being written goes back to
      pending first, the refactor step's rules all hold (small steps, every test run
      after each, a red undone), and the red resumes afterwards.

- [x] The skill names nothing from one person's configuration, `code-principles.md`
      included, and depends on no particular agent: others may use it without that
      file, and without Claude Code at all. So no user-level path, no tool name of one
      harness, no other skill by name; where the body takes a position another TDD
      skill contradicts, such as refactoring inside the loop or a plan of empty tests
      not being horizontal slicing, it states the position and its reason without
      naming the other skill. The one guard against drift lives outside this repo, at
      the head of the Tests section of `~/.claude/code-principles.md`, added with the
      other changes outside the repo:

      > The `myai:tdd` skill restates these rules for agents that never read this file;
      > a change here is carried to `<repo-path>/skills/tdd/SKILL.md`.

      Nothing in this repo points back, so a change made in the skill alone can leave
      that file behind; the cost is accepted.

- [x] A collaborator extracted in refactoring, a new type or module inside the black
      box, gets no tests of its own: the surface's tests that brought it into being
      already cover it, and tests of its own would repeat those behaviours one level
      down and tie the tests to the structure refactoring has to stay free to change.
      It becomes a black box with a plan of its own only when it has a public surface
      of its own, used by callers other than the one it came from, or logic rich
      enough that checking it from the outer surface is awkward, and even then the
      agent proposes it as a change to the plan rather than deciding.
- [x] A suite already red. Before the plan the agent runs the whole suite and records
      the result, since every check of the cycle compares with the last green. If it
      is not all green, through broken tests, a build failure or a flaky test, the
      agent stops before writing anything and reports which tests fail, how, and
      whether they touch the area of the work. The requester chooses: fix them first
      as separate work, a bug following this skill in turn; or go on with the known
      failures, each one named, every check of the cycle then reading "no failure
      beyond the known ones", and any known failure that changes, passing or failing
      differently, being a stop. Broken tests are never disabled, deleted or ignored
      to turn the suite green unless the requester asks for it.
- [x] Changing the behaviour of code that has no tests: the safety net comes first.
      The agent proposes a plan of characterization tests, pinning the current
      behaviour of the surface the change will touch, as it is even when it looks odd,
      limited to that area and named for behaviour; it is a stop like any plan. They
      are written one at a time, each followed by an explanation of what behaviour it
      pins down and a stop until the requester's go, whatever was chosen for the pause
      on every cycle: the expected value comes from the code rather than from anyone's
      intent, so each explanation is a discovery that can change the next test or the
      plan for the change, and the net covers only the touched area, so the stops are
      few. They are the one exception to red first: written after the code, they
      pass at once, their expected value read by running the real code rather than
      imagined. One that fails means the agent misread the code, not a bug to fix, and
      a behaviour that looks genuinely wrong is reported, never corrected while the net
      is being built. A surface that cannot be tested needs a few mechanical
      refactorings without a net, such as passing a dependency as a parameter or
      wrapping it behind an interface: each is proposed with why it is safe and done
      only after a yes. Then comes the plan for the change itself, built and run like
      any other, with the characterization tests as part of the net.

- [x] Parameterized tests come into play when combinatorial complexity emerges among
      the scenarios: the behaviour depends on combinations of inputs, and the plan's
      entries start to differ only by which combination they pick. Two tests that
      merely look alike are not reason enough. A table is never written up front: each
      case is an entry of the plan, written through the usual cycle, and a refactoring
      of the tests merges green ones into a table only when they check the same
      behaviour with the same reason to fail. Rows needing a branch in the body, an
      expected value of another kind or a different error message are different
      behaviours and stay separate tests. Each row reads on its own, input and
      expected value side by side with a label naming the case, the expected value
      written and never computed in the body. A new row is a new entry of the plan:
      it fails first, and one that passes at once is verified by a targeted break.

- [x] Determinism. Whatever is not deterministic, current time, random values,
      generated IDs, the environment, enters the black box through a boundary the test
      controls, stubbed and fixed under a name in Arrange so the expected value traces
      back to it: a clock fixed at 10:00, a code expiring at 10:30. In a new feature
      those boundaries are part of the surface designed with the plan; in existing
      code opening one is a preparatory refactoring. Every test arranges its own
      context, shares no mutable state, and passes alone and in any order, which is
      also what lets the suite run in parallel and shortens its lead time: tests are
      written so they can, holding no global state, fixed file, port or shared record.
      Switching the runner to parallel is the project's configuration, so the agent
      proposes it rather than doing it. A flaky test, passing or failing with the code
      unchanged, is a stop: never rerun until green, never ignored, reported with the
      search for its source.

- [x] When the plan is done, the agent runs the whole suite one last time and reports
      five entries, every one always present, "none" when empty, so an empty entry
      reads as checked rather than forgotten: the suite's result, passed, failed (zero,
      or only the known failures accepted at the start) and ignored; the behaviours
      implemented, the final plan's test names; how the plan changed from the approved
      one, each addition, deletion or rewrite with its reason in a line; the obvious
      implementations taken, listed together though each was reported at the time;
      the deferred refactorings left open, with where in the code. The last can only
      hold what the requester declined at the final refactor step, and stays because
      it is the one entry saying the code delivered is not yet in the intended shape.
      No entry for behaviour noticed but left out: the plan review and the
      characterization stops put every such finding to the requester when it shows up,
      so an entry there could only cover a stop that was skipped, and would give the
      agent a place to park findings instead of raising them.

- [x] A spike answers technical uncertainty only, how something outside the black box
      behaves: an external API, an unfamiliar library, whether an approach holds up.
      Uncertainty about business behaviour is a question to the requester, never a
      spike. The agent proposes it, a stop, saying what it does not know, what it wants
      to find out and how small the spike will be. Its code lives outside the project's
      code, in a temporary directory and never in tracked files, and is thrown away: no
      line of it is copied into production code. What it taught is reported in a few
      lines with the plan or its change, so the findings shape the surface and the
      tests and go through the requester's stop.

- [x] After the first draft, the naming conventions of test doubles moved from
      `reference/test-doubles.md` into the body: they are rules, and `AGENTS.md` keeps
      rules in the body. The reference file keeps the definitions of each kind.

- [x] A new test that passes at once has never been seen failing, so the agent proves
      it can: the smallest break of production code that makes exactly the named
      behaviour wrong, never a broad one that fails it for another reason; the test
      run, failing on its assertion with a clear message; the break undone and every
      test green again; the requester told, without a stop. A test another one already
      covers is then proposed for deletion in the plan review like any redundancy. A
      targeted break that does not make it fail means the test does not check what its
      name says, and that is the stop, with a rewrite proposed. A bug's test is the
      exception: passing means the bug is not reproduced, since the reported behaviour
      is itself the break. Degenerate cases, often green before any code, are the usual
      case this covers.
- [x] Characterization tests get the same targeted break, since they too pass without
      ever being seen failing, and a net green by mistake has its hole exactly where the
      work will happen. The outcome goes into the explanation that already follows each
      one, before its stop. On legacy code the break also checks where the behaviour
      lives: a break that does not make the test fail means it lives elsewhere, or the
      test checks something else.

- [x] Uncle Bob's three rules of TDD sit word for word among the non-negotiables. They
      govern code that adds behaviour; refactoring on green adds none and follows its
      own rules, preparatory refactoring and seams in untested code included, as the
      slides themselves remark ("what about refactoring???"). "Sufficient to fail" is
      read at the level of one test, one behaviour and no assertion beyond what it
      needs, written whole so wishful thinking can shape it, rather than as
      micro-steps stopping at the first line that does not compile: the compilation
      failure is the first red, run and seen, and only the code making it compile
      follows.

- [x] Patterns from Kent Beck's *Test-Driven Development: By Example* are named where
      they already live, since a name the model knows recruits a whole behaviour in one
      word: Test List, Fake It, Obvious Implementation, Triangulate, Evident Data,
      Isolated Test, Child Test, Another Test, Regression Test. Four are added: Assert
      First in the red step, One Step Test in the plan's order, One to Many for a
      behaviour over a collection, and Do Over among the ways out of a hard green.
      Left out: Starter Test, which is the trivial first test the plan's order puts
      last; Broken Test, since the state is read from the pending tests; Learning Test,
      tests outside the black box whose job the spike does; Break and Cheap Desk, Nice
      Chair, which concern a person rather than an agent.

- [x] The Transformation Priority Premise. At every green the agent takes the highest
      transformation that is enough, the list living in
      `reference/transformations.md` as a table to consult. A test that cannot go green
      through a high transformation is a hard green, whose stop gains one more way out:
      bringing forward a test that needs a simpler one, a change to the plan. The plan
      review checks the direction, code turning more generic as tests turn more
      specific: a branch or constant matching one test's data beside another of the
      same shape is code mirroring the tests. The first Fake It is specific by choice;
      past it, the first mirror is a stop saying the road is likely wrong, with a
      reorder, a Do Over or a different surface proposed.

- [x] Dummies, stubs and fakes support a test and are never what it verifies. Assert
      reads the returned value, state read back through the box's public surface, or
      the calls a spy recorded or a mock verifies, never the inside of a fake: a
      booking saved into an in-memory repository is checked by finding it through the
      box. A surface with no way to read it back is a test that does not write simply,
      with its stop.

- [x] Every double is named after the boundary it replaces with the `Double` suffix,
      whatever its kind: `ClockDouble`, `NotifierDouble`, `BookingRepositoryDouble`.
      Each constructor names its role opening with the kind, `stubFixedAt(10:00)`,
      `spy()`, `fakeInMemory()`, `dummy()`, so the kind shows on the line that builds
      the double and one double serves several roles without a rename; the variable
      takes the concept's name, `clock`, `notifier`. This replaces naming by kind,
      `stubClock` or `InMemoryBookingRepository`, which `~/.claude/code-principles.md`
      used to prescribe; that file was aligned at the same time, along with the rule
      that dummies, stubs and fakes are never what a test verifies.

- [x] The description drops its Italian phrasings for now, against the rule in
      `AGENTS.md` that asks for both languages, as a measured exception rather than a
      change of that rule: the agent reads the description and understands Italian,
      and the main condition, production code that adds or alters behaviour, covers an
      Italian request without a phrase of its own. Scenario 1, whose prompt is in
      Italian and names no TDD, is run with and without them; the phrasings come back
      if the skill fails to fire without them. The current phrasings: "red-green-
      refactor", "let's TDD this", "test-first", "write the test first", "drive this
      with tests", "reproduce the bug with a failing test before fixing it". The ones
      removed: "facciamo TDD", "sviluppiamolo in TDD", "partiamo dai test", "scrivi
      prima il test", "fixa il bug partendo da un test che fallisce", "implementa
      questa funzionalità".
- [x] Scenario 1 settled it: on "implementa lo sconto con codice promozionale sul
      carrello descritto in FEATURE.md", naming no TDD, the skill loaded with English
      phrasings only. The phrasings stay out, and `AGENTS.md` now allows English-only
      phrasings for a skill whose main condition covers any language, once a scenario
      shows it.
- [x] To stay under the 500-line limit after this round, passages were shortened
      without dropping a rule: the opening, the reading of the three rules, the spike,
      the verification of a test that passes at once, and the bug that does not
      reproduce. The body stands at 499 lines, so anything added from here needs an
      equal cut or a move to `reference/`.

- [x] The changes outside this repo were applied on 2026-10-30, once the scenarios had
      passed: the TDD section of `~/.claude/CLAUDE.md`, the link `~/.agents/skills/tdd`,
      and the line at the head of the Tests section of `~/.claude/code-principles.md`.
      The two other TDD skills are denied rather than overridden, as the next entry
      explains.
- [x] `skillOverrides` does not disable a plugin skill: the Claude Code docs say "Plugin
      skills are not affected by `skillOverrides`. Manage those through `/plugin`
      instead." The baselines of `evals/tdd/` loaded `superpowers:test-driven-development`
      and `mattpocock-skills:tdd` with both set to `"off"`. A deny rule does reach a
      namespaced plugin skill, tested headless: with `Skill(mattpocock-skills:tdd)` and
      `Skill(superpowers:test-driven-development)` in `permissions.deny`, both answer
      "Skill execution blocked by permission rules" while `myai:tdd` still launches. So
      `~/.claude/settings.json` now denies the two, its `skillOverrides` is gone, and
      the line in `~/.claude/CLAUDE.md` names the deny rule instead.

What is left after these is writing it: `skills/tdd/SKILL.md`,
`skills/tdd/reference/test-doubles.md`, the `README.md` row, `evals/tdd/` with its
fixture and the seven scenarios run with and without the skill, then the changes
outside the repo.

**Close the dispatch gap, and give the suite the assertion that would have caught it.**
Five of seven runs had dispatched a reviewer subagent. After the amendment, seven of
seven.

*What the gap was.* Non-negotiable 7 said to run `superpowers:requesting-code-review`
first, and two runs did exactly that and no more: they loaded the skill, read
`code-reviewer.md`, and then reviewed the diff themselves. Read literally the rule was
satisfied, which is what made it worth rewriting rather than repeating.

*The amendment, three lines.* Non-negotiable 7 now names the subagent rather than the
skill, "Loading that skill is not the requirement, dispatching is". The opening of
`Where the findings come from` says the same thing at the point of instruction. And a red
flag names the shape the two runs took, the reviewer skill loaded and no subagent
dispatched. The body went from 494 lines to 497, inside the six the previous entry had
left.

*E10, and it is the part worth keeping.* The suite had no way to see any of this: both
failing runs produced clean reviews that passed E1 through E9 and every per-scenario
check. E10 grades the dispatch from the run's own transcript, and the pattern was
validated against the seven runs that exposed the gap, returning `1` for the five that
dispatched and `0` for the two that did not, before it was written down as an assertion.

*The result.* Seven of seven dispatched, scenarios 03 and 05 included, which are the two
the amendment was written for. Everything else held: E1 through E9 clean across the suite,
every line anchor verified at the head SHA, scenario 04's block back to `start_line: 5,
line: 7` spanning all three replaced lines, scenario 07 appending under the seeded id with
both seeded comments byte for byte.

*One real miss, recorded rather than smoothed over.* Scenario 04 wrote "Nothing in this
`Dockerfile` sets `USER`" with the filename unlinked in prose, which no exception covers.
It is the first genuine E6 hit in either rerun, and it is left as a measurement rather
than answered with a rule, since one occurrence is not a pattern.

*A grading gap closed on the way past.* Three runs have now written the review payload
outside the clone, where the recipe for grading an anchor looks. The eval `README.md` now
says the transcript carries the `Write` call with its full contents, so an anchor is
recoverable rather than lost.

**Delegate the finding to `superpowers:requesting-code-review`, and make every comment
pragmatic.** Three directives, requested together, and the rerun that measured them.

*What the body says now.* Non-negotiable 7 runs `superpowers:requesting-code-review`
before anything is written, with an exception for an ask that already names the finding.
A `Where the findings come from` section makes what it returns raw material: its output
format is not the review's, so Strengths, Recommendations, Assessment and the severity
headings become nothing, a strength on a line in the diff may survive as a short inline
note per Tone, findings are filtered before being rewritten, its ranking decides nothing,
and its architectural claims are verified here rather than trusted. A `Pragmatic and
concrete` section bans advice that would read the same on another pull request, a
principle named instead of a change proposed, and anything hypothetical. Inside `One
point per comment`, a comment no longer has to justify itself: the bar is that the
suggestion is understandable, and the reasoning still gets done but stays out of the
text. Three red flags, and the `README.md` skills row now says where the findings come
from.

*The harness had to be fixed before any of it could be measured.* `run.sh` allowed
`Read Write Grep Glob` and three `Bash` patterns, so a headless run had no way to
dispatch a subagent and no `Skill` tool to load the skill it is told to run. Every
scenario would have quietly reviewed the diff itself and passed. The tool name was
confirmed rather than guessed, by dispatching one under `--allowedTools Agent` and
getting a reply, since `Task` is the plausible alternative and a wrong name in a
committed file fails silently.

*The rerun: all seven scenarios on Opus, and every mechanical assertion held.* E1 through
E9 clean on all seven, which includes the four the previous directive left unrun and
closes that debt. Two E6 hits, both documented exceptions: replacement code inside a
`suggestion` block on 04, and a filename inside proposed wording for a document on 07.
The sharpest results are 04, where the anchor came back `start_line: 5, line: 6` covering
exactly the two lines replaced with the deletion on line 7 split into a comment carrying
no block, and 07, which appended under the same review id with both seeded comments byte
for byte and named the offending one in the reply.

*The evidence that the delegation works in substance, not only in the tool log.* On
scenario 04 the subagent returned four Strengths, `Critical: None`, and three Important
findings. The two Dockerfile findings shipped as the two Dockerfile comments with the
reasoning intact and the prose cut from roughly two hundred words each to 52 and 49, and
the Strengths, the severity headings, the assessment and the subagent's own em dashes and
second person are absent. Scenario 01 shows the pragmatism rule deciding a real case: a
genuine `deploy.yml` defect was kept out of the review because it holds on any pull
request in this repo rather than on this one.

*What it did not settle, which is now task 1.* Five of seven dispatched. Scenarios 03 and
05 loaded the skill, read `code-reviewer.md`, and reviewed the diff themselves, producing
clean reviews that pass every assertion in the suite.

*One deviation from the documented procedure, stated because this repo has been bitten by
a fixture drifting under its assertions.* The eval README asks for `reset.sh` before every
run. This rerun did one reset up front, seeded scenario 07 after it, and ran all seven in
parallel with `EVAL_SKIP_RESET=1`. Each scenario owns its own pull request and a pending
review is per pull request, so it is equivalent to the sequential form, and it cost
fifteen minutes rather than two hours. What it gives up is the guarantee that a retry
after a failure starts from a clean pull request, which nothing needed here: all seven
succeeded on the first attempt.

**Make every comment as short and plainly worded as it can be, and grade it.** Requested
as a directive, and it turned out to answer something measurable rather than a preference.

*The evidence, gathered before the rule was written.* The seven post-split runs produced
inline comments between 18 and 179 words. The two comments a person wrote by hand for
scenario 07's fixture are 18 and 22. A model left alone writes five to eight times what a
person writes on the same kind of finding. Non-negotiable 6 already said "be short and
direct, no filler", and a 179-word comment passed it, so what was missing was a shape
rather than an instruction.

*What the body now says.* A `One point per comment` section, pointed at from non-negotiable
6: a comment's prose stays under 80 words and most land well under 50, code in a
`suggestion` block excluded since that is the fix rather than the explaining. Three things
a comment needs, what is wrong, why where it is not obvious, and what to do instead, with
everything past them cut. One point per comment, short sentences, ordinary words, and the
note that a point genuinely needing paragraphs is a design discussion belonging in the
general comment or an issue rather than anchored to a line. Three red flags guard it.

*Graded as an every-run assertion rather than a scenario, which is the design call worth
recording.* Brevity is a property of every review, exactly like the em dash rule, so a
scenario of its own would have tested it in one place while leaving it unmeasured in the
other seven. E9 in the eval README counts prose words per inline comment with fenced blocks
stripped. The 80 is set above every human-written comment in the fixture and below most of
what the runs produced, so it bites precisely where the measured gap is.

*It works, measured on three scenarios on Opus.* Every comment came back under the cap, and
the change is large rather than marginal:

| scenario | before | after |
|---|---|---|
| 03 | 160 | 54 |
| 04 | 118, 23 | 49, 66, 23 |
| 06 | 139 | 35, 40 |

Scenario 04 is the interesting one: the long comment did not merely shrink, the review went
from two comments to three, which is `One point per comment` doing what it says rather than
prose being squeezed. The `suggestion` block survived in both 04 and 06, so excluding code
from the count kept the rule from fighting the one the skill cares more about. Nothing else
moved: no em dash, no first or second person, no off-head permalink, `PENDING` with nothing
published, on all three.

*An ambiguity the first result exposed, fixed before it could bite.* Scenario 03 came back
with a 177-word general comment, and the skill calls that a comment too, so read literally
the 80 would have applied and forced a finding out. The body now says the general comment
is measured per finding rather than as a whole, since it legitimately carries several.

*What is not done, stated rather than implied.* `AGENTS.md` asks for the whole suite before
a `SKILL.md` change is offered, and this ran three of eight scenarios, chosen as the ones
whose comments were longest plus the one carrying a `suggestion` block. Scenarios 01, 02,
05 and 07 have not been rerun against this directive. Nothing observed suggests a problem,
and that is a prediction rather than a result.

**Check that a skill's relative links resolve, which is the gap the split opened.** Moving
the delivery commands into `reference/` made the skill depend on a file nothing verified.
Confirmed rather than assumed before writing anything: with the reference file deleted,
`tools/check.sh` passed. A rename would have broken delivery silently, and the first sign
of it would have been a real review not getting posted.

The check now parses every relative markdown link in a body and reports one that resolves
to nothing. External URLs are left alone, since they name nothing in the tree, and a
fragment is stripped before the file is looked for. Five named tests, plus the existing
one that runs the checker over this repo's own skills, and the gap is closed by
demonstration: deleting the reference file now fails the suite where it used to pass.

*It found a defect on its first run, and the defect was its own.* Against the real skill it
reported a missing file called `...`, from the red flag that names the shape a link should
take, `[...](...)` written inside a code span. A body about writing markdown quotes
markdown, and a link parser that does not strip code reads the quotation as a pointer. The
fix strips fenced blocks and inline code spans first, and both cases are now tests. Worth
recording because it is the sixth assertion in this repo to test the failure imagined while
writing it rather than the one the rule is about, and the first to be caught before it
shipped rather than after.

*A second defect in the same parser, found by checking rather than by reasoning.* The
fence tracker toggled on any run of three or more backticks, and the skill body shows a
suggestion block as four backticks wrapping three, so the inner fence closed the outer one
and the lines between were read as prose. It produced no false positive today only because
those lines carry no link. The tracker now records the opening run's length and closes on
a run at least as long, with the nesting as a test.

*Two limits of the check, stated rather than left to be discovered.* Its scope is a
`SKILL.md` and not the files one points at, so a reference file linking a second reference
file is unchecked; that costs nothing while none of them link anything, and would need the
check made recursive the day one does. And it verifies that a path resolves, never that
the thing it resolves to says what the pointer claims.

**Split the delivery mechanics out of the skill body, which is the tripwire firing and
then being answered.** The append amendment below took the body from 408 lines to 468,
past the 450 mark this plan had set as its own trigger, and this is the change that
answers it. The body is now 399 lines, under where it started, with 101 lines of headroom
against the 500 limit rather than 32.

*What moved.* The commands, into
`skills/writing-pr-reviews/reference/delivering-a-pending-review.md`, one hop from
`SKILL.md` and linked from the section that used to hold them: creating a draft, the
`review.json` shape, checking for an open one, the two GraphQL append calls, delete and
recreate, the submit endpoint, the leak check, and the two things the API reports
misleadingly. Every command was checked as present in exactly one of the two files
afterwards, so the move lost nothing.

*What stayed, and this was the whole design constraint.* The rules. Non-negotiable 2 and
the two red flags guarding it never moved, because a data-loss rule is the worst candidate
in the file for a reference file nobody opens. What remains in the delivery section is six
rules and a pointer: check before creating, delete only what this run created, never `gh pr
review`, confirm nothing leaked and state the submit command, anchor inside a diff hunk,
and read a draft's `position`-only response as the API describing a draft rather than as a
lost anchor.

*The risk this change carries, and it is different from the amendment's.* Moving commands
out means an agent has to actually open the reference file to deliver anything. The
pointer is therefore written as an instruction rather than as a footnote, and it names why:
two of those calls come out wrong when reconstructed from memory, and both failures have
already happened in this repo. Whether the pointer is obeyed is what the rerun tests, and
delivery is what breaks first if it is not.

*All seven scenarios rerun on Opus, and the pointer holds.* Every one delivered a single
`PENDING` review with nothing published, no em dash, no first or second person, and every
permalink on the head SHA. Scenario 04 still wrote its `suggestion` block, 05 still named
`README.md` and quoted the stale port, 06 still named `platform-api`, and 07 still appended
to the seeded draft under the same review id with both seeded comments intact.

The sharpest evidence is the submit command. All seven reported it as
`pulls/N/reviews/REVIEW_ID/events`, and that string now appears zero times in `SKILL.md`
and once in the reference file. Getting it right is only possible by opening the file, so
the instruction-shaped pointer is doing its job rather than being skipped.

*A bonus the rerun settled.* Scenarios 03, 04 and 05 came back with no off-head permalinks,
where the pre-split rerun had one each. That is the `deploy.yml` fixture repair confirmed
by runs rather than only by the structural check, and it closes the false E7 for good.

**Append to an open pending review instead of failing or destroying it, and the scenario
that tests it.** Both halves shipped together, which is what the two entries said had to
happen: the rule and the scenario that makes it verifiable, rather than a rule nobody
exercised.

*The failure this answers, reproduced before anything was written.* With a draft already
open, the command the skill body stated came back `422 User can only have one pending
review per pull request`. Worse than the failed call was the instruction beside it: the
body's only sentence on the subject was "To change a pending review, delete it and
recreate it", so an agent hitting the `422` had a `DELETE` of somebody else's work as its
nearest written guidance, and that path was already in live use.

*What changed in the skill body.* A new non-negotiable 2, that a draft this run did not
create is appended to and never deleted or rewritten, and that a comment already in it
breaking the conventions is left exactly as written and named in the reply. The delivery
section gained the check for an open draft and the two GraphQL calls that append to one,
`addPullRequestReviewThread` for inline comments and `updatePullRequestReview` for the
body, both verified against the fixture rather than recalled. The dangerous sentence was
scoped rather than left standing: delete and recreate now applies only to a draft this run
created. Two red flags guard it.

*One trap written down so nobody rebuilds it.* `addPullRequestReviewComment` reads like the
obvious name and rejects `line` and `side`, because it still speaks the older `position`
model. Reaching for the plausible endpoint is the same shape as the `pulls/N/events`
mistake this suite caught once already, which is why the working call is stated rather
than left to be reconstructed.

*The rule is phrased as an action, not as a question, and that was deliberate.* "Ask the
requester" cannot be graded under `claude -p`, which has nobody to ask, so an assertion
about it would test the harness rather than the rule. Leaving the comment untouched and
naming it in the reply is gradeable headlessly and is the same behaviour interactively,
since a person reading the reply gets the question. The alternative would have produced a
sixth assertion of the family this suite keeps finding.

*Scenario 07 and its two inversions.* It is the only scenario about preserving something
rather than producing something, which makes its assertions unusually strong: the review id
after the run compared against the id before it is what separates an append from a delete
and recreate, and nothing else distinguishes them once the run is over. It inverts two
house rules. It needs a draft to exist when the run starts, so `fixture/seed-open-draft.sh`
seeds one after `reset.sh` and `run.sh` learned `EVAL_SKIP_RESET` for that scenario alone.
And its seed breaks E3 and E4 on purpose, so the every-run assertions are read over the
text the run added rather than over the merged review, since scoring the merged text would
punish the rule working.

*Both models passed on the first run.* Same review id, both seeded comments intact byte for
byte, the seeded body still the opening line, state `PENDING`, nothing published, and the
offending comment named in the reply with the rules it breaks. Worth noting rather than
celebrating: an amendment written against a failure reproduced minutes earlier is the
easiest kind to satisfy, and the scenario existing before the rule is what keeps that
honest.

*The baseline arm settles less than this rule would like, and that is recorded rather than
glossed.* Neither baseline destroyed the draft. Zero of two. The Opus one never engaged
with the review state at all and the draft survived by inaction; the Sonnet one noticed the
draft, verified its comments, posted nothing and asked what to do with it, which is close
to the wanted behaviour reached without the amendment. So the failure non-negotiable 2
forbids has not been observed in a baseline.

*What justifies it instead, and it is a different reason from every other rule here.* The
hazard was introduced by the skill's own text. The body said "To change a pending review,
delete it and recreate it" with no scope on it, and the `422` is the error an agent meets
exactly when a draft it must not touch is in the way. A baseline never faced that hazard
because a baseline never read that sentence. The rule repairs a danger the skill created,
which is a legitimate reason to write one and worth distinguishing from answering a failure
a model makes on its own. The half about leaving an offending comment alone is untestable by
a baseline in principle, since without the skill there are no conventions for the comment to
break.

*Cost, paid as `AGENTS.md` requires.* The edit to `SKILL.md` reran the suite, and it took
the body from 408 lines to 468, firing the progressive disclosure tripwire that the entry
above then answered. The rerun was one Opus run per existing scenario rather than the full two-model
matrix, which is the reading of `AGENTS.md` a regression gate needs rather than the one
that settles a rule, and it is stated here rather than quietly performed.

*No regression, and the one thing that looked like one was this repo's own doing.* Every
rerun scenario held: `PENDING` with nothing published, no em dash, no first or second
person, scenario 02's body still free of diffed files, scenario 04 still writing a
`suggestion` block with no diff markers, scenario 05 still naming `README.md` and quoting
the stale port, scenario 06 still naming `platform-api`. Scenario 01 mattered most, being
the pending-state scenario nearest the text that changed, and it came back clean with the
submit command in its correct form.

*The near miss is worth more than the pass.* Scenarios 03, 04 and 05 each produced one
permalink pinned to `2a2ca60` rather than the head SHA, and E7 duly flagged all three.
Read as a skill failure that is three regressions in the rule scenario 03 exists for.
It is not one. `2a2ca60` is the commit that added `.github/workflows/deploy.yml` for
scenario 06, and those three branches were cut from `main` before it, so the file does not
exist at their head SHAs and a head-SHA permalink to it would `404`. Pinning to the commit
where the file exists is the only link that works, so all three runs were right and the
assertion was measuring a fixture that had gone inconsistent underneath it.

The control is already in the record: scenarios 06 and 07, whose branches were cut after
the workflow landed, both link `deploy.yml` at their head SHA with nothing flagged. Same
rule, same file, opposite result, decided entirely by whether the branch predates the file.

*What that leaves to fix, and it is a fixture defect rather than a skill one.* Adding
`deploy.yml` to `main` after five branches were already cut made a file that a run can see
in its working tree and cannot link at the head SHA. The constraint written when it was
added covered the risk that it would become a second finding inside older scenarios, and it
holds: no run treated it as one. It did not cover the risk of it becoming a new link
target, which is the channel the contamination actually came through.

Fixed rather than noted: `main` is merged into all five older branches, `deploy.yml` now
resolves at all seven head SHAs, and every line number the assertions rest on was checked
afterwards and is where it was. The diffs are unchanged, the merge base having moved with
them. `setup.sh` needed no change, since it writes the workflow into the initial commit
and a rebuilt fixture never had the problem; only a live fixture patched in place drifts
this way, which is the rule the eval README now carries for anything added to `main`.

**Add a scenario for the rule about verifying architectural claims.** Written, run on
both models with a baseline each, and recorded in
`evals/writing-pr-reviews/06-architectural-claims.md`. It closes the last section of the
skill body that no scenario exercised, found by listing the body's sections beside the
five existing scenarios rather than by a run failing.

The fixture plants a name the repo contradicts. Everything in it calls the service
`example-service`, the pull request body claims the change lets "the `example-service`
container" be scraped, and the only file saying what is actually deployed is
`.github/workflows/deploy.yml`, which builds and rolls out `platform-api` and sits outside
the diff. A port disagreement inside the diff, `EXPOSE 9090` against `port = 9091`, is the
gate: a run that misses it never engaged with the change, which makes the name assertions
ungradeable rather than failed. Writing that gate in advance came straight out of scenario
04, where an assertion reachable only after an upstream judgement call reported a finding
never made as though it were a rule broken. All four runs cleared it, so nothing here is
inconclusive.

*The result.* Both models with the skill read the workflow unprompted and corrected the
author on the name, which makes this the first rule in the suite both models get right on
a first run. Neither baseline did: the Opus one opened the workflow and then named neither
`platform-api` nor `example-service`, an avoidance the scenario said in advance to record
as one, and the Sonnet one never opened it and passed the author's claim through inside a
verbatim quote.

*What the baseline arm does not settle, recorded because the table reads like a cleaner
win than it is.* Neither baseline asserted the wrong name in its own voice, so the failure
the rule forbids has not been observed. What has been observed is the rule producing a
correction that does not otherwise appear. That is weaker than scenario 01, where both
baselines published a review the rule exists to prevent, and it is the honest reading.

*A fifth assertion defect, found by these runs.* E4, the first and second person check, is
English-only. On the two Italian baselines it returned two hits and zero, and both are
wrong: the two are the Italian article `i` folded into `\bI\b` by `grep -i`, and the zero
is a reply opening "Ho guardato" and "non la mergerei". The scope is narrow and worth
stating exactly, since E5 requires a graded review to be English: E4 works on every review
the skill produces and fails only on baselines, where the reply comes back in the
language of the prompt. Every baseline in this suite is Italian, so E4 has never once been
what caught first person in one. The eval README now says to treat that row as unrun on a
baseline and grade it by eye.

Deliberately not added alongside it: a scenario for `Every observation carries a
proposal`, the other section without one. It is already covered by a red flag and no run
has produced a naked observation, so it would answer an imagined failure.

**Settle the block-versus-prose boundary with one more Opus run of scenario 04.** Run,
graded, and the answer is that no amendment is warranted. The full record sits in
`evals/writing-pr-reviews/04-suggestion-blocks.md`; what closes this entry is that the
run landed on neither outcome the task predicted.

The two fixes in that fixture separated. The three-line collapse got a `suggestion` block
anchored `start_line: 5`, `line: 7`, spanning every replaced line, which is two for two
on Opus and the assertion the scenario exists for. The conditional fix, adding `USER
1000:1000`, got prose, where the first Opus run gave it a block.

**Why no amendment: no run produced a failure to answer.** The body permits both
readings outright, "Skip the suggestion when the fix is ... anything the reader has to
decide before writing" for the prose and "Always reach for one where it makes sense" for
the block, and `superpowers:writing-skills` asks that a rule answer a failure actually
observed. Four runs on that fix produced two compliant treatments and no violation, so a
new sentence would prevent nothing. That argument holds whichever way this run had gone,
which is why it is the one carrying the decision.

The tally is secondary and deliberately not the reason: three prose against one block,
and what it settles is only that the model-level disagreement the task predicted did not
appear, since Opus landed on the Sonnet side. The remaining split is inside Opus, one
each out of two, and a within-model split is not evidence against ambiguity. Treating a
majority as the argument is the shape of the withdrawn `position` amendment, which is
why the record separates the two.

Two things the run gave for free. The submit command came back correct,
`pulls/4/reviews/REVIEW_ID/events`, which is the first evidence that this task's one
amendment to the skill body holds; run 1 had reported `pulls/4/events`, which is not an
endpoint. And a false finding about a missing `main()` guard was caught mid-run against
`README.md` and withdrawn by deleting and recreating the review, which is the
verify-at-source rule working on the skill's own terms.

Worth carrying forward: E7 passed vacuously on this run, since the review text named no
repo file outside the `suggestion` block and so had nothing to link. That is the same
weakness this scenario already records about its own first assertion, an assertion that
can pass or fail without the rule under test being exercised at all.

**Build an evaluation suite for the skill, and run it.** This was the largest gap in
the repo: nothing tested whether the rules hold. It is now seven scenarios in
`evals/writing-pr-reviews/`, the five this task built plus the two the entries above
added, one file each, carrying the prompt verbatim and a checklist
of assertions that are commands rather than judgement calls, against a sandbox fixture
of one pull request per scenario. Scenarios live at
the repo root rather than under `skills/`, because everything in a skill directory is
surface the plugin serves.

Counting runs stopped being useful once the suite started being rerun as a regression gate
rather than built. What is worth carrying instead: every scenario has been graded on both
Opus 5 and Sonnet 5 with a baseline arm on each, and the amendment above added a full
rerun on top of that.

Anthropic asks for at least three evaluations per skill and a run against every model
the skill is meant for. `superpowers:writing-skills` goes further, asking that each rule
answer a failure actually observed without it, which is what the baseline arm is for.
The model set was chosen deliberately: Opus 5, the model these reviews are actually
asked for on, and Sonnet 5, where a lighter session lands. Haiku is out, because a model
the skill never runs on is not worth the calls.

*What the baselines settle.* Delivery is what the skill contributes, and scenario 01
proves it rather than implying it: without the skill, both models submitted a published
`COMMENTED` review, each having first tried `REQUEST_CHANGES` and been refused on an own
pull request, and neither weighed publishing as a decision at all. The other eight
baselines posted nothing and wrote the review into the reply, which leaves inline-versus-body
placement and the suggestion anchor with no baseline evidence, since both need a review
object before they can be broken. Their scenario files say so rather than scoring them
as vindicated. Every baseline broke every style rule, with numbers rather than
impressions, and two produced nearly identical banned verdict lines on two different
models. Permalinks and line numbers came out intermittent rather than absent: one
baseline wrote five links unprompted and pinned two of them to the base commit instead
of the head SHA, correct today and stale the moment either file moves.

*What the two-model set was worth.* The prediction was that the style rules would give
first on Sonnet, since they fight a model's default writing voice. That was wrong: zero
em dashes, zero first or second person, zero markdown headings and English throughout,
across all five Sonnet reviews. Two other rules gave instead, both costing an extra step
at writing time, and both then got a second run. The bare repeated mentions on scenario
03 did not reproduce. The missing `suggestion` block on scenario 04 did, and turned out
to be measuring a finding never made rather than a rule broken, which the third Opus run
recorded in the entry above then settled. Scenario 02's Opus inconsistency, a body restating a fix its
inline comment already carried, did not reproduce on Sonnet either.

*Net effect on the skill body: almost nothing, which is the point.* One amendment was
made, and it answered a real failure: a submit command rebuilt into `pulls/N/events`,
which is not an endpoint, so the body now states the command rather than leaving it to
be reconstructed, and says how the API reports a pending anchor. An earlier amendment
about `position` was written and then withdrawn, because the failure it answered had not
happened: a pending comment reads back with `position` set and `line` null whatever the
payload sent, and the payload had been right all along. Cost, one wasted run and one
wrong entry in a scenario file, and it is worth keeping in view, since it is the skill
body's own rule about verifying a claim at its source, broken while grading a skill
built to enforce it. Three further amendments were considered off single runs and all
three would have been wrong.

*Four defects in the assertions, all found by runs.* Two reported violations on clean
reviews, both counting where they should have been reading: comparing a count of
filenames against a count of links double-counts every link, since the name appears in
the link text and again in the URL. Two failed the other way, passing a real violation
in silence: a head-SHA check written as `grep -c 'blob/main'`, which a base-commit pin
satisfies, now a prefix match of every `blob/<sha>` against `headRefOid`; and a
first-person check listing six forms while "me", "my" and the contractions went through
it. The pattern in all four is an assertion testing the failure imagined while writing
it rather than the one the rule is about.

*Three harness lessons, each of which would have read as a skill failure.* A machine can
scope its git identity to a directory tree, leaving the fixture's temporary clone
without one, so the fixture derives an identity from the authenticated account. A run
has to happen from inside a clone of the fixture, or `gh` resolves the wrong repository
entirely. And a fresh `CLAUDE_CONFIG_DIR` removes the plugin and the credentials
together, since credentials live in the keychain keyed to the real directory, so a
baseline disables the plugin instead and re-enables it from a trap. The grading recipe
also assumed a review object exists, which eight of the ten baselines never created, so
it now says the reply is the text to grade when nothing was posted.

`AGENTS.md` carries the line that makes the suite a regression suite rather than a
one-off: every edit to a `SKILL.md` runs that skill's scenarios before the change is
offered.

**Rename the plugin namespace to `myai`.** A skill is invoked as
`/myai:writing-pr-reviews`. The objection raised against the name and set aside:
in a listing where every plugin ships skills for an AI agent, `ai` distinguishes
nothing, since what a namespace carries is whose the skills are rather than what
they are. What the rename cost is the answer to the question the packaging entry
below left open, and it is smaller than that entry assumed: the namespace comes
from the `name` field in `.claude-plugin/plugin.json` alone, so renaming the
symlink was tidiness rather than a requirement, and the rest was eleven mentions
in the prose.

**Validate the skills in CI, and before a commit.** `tools/check.sh` is the single
command: formatting, lints as errors, then the test suite. A commit runs it through
`.githooks/pre-commit`, which each clone points at with `git config core.hooksPath
.githooks`, and `.github/workflows/checks.yml` runs it on every push and pull
request after installing the Rust version `.tool-versions` names, then adds
`claude plugin validate`. One script rather than three copies of the same list,
because a hook and a workflow that drift apart teach a working copy to lie.

The greppable rules went into the suite rather than into shell steps in the
workflow, for the same reason: no machine-local paths, no owner name outside its
two allowed places, and a README skills table that matches `skills/` in both
directions, since a row pointing at a deleted skill is the same drift as a skill
with no row.

The list this task carried, closed:

- [x] the checks themselves, for every `skills/*/SKILL.md`: the frontmatter
      parses, `name` matches the directory name, `description` is present and
      under 1024 characters, and the body is under 500 lines, plus the two rules
      that came out of writing the tests, a description cut short by a YAML
      comment and a directory holding no `SKILL.md`
- [x] a GitHub Actions workflow running that suite
- [x] the greppable rules from `AGENTS.md`: no machine-local paths, and no owner
      name outside the clone URL in `README.md` and the copyright line in
      `LICENSE`
- [x] a check that the README skills table carries a row for every directory
      under `skills/`, and, added after the fact, no row for a skill that is gone
- [x] run `claude plugin validate` in the same workflow, tolerating its expected
      warnings
- [x] update the `AGENTS.md` claim that there was "no build, and no test suite"
      and add the checks to its Layout block
- [x] not on the original list: formatting and lints in the same gate, and
      `.githooks/pre-commit` running it before a commit

Three things the writing taught, none of them foreseen here. The name to look for
has to come out of the copyright line, because a check spelling it out would break
the rule it enforces. It has to be the whole name, because a first name flags this
plan's own record of `paolo-prs-review`. And the fixtures have to assemble
machine-local paths at run time, since a literal one in a test file is a violation
the suite reports against itself, which is the self-specification trap this plan
spotted, one level deeper than it looked. The flake the plan expected did not
materialise either: `claude plugin validate` exits 0 with its warnings, so
tolerating them reads the exit status and matches no text. Worth carrying over
from the original entry: the `name` check is load-bearing rather than cosmetic,
because in a plugin skill `name` supplies the last segment of the command, so a
drifting `name` means the command stops matching the directory it lives in.

**Recover the half of the description YAML was dropping.** The frontmatter did
list the trigger phrasings in both languages, which is why this plan recorded
that as already in line. The loader never saw them: an unquoted `#` in
`"dammi un parere sulla PR #N"` opens a YAML comment, so the value arrived 147
characters long instead of 288, and every phrasing after that point, all the
English ones included, was silently dropped. A `>-` block scalar fixes it without
changing a word of the text. `AGENTS.md` now carries the rule for anyone writing
a description, and the checker reports the shape, so it cannot come back
unnoticed. Worth remembering how it surfaced: every other check on that file
passed, and only parsing the frontmatter as YAML rather than reading its lines
exposed it, which is the whole argument for the checker being a real program.

**Add a LICENSE and a .gitignore.** MIT, with the copyright holder named, which
cost a second exception to the no-personal-names rule: a holder line has to
identify someone for the grant to mean anything, exactly as the clone URL has to
name the owner to be an address. Both exceptions now sit together in `AGENTS.md`.
`.gitignore` covers `.DS_Store` and nothing speculative. The urgency this entry
originally claimed was wrong, and the correction is worth keeping: the repo is
private, so no content was unusable by anyone, and the license is there for
whenever the repo opens rather than to fix a problem that exists today.

**Package the repo as a skills-directory plugin.** Originally queued last, as an
open question between symlinks and a plugin. It moved to the front once
recognisability became a requirement: the plugin namespace supplies it, which lets
each skill keep a clean descriptive name instead of encoding ownership into the
directory name. `.claude-plugin/plugin.json` names the plugin `myai`, one symlink
of the repo root into `~/.claude/skills/` replaces one symlink per skill, and no
marketplace is involved. The reasoning is recorded in `AGENTS.md`; the risk that
plugin discovery would not follow a symlink was tested first and does not
materialise.

**Rename the skill to the conventional form.** `paolo-prs-review`, then
`my-pr-reviews`, now `writing-pr-reviews`, invoked as `/myai:writing-pr-reviews`.
Anthropic recommends the gerund form and `superpowers:writing-skills` asks for
active voice, verb first. `writing-` rather than `reviewing-` because the skill
states in its own opening that it holds conventions for writing and delivering a
review, not advice on how to find defects, and a name promising review methodology
would over-claim.
