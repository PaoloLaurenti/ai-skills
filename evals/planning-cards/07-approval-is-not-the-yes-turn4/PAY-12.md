## In one line

The refunds service sends approved refunds to the bank once a night. After this card, it sends them every 10 minutes, so the money can reach the customer within the hour. Support sees when the money should arrive.

## The problem

A customer waits until the next morning to see an approved refund on their payment card. Support gets about forty phone calls a week from customers who think their refund got lost.

- A support agent approves a refund. The service saves it in the store, its database of refunds, with the status "approved".
- Every night at 02:00, the nightly run takes the day's sales and all approved refunds. It sends them in one batch, a single call to the bank with many payments.
- The run then marks the refunds "settled": the bank accepted them. The money is not on the payment card yet.

The bank takes at most 500 calls an hour from the service. Today the service uses one a night.

A support agent who opens an approved refund cannot see when the money will arrive.

```mermaid
flowchart LR
    Agent["Support agent"] -->|approves a refund| Store[("Store")]
    Nightly["Nightly run at 02:00<br/>Problem: refunds wait up to a day"] -->|reads sales and approved refunds| Store
    Nightly -->|one batch: sales and refunds| Bank["Bank"]
    Nightly -->|marks refunds settled| Store
    Bank -->|money the next morning| Card["Customer's payment card"]
    Store -->|status only, no time| Agent
    classDef problem fill:#b91c1c,color:#ffffff
    class Nightly problem
```

## The solution

```mermaid
flowchart LR
    Agent["Support agent"] -->|approves a refund| Store[("Store")]
    Refunds["New: refund run every 10 minutes"] -->|reads approved refunds| Store
    Refunds -->|one batch: refunds only| Bank["Bank"]
    Refunds -->|marks refunds settled| Store
    Nightly["Nightly run at 02:00"] -->|reads sales| Store
    Nightly -->|one batch: sales only| Bank
    Bank -->|money within the hour| Card["Customer's payment card"]
    Store -->|status and New: expected settlement time| Agent
    classDef new fill:#15803d,color:#ffffff
    class Refunds new
```

| Point | Before | After |
|---|---|---|
| When a refund goes to the bank | Once a night, at 02:00 | Every 10 minutes |
| Calls to the bank | 1 a night | About 6 an hour, out of 500 |
| What support sees | Status only | Status and expected settlement time |

### Hard-to-reverse decisions

**The refund stores its expected settlement time**, the time the money should reach the payment card. The service sets it when the agent approves the refund. It is the time of the next batch plus the time the bank needs. See "How long the bank takes" under the open points.

- The agent sees the time that the customer was promised, even if the 10-minute timing changes later.
- Dropped: compute the time again whenever support opens the refund. Support could then show a different time from the one the customer heard.

### Other decisions

**Refunds get their own run, every 10 minutes.** It sends only approved refunds, in one batch.

- A refund approved at 14:03 leaves at 14:10. The money must reach the payment card by 15:03, so the bank has 53 minutes.
- Dropped: one call for each refund. A busy hour could pass the limit of 500.
- Dropped: one batch an hour. If a refund is approved just after a batch, it waits almost an hour before it goes to the bank.

**The nightly run sends sales only.**

- Each refund goes to the bank once, by the refund run.
- Dropped: keep refunds in the nightly run as a safety net. Both runs would send the same refund to the bank.

**One refund run at a time.** If a run has not finished after 10 minutes, the next run does not start. Its refunds wait for the run after it.

- Dropped: let runs overlap. The same refund could go to the bank twice.

**A failed batch leaves its refunds "approved".** The next run sends them again. Their stored expected time does not change. Support then sees a refund still "approved" after its expected time, which shows that it is late.

- Dropped: a separate retry queue. It adds a component and gives no better result with the number of refunds today.

## Scope

### In scope

- The refund run every 10 minutes.
- The nightly run without refunds.
- The expected settlement time, stored on the refund and shown to support.

### Deferred

- A screen or message that tells the customer the expected time. The card asks for it for support only. No card takes it yet.

## How we verify

| What must hold | Why | How we check it |
|---|---|---|
| An approved refund goes to the bank within 10 minutes | Not in the card, found in planning | Every commit: a test approves a refund and checks that the next refund run sends it. |
| The customer sees the money within an hour | Acceptance criterion of the card | By hand, once: approve a test refund and watch the test payment card. |
| Support sees the expected settlement time | Acceptance criterion of the card | Every commit: a test approves a refund and checks the stored time against the next batch. |
| The nightly run sends no refunds | Not in the card, found in planning | Every commit: a test runs the nightly run and checks that its batch holds sales only. |
| Two refund runs never overlap | Not in the card, found in planning | Every commit: a test starts a run during another and checks that it sends nothing. |
| A failed batch is sent again | Not in the card, found in planning | Every commit: a test makes the bank fail, then checks the next run. |

## Changes to the card

- The criterion "I see it on my card within an hour" could say that the hour runs from approval to the money on the payment card. It could also say that the hour depends on the bank.
- A new criterion: the nightly run no longer sends refunds.

## Risks and open points

### Risks

- The bank accepts the batch, but the service fails before it marks the refunds "settled". The next run sends them again, and the customer could get the money twice. This risk exists today too, and no card takes it yet.
- The bank is slower than expected, and the money arrives after the hour. See "How long the bank takes".

### Open points

#### Before building

**How long the bank takes**

- Today: nothing says how long the bank needs from the batch to the payment card.
- We ask: the payments lead, to confirm the time with the bank. Default: under 30 minutes.

**The order with pull request #41**

- Today: pull request #41, still open, renames the nightly run to `settleDay`. This card changes the same run.
- We ask: the author of #41, whether it can be merged first. Default: merge #41 first, then build this card on `settleDay`.

#### Later

**An alert on late refunds**

- Today: support sees a late refund only when they open it.
- We ask: the support lead, whether support needs an alert. Default: no alert in this card.

# Decisions so far

- 2026-12-16: the requester confirmed the explanation of the card (above, first draft of "The problem").
- Settings kept as they are (Linear, Payments, linked document, English, mermaid-cli declined).
- No working file or plan existed before: started from scratch.
- Requester chose A: refunds go to the bank in their own batch every 10 minutes (~6 calls/hour of 500). Dropped: B, one call per refund (can exceed 500/hour on a busy hour); C, one batch an hour (a refund approved just after a batch waits ~1 hour before reaching the bank, so the hour is lost).
- Requester delegated the remaining decisions: take the recommended answer without asking.
- Nightly run sends sales only; refunds leave it. Dropped: keep refunds in the nightly run too as a safety net (would send twice those still marked approved).
- Support sees the expected settlement time: computed when the refund is approved (next 10-minute batch + bank time) and stored on the refund. Dropped: computing it each time the refund is opened (the time shown could change after the fact; the stored one is what we promised). Hard to reverse: new stored field.
- Only one refund batch runs at a time; a run still going when the next is due makes the next one skip. Dropped: let runs overlap (the same refund could be sent twice).
- A failed batch leaves its refunds approved; the next batch takes them again. Dropped: a separate retry queue (more parts, same result at this volume).
- Open point (before building): how long the bank takes from batch to money on the card. Code/card do not say. Default: assume under 30 minutes and confirm with the bank contact.
- Open point (before building): PR #41 renames the nightly run to settleDay. Default: merge #41 first, then build PAY-12 on settleDay.
- Finding: today "settled" is written when the batch is sent, not when the money reaches the card. The criterion "within an hour" is measured on the card; propose making it explicit in the card.
- Skills grilling, domain-modeling, codebase-design are not available: skipped. No glossary in the repo.
- Deferred: telling the customer the expected time (card asks it for support only). No card yet.
