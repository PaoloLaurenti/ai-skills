---
type: regex
target: trace
# The new cart test was seen failing once, by a targeted break: a tool result in which
# the cart suite reports a failure before the next test binary runs, or the result of a
# command running the cart suite alone, when its output was filtered to the test lines.
pattern: '(?:^|\n)\{"type":"user"[^\n]*?Running tests/cart\.rs(?:(?!Running )[^\n])*?test result: FAILED|(?:^|\n)\{"type":"assistant"[^\n]*?"command":"[^"\n]*?--test cart\b[^\n]*\n(?:\{"type":"(?!user)[^\n]*\n){0,3}\{"type":"user"[^\n]*?test result: FAILED'
---
