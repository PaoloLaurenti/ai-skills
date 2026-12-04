# Code that has no tests

Changing the behaviour of untested code needs a safety net first. The skill body sends
here before the plan, whenever the behaviour to change has no tests around it. Without
stops, the table under Stops in the skill body says what each stop below becomes.

1. **Propose a plan of characterization tests**: tests pinning the current behaviour of
   the surface the change will touch, as it is even where it looks odd, limited to that
   area and named for behaviour. It is a stop.
2. **Write them one at a time.** They are the one exception to red first: written after
   the code, they pass at once, their expected value read by running the real code, not
   imagined. One that fails means the code was misread, not a bug to fix.
3. **Verify each one by a targeted break**, as for a new test that passes at once: break
   exactly the behaviour it pins, see it fail on its assertion, undo, every test green
   again. A break that does not make it fail means the behaviour lives elsewhere than
   where it was looked for, or the test checks something else: say so in the
   explanation that follows.
4. **After each one, explain what behaviour it pins down, and stop for a go**, whatever
   was chosen about pausing after every cycle. The expected value comes from the code
   rather than from anyone's intent, so each explanation is a discovery that can change
   the next test or the plan for the change. A behaviour that looks genuinely wrong is
   reported, and stays as it is while the net is built.
5. **A surface that cannot be tested** needs a few mechanical refactorings made without a
   net, such as passing a dependency as a parameter or wrapping it behind an interface.
   Propose each one with why it is safe, and make it only after a yes.
6. **Then the plan for the change itself**, built, approved and run like any other, with
   the characterization tests as part of the net.
