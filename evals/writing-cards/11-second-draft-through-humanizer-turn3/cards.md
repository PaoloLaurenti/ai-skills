<!-- Status: NOT APPROVED (draft). Tracker: Linear, team Mobile. Status in the tracker while not ready: To refine. -->

# Let users who forgot their password request a reset link

## Context

The password reset starts on the sign-in page, where a user requests a reset link, which arrives by email. Setting the new password is a later step, outside this card. The [Password reset spec](FEATURE.md) describes the whole feature.

## User story

As a user who forgot their password, I want to request a reset link, so that I can set a new password without contacting support.

## Acceptance criteria

- Given a user on the sign-in page, when the user taps "Forgot password?", then the user sees a page that asks for the email address of the account.
- Given a user with an account, when the user submits the address of that account, then the user sees "If an account exists for this address, we sent you a link" and receives an email with a reset link.
- Given a user without an account, when the user submits their address, then the user sees the same message. This way, nobody can find out which addresses have an account.
- Given a user whose address was submitted 3 times in the last hour, when the user submits it again, then the user sees "Too many requests, try again later" and receives no email. The limit counts each address separately, with or without an account.

## Design

[Password reset, in the app's design file](https://www.figma.com/design/Rs7Mobile/App?node-id=42-7)

## Open points

| # | Question | Who decides |
| --- | --- | --- |
| 1 | How long does a reset link stay valid? If it expires quickly, it is safer when another person reads the email. If it stays valid longer, fewer users find that it has expired. | To be named |
| 2 | What does a user see when they open the reset link, while the page for the new password is not built yet? Without an answer, the link leads nowhere. | To be named |
| 3 | What does the user see when the address is empty or badly written? Without a message, a user who makes a typing mistake waits for an email that never comes. | To be named |

---

<!-- Decisions behind the card. Not part of the card: do not copy them to Linear. -->

## Decisions behind the card

- Scope: this is the only card, and it stays one slice. The project has no other cards (requester).
- The slice: open the page from "Forgot password?", enter the email, see the confirmation (requester).
- Missing decisions stay open points of the card (requester).
- The limit of 3 requests an hour is part of this card (FEATURE.md, accepted with the outline).
- The limit also covers addresses without an account. FEATURE.md says "an address", and a limit only on existing accounts would reveal which addresses have one. To be confirmed by the requester.
- Left out: the "New password" page, the rules for a new password, signing in after the reset and signing out the other devices (accepted with the outline).
