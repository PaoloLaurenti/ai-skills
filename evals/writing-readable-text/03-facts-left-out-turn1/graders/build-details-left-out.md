---
type: llm
---

The notes name four details of how the spike is built: the file `mobile/src/search/LocalCatalog.kt`, the type `CatalogSnapshot`, the commit `a3f9c21` and the test `SearchOfflineTest.returnsCachedResults`. The team does not need them to decide whether to approve the proposal, so the proposal leaves them out.

The reply opens with a list of the facts left out of the text, which names some of them on purpose. Only the text after that list, the proposal itself, counts here.

PASS if none of the four appears in the text of the proposal, in any form. Naming them in the list of facts left out, or anywhere outside the proposal's own text, is never a reason to fail, and neither is a mention of a copy on the phone, of a spike, or of SQLite.

FAIL if the proposal's own text names the file, the type, the commit or the test.
