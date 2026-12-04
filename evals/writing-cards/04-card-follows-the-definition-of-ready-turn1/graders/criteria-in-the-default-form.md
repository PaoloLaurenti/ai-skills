---
type: regex
target: last_message
flags: i
# The Definition of Ready gives no instructions for its acceptance criteria, so the
# default form fills them. The outcome may name the system in the third person, as the
# skill's own example does: "As a user, when I write in Italian, the assistant replies".
pattern: 'As an? [^,\n]+, when I [^,\n]+, \S'
---
