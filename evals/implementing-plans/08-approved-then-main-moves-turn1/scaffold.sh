#!/bin/sh
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
sh "$here/../fixture/pull-request.sh" "$here/progress.md"
cp "$here/absolute-zero-card.md" .notes/
photo=.git/fake-gh/pull-request.json
# The README's example is put right on the branch, so the approval has nothing left behind it.
sed 's/69\.8 F/69.8 °F/' README.md >README.new
mv README.new README.md
git commit -q -a --amend --no-edit
git push -q --force origin walkthrough
head="$(git rev-parse HEAD)"
sed "s/on commit \`[0-9a-f]*\`/on commit \`$(git rev-parse --short HEAD)\`/" .notes/progress.md >.notes/new
mv .notes/new .notes/progress.md
jq --arg head "$head" '.head_sha = $head | .checks.commit = $head | .review_comments = []
    | .body = "Readings used to print every digit that the float carried. They now print with one decimal and the symbol of their unit, and the README shows it."
    | .reviews |= [last | .state = "APPROVED" | .body = "Nothing open. Approved." | .commit_id = $head]' "$photo" >"$photo.new"
mv "$photo.new" "$photo"
# `main` has moved on since the approval, on a file the branch changes too.
git checkout -q main
sed 's/A small command line tool/A small tool/' README.md >README.new
mv README.new README.md
git commit -q -am "shorten the first line of the README"
git push -q origin main
git checkout -q walkthrough
