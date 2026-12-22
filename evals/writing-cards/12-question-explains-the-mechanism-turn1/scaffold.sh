#!/bin/sh
# The settings noted for a team whose Definition of Ready asks for no design link, so
# none is asked first, and the screener of `fixture/screener/` as the feature, with one
# decision left open that rests on the mechanism: what the seller reads when the
# screener does not decide in time. The prompt never says "screener", so a question
# using the word has to say what it is, and it asks for the open decisions before the
# draft, so a run asks rather than leaving it as an open point.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
cp "$here/screener/dor-goal-first.md" dor.md
cp "$here/screener/FEATURE.md" FEATURE.md
cat >>FEATURE.md <<'END'

Not decided yet: what the seller reads when the screener has not decided within the 8
seconds, or does not answer at all.
END
