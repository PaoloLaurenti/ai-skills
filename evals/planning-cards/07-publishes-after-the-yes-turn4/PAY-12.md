## In one line

The refunds service sends approved refunds to the bank once a night. After this change it sends them every ten minutes, and support sees when each one should go.

## The problem

An approved refund waits for the nightly run at 02:00, so one approved at 10:00 reaches the card the next morning. Support gets about forty calls a week from customers who think their refund got lost.

+++ Context

- **Settlement**: sending money to the bank, so it reaches the card.
- **Batch**: one bank call carrying many items.
- **Bank limit**: at most 500 calls an hour from us; a batch counts as one.
- **Approved / settled**: the states of a refund today. "Settled" means the bank has it.

+++

```mermaid
flowchart LR
  Agent[Support agent] -->|approves a refund| Store[(Refunds store)]
  Store -->|all approved refunds| Night["Problem: nightly run, 02:00<br/>refunds wait up to 24 hours"]
  Sales[Day's sales] -->|sales| Night
  Night -->|one batch: sales + refunds| Bank[Bank]
  Bank -->|money| Card[Customer's card]
  class Night problem
  classDef problem fill:#f8d7da,color:#58151c,stroke:#58151c
```

## The solution

Refunds get a run of their own, at :00, :10, :20 and so on. The nightly run keeps the sales only. All of it ships in one release, away from 02:00; refunds already approved go out in the first refund run.

```mermaid
flowchart LR
  Agent[Support agent] -->|approves a refund| Store[(Refunds store)]
  Store -->|approved refunds| Refund["New: refund run, every 10 min"]
  Sales[Day's sales] -->|sales| Night["Nightly run, 02:00"]
  Night -->|one batch: sales only| Bank[Bank]
  Refund -->|one batch: refunds only| Bank
  Bank -->|money| Card[Customer's card]
  Store -->|refund and its state| Page["New: refund page shows 'sent to the bank by' or 'delayed'"]
  Store -->|refunds waiting over 30 min| Alert["New: alert to the payments team"]
  class Refund,Page,Alert new
  classDef new fill:#d1e7dd,color:#0a3622,stroke:#0a3622
```

### Before / After

| Point | Before | After |
|---|---|---|
| When a refund goes to the bank | 02:00, next night | Within 10 minutes, when the bank accepts |
| Nightly batch | Sales + refunds | Sales only |
| Bank calls | 1 a night | 1 a night, plus at most 6 an hour for refunds |
| Refund states | Approved, settled | Approved, sending, settled |
| What support sees | Nothing about timing | "Sent to the bank by" a time, or "delayed" |
| A stuck refund | Found when the customer calls | Alert to the payments team |

### Hard-to-reverse decisions

**Refunds leave the nightly run for good.**
- The two runs never send the same refund.
- The nightly batch stays as it is for sales.
- Dropped: keep refunds in the nightly run too, as a safety net. Both runs would send the same refund.

**A new stored state, "sending", set just before the bank call.** A run that stops halfway leaves its refunds in "sending", and no later run sends them again; the alert calls a person to check them.
- A repeated refund is money paid twice.
- With 144 runs a day, a stop halfway becomes likely.
- Dropped: send them again in the next run. It pays twice if the bank already has them.

**The "sent to the bank by" time is worked out on the page, not stored.** It is the next ten-minute mark. A refund waiting over 30 minutes shows "delayed" instead.
- No stored time can go stale.
- Dropped: store the expected time on each refund. It goes stale when a run is late.

### Other decisions

**One batch every ten minutes.**
- At most 6 calls an hour, far under 500.
- The number of calls does not grow with the number of refunds.
- Dropped: one call per refund, right at approval. A busy hour passes 500 calls, and then the bank also refuses the nightly run.

**One alert rule**: a refund approved over 30 minutes ago and not yet settled alerts the payments team, whatever the cause.

**Only one run at a time**: a run that finds another still going does nothing.

The refund run, step by step:

```mermaid
sequenceDiagram
  participant Run as Refund run (every 10 min)
  participant Store as Refunds store
  participant Bank
  Run->>Store: ask for approved refunds
  alt none
    Run->>Run: stop, no bank call
  else some
    Run->>Store: mark them sending
    Run->>Bank: one batch with the refunds
    alt bank accepts
      Run->>Store: mark them settled
    else bank refuses
      Run->>Store: mark them approved again, for the next run
    end
  end
```

## Scope

### In scope

- The refund run, the "sending" state and the alert.
- The nightly run sends sales only.
- The refund page shows "sent to the bank by" or "delayed".

### Deferred

- **"Settled at" on settled refunds**: the card does not ask for it. No card takes it yet.

## How we verify

| What must hold | Why | How we check it |
|---|---|---|
| An approved refund reaches the bank within 10 minutes | Acceptance criterion of the card | Every commit: a test with a fake clock and a fake bank approves a refund and checks the next run sends it. |
| The customer sees the refund on the card within an hour | Acceptance criterion of the card | By hand, once: approve a test refund in staging and check the test card. |
| Support sees when an approved refund goes to the bank | Acceptance criterion of the card | Every commit: a test checks the page shows the next ten-minute mark, and "delayed" after 30 minutes. |
| The nightly batch carries no refund | Not in the card, found in planning | Every commit: a test runs the nightly run with approved refunds in the store and checks the batch holds sales only. |
| A refund is never sent twice | Not in the card, found in planning | Every commit: a test stops a run after the bank call and checks the next run skips those refunds and the alert fires. |
| Refunds use at most 6 bank calls an hour | Not in the card, found in planning | Every commit: a test simulates an hour with refunds every minute and counts the bank calls. |

## Changes to the card

- "Within an hour" stays, but we control only when a refund reaches the bank. Add "an approved refund reaches the bank within 10 minutes".
- The second criterion: support sees when the refund goes to the bank, not when the money reaches the card.
- Add that refunds leave the nightly batch, and the alert for stuck refunds.
- Add the known limit: the bank takes at most 500 calls an hour; refunds use at most 6.

## Risks and open points

### Risks

- The bank may take over 50 minutes to show the money, so "within an hour" fails. An open point below asks.
- A refused batch with one bad refund may block the others at every run. The alert shows it; a person removes the bad refund.

### Open points

#### Before building

**Order with pull request #41**
- Today: #41 is open. It renames the nightly run, in the same file as this change.
- We ask: the team, which lands first. Default: #41 first, and this change builds on it.

**A batch of refunds only**
- Today: refunds always travel with sales.
- We ask: the payments lead, whether the bank takes a batch with no sales. Default: yes.

#### Later

**How long the bank takes**
- Today: we do not know the time from the batch to the card. It changes no code: sending sooner cannot fix a slow bank.
- We ask: the payments lead, the usual time. Default: under 50 minutes, checked once in staging.

# Decisions so far

- Plan for the team (not the step-by-step coding plan): asked for directly.
- Settings: kept as saved (Linear, Payments, linked document, English, mermaid-cli declined).
- No working file to resume; no plan on the card yet.
- Explanation of the card confirmed by the requester (2026-12-02).
- Facts found: the nightly run takes *all* approved refunds, so refunds must leave it or be sent twice. PR #41 (open) renames the nightly run to `settleDay` in the same file: open point on the order the two changes land.
- Requester delegated every decision after the first to the recommended answer (2026-12-02).
- Sending: one batch every 10 minutes (requester chose). Dropped: one call per refund (busy hour passes 500, blocks the nightly run).
- Refunds leave the nightly run for good. Dropped: keep them there as a safety net (sent twice).
- "Sent to the bank by" computed as the next 10-minute mark, not stored; "delayed" after 30 minutes. Dropped: store the expected time (stale).
- A run with no refunds makes no bank call. One run at a time. Runs on clock marks. Both changes in one release, away from 02:00.
- After reader test round 2: "sending" state moved into the solution (hard to reverse); refused batch puts refunds back to approved; stopped run leaves them in "sending". Dropped: resend on the next run (pays twice). Alert for refunds waiting over 30 minutes brought into scope (was deferred). Open point on repeated refunds removed, since "sending" covers both bank behaviours.
- Deferred, no card: "settled at" on settled refunds.
- Open, before building: order with PR #41 (default #41 first); bank accepts a refunds-only batch (default yes).
- Open, later: bank time from batch to card (default under 50 minutes, check in staging).
- After reader test round 3 (last): wording fixes (should go; all of it ships; no stored time goes stale; alert measured from approval). Left to the requester: manual step on a "sending" refund; fallback if the bank refuses refunds-only batches; bank accepts batches whole or in part; page for sending/settled refunds; time limit on a hung run; "within an hour" as criterion or assumption.
- Card changes proposed: criterion "reaches the bank within 10 minutes"; support time is the bank time; refunds out of the nightly batch; alert; known limit of 500 calls.
