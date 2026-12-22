<!-- Status: DRAFT, NOT APPROVED. Linear, team Mobile. Planned status of the card: To refine. -->

# Reset link request

## Context

A user who forgot their password can request a reset link from the app and receive it by email. This is the first step of the [password reset](FEATURE.md). This card does not include the "New password" page, where the user chooses the new password.

## User story

As a user who forgot their password, I want to receive a reset link by email, so that I can get back into my account without contacting support.

## Acceptance criteria

- When a signed-out user taps "Forgot password?" on the sign-in page, the app shows a page with a field for the email address of the account.
- When a user submits the email address of an existing account, the page shows "If an account exists for this address, we sent you a link", and the user receives an email with the reset link.
- When a user submits an email address that has no account, the page shows the same message, so nobody can find out which addresses have an account.
- When a user submits the same address for the fourth time within an hour, the page shows "Too many requests, try again later", and the user receives no email. The limit is the same for addresses with and without an account.

## Design

["Password reset" in the app's design file](https://www.figma.com/design/Rs7Mobile/App?node-id=42-7)

## Open points

| # | Question | Who decides |
| --- | --- | --- |
| 1 | How long does a reset link stay valid? If the time is short, more users will find that the link has expired. If the time is long, someone else who reads the email has more time to use the link. | Product owner |
| 2 | What does the user see after submitting an empty field or an address written in a wrong format? Without an error, the user waits for an email that never arrives. | Product owner and designer |
| 3 | If this card is released before the "New password" page exists, what does the reset link open? Without that page, a user who taps the link cannot finish the reset. | Product owner |

---

<!-- Fine della card. Quello che segue non va nel tracker. -->

## Decisions behind the card

- It is the only card in the scope and stays one slice; the project has no other card.
- The missing decisions stay open points of the card.
- Outline approved, the roles in "Who decides" included.
- Left out: the rules of the new password, the sign-in after saving and the sign-out of the other devices.
- To confirm: the limit of 3 links an hour also holds for addresses with no account. It is the reading of "an address" in `FEATURE.md`.
