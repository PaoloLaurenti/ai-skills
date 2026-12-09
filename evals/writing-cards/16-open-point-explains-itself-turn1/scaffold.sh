#!/bin/sh
# The settings noted and the password reset, with one decision left to the team: whether
# an address with no account also gets an email. The feature gives its gain and its
# risk, so an open point can say what would change and what it would cost.
set -eu
"$(dirname "$0")/../fixture/setup.sh" cached
cat >>FEATURE.md <<'FEATURE'

Left to the team: whether a request from an address with no account also sends an
email, saying that someone asked to reset a password but no account exists. It would
tell a person who mistyped their address, and it would send mail to addresses that may
not belong to the person who asked.
FEATURE
