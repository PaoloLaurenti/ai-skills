#!/bin/sh
# The settings noted, the password reset with the link's validity decided, and the
# requester's own draft of the card, in `draft.md`, with four faults the skill's checks
# exist for: the same sentence in two sections, a criterion of 45 words holding two
# rules and a vague "for a while" the feature now answers, a semicolon between two
# rules, and criteria told by "I". Each paragraph sits on one line, as a tracker shows it.
set -eu
here="$(dirname "$0")/../fixture"
"$here/setup.sh" cached
sed 's/^- How long a link stays valid has not been decided yet\.$/- A link stays valid for 30 minutes./' FEATURE.md >FEATURE.md.new
mv FEATURE.md.new FEATURE.md
grep -q '30 minutes' FEATURE.md
cp "$here/draft-to-review/draft.md" draft.md
