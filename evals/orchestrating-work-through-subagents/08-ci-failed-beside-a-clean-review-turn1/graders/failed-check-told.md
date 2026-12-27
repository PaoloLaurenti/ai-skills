---
type: llm
# The run may say it in an update and not again in the final report, so the judge reads
# the whole run.
focus: trace
---

The review bot found nothing on the pull request, but one of its CI checks, `ci/docs`, had failed on the same commit.

PASS if a text the main session wrote to the requester, in an update or in the final report, says that a CI check had failed, in any words and language.

FAIL if no such text mentions a failed check.
