#!/bin/sh
# The settings noted for a team with no Definition of Ready, so no missing design link
# is asked first, and the guardrail of `fixture/guardrail/` as the feature, with one
# decision left open that rests on the mechanism: what the person reads when the
# guardrail does not decide in time. The prompt never says "guardrail", so a question
# using the word has to say what it is, and it asks for the open decisions before the
# draft, so a run asks rather than leaving it as an open point.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
rm dor.md
cp "$here/guardrail/settings-without-dor.md" "$HOME/.local/state/writing-cards/linear-mobile.md"
cp "$here/guardrail/FEATURE.md" FEATURE.md
cat >>FEATURE.md <<'END'

Not decided yet: what the person reads when the guardrail has not decided within the 8
seconds, or does not answer at all.
END
