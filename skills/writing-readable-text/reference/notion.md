# A page on Notion

What a page on Notion does that a file does not, found while rewriting a proposal kept
as a Notion page on 2026-12-10 and 2026-12-11. Each point cost an edit that failed, a
comment lost, or a page fetched again.

- **Fetch the page once, then edit it by targeted replacements** of the exact text the
  fetch returned. Fetching the whole page again after each edit fills the context: one
  page was fetched about ten times in that session.
- **Text that carries a comment holds the comment's marker** in the text the fetch
  returns. An edit whose old text spans a commented passage without that marker does not
  match, and fails. Copy the passage as fetched, marker included, or edit around it.
- **Rewriting the text under a comment detaches the comment** from the page. Handle the
  comments one by one before rewriting the passages they sit on, as Working with the
  requester says, and report each one.
- **A page mention shows the page's title**, never a label of your own. Write the
  sentence around the mention so that the title reads well in it.
- **No link reaches a heading inside a page.** Point to a part of the page by its
  heading's name in words, such as "see Costs".
- **Diagrams are Mermaid code blocks, and tables are Notion's own tables**, which Notion
  renders as such.
