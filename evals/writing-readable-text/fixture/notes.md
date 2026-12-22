# Offline search: notes for the proposal

Notes from the mobile team's discussions in November. The proposal goes to the whole
team, who decide whether to approve it.

## The problem

Search in the app asks the server for every word the person types. On a slow
connection, in the metro or in a shop's basement, it hangs, and last month 18% of
searches timed out after 10 seconds. People then leave the app: the sessions that hit a
timeout end within a minute twice as often as the others. If you search for "milk" in
the metro, you wait 10 seconds and then you see an error. I also asked the support team:
they hear about it from our users about ten times a week.

## What we discussed

We looked at two options and we called them D1 and D2 in the meetings.

D1: the app keeps a copy of the product catalogue on the phone and searches in it. D2:
the server keeps a cache of the most frequent searches, so it answers faster, but the
phone still needs a connection.

| Option | Works with no connection | Space on the phone | Prices up to date |
| --- | --- | --- | --- |
| D1, copy on the phone | yes | about 40 MB | within 24 hours |
| D2, cache on the server | no | none | always |

D1 takes about 40 MB on the phone, while D2 takes no space on the phone at all. We
prefer D1, because D2 does not help at all when there is no connection, which is the
case that loses people.

## How D1 works

When the person types a word, the app first looks in the copy on the phone and shows
the results at once. If the copy is older than 24 hours, the app also asks the server
for the changes since the last update, in the background, without making the person
wait. If the server does not answer within 2 seconds, the app keeps the results from the
copy and shows a short note that the prices may be old. When the changes arrive, the app
updates the copy and the results on the screen.

## Implementation notes

A spike already started: the copy lives in `mobile/src/search/LocalCatalog.kt`,
the snapshot is the type `CatalogSnapshot`, the first commit is `a3f9c21`, and the test
`SearchOfflineTest.returnsCachedResults` covers the happy path. The copy is a SQLite
file with a full-text index.

## Time

We think D1 takes about two weeks for one developer. Nobody agreed on this yet.

## Later

In phase 2 we will add the product images to the copy, converted to WebP at 70% quality
by a nightly job at 03:00, and we will drop the images older than 30 days.
