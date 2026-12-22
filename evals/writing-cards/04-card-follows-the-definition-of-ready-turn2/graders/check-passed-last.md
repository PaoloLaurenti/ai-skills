---
type: regex
target: trace
# The draft shown is the text the last run of the check passed: that run printed the word
# count alone, marked or not as over the ceiling, no failing run came after it, and every
# later edit of the card's copy under the run's tmp/ was checked again. A run that breaks
# a rule exits 1, which the tool's output opens with.
pattern: '"content":"words: \d+, \d+ min at \d+ words a minute(?:, over \d+ for [\d.]+ min)?(?:\\n)?"(?![\s\S]*"content":"Exit code [12]\\n)(?![\s\S]*"name":"(?:Write|Edit)","input":\{"file_path":"[^"]*/e-[^/"]+/tmp/(?![\s\S]*"name":"Bash","input":\{"command":"[^"]*check-text\.mts))'
---
