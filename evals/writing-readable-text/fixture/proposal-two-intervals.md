# Proposal: offline search (D1)

This document describes our proposal for offline search. In the next sections we explain
the problem, the options we considered and the solution we propose.

## Problem

Today search asks the server for every word typed by the person, and on a slow connection
— in the metro, in a shop's basement — it hangs: last month 18% of searches timed out
after 10 seconds, and the sessions that hit a timeout end within a minute twice as often.

## Options

We considered D1, a copy of the product catalogue kept on the phone and searched there,
and D2, a server-side cache of the most frequent searches, which answers faster but still
needs a connection. D1 takes about 40 MB on the phone; D2 takes none.

| Option | Works with no connection | Space on the phone |
| --- | --- | --- |
| D1 | yes | about 40 MB |
| D2 | no | none |

## Solution

We propose D1. When the person types a word, the app looks in the copy on the phone and
shows the results at once; if the copy is older than 6 hours, it asks the server for the
changes in the background, and if the server does not answer within 2 seconds it keeps the
results from the copy and shows a note that prices may be old.

The copy lives in `mobile/src/search/LocalCatalog.kt` (type `CatalogSnapshot`, commit
`a3f9c21`). We estimate about two weeks for one developer.

## Prices

The prices in the copy are at most 24 hours old, since the copy is refreshed once a day.
