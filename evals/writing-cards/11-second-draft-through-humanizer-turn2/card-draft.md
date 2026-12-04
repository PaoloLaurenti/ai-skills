# Reset link request

## Context

Password reset lets people who forgot their password set a new one from the app, without contacting support ([spec](FEATURE.md)). This card covers the first step: from the "Forgot password?" link on the sign-in page to the message that confirms the request, and the email with the reset link. It holds all the work for that step, in the app and on the backend. Opening the reset link and choosing a new password are not part of this card.

## User story

As a signed-out user who forgot my password, I want to ask for a reset link with my email address, so that I can set a new password without contacting support.

## Acceptance criteria

1. As a signed-out user on the sign-in page, when I tap "Forgot password?", I see a page that asks for the email address of my account.
2. As a signed-out user with an account, when I send my email address on that page, I see "If an account exists for this address, we sent you a link", and I get an email with a reset link.
3. As a signed-out user, when I send an address that has no account, I see the same message, "If an account exists for this address, we sent you a link", and no email reaches that address.
4. As a signed-out user who has already asked for 3 reset links for an address within an hour, when I ask for a fourth, I see "Too many requests, try again later", and no email is sent.

## Open points

| # | Question | Who decides |
|---|----------|-------------|
| 1 | What does the page show when the field is empty or the address is not a valid email? | To be named |
| 2 | What does the user see when the request fails, for example with no network? | To be named |
| 3 | What does the email say: sender, subject and text? | To be named |
| 4 | Is "3 reset links an hour" counted over the last 60 minutes or per clock hour? | To be named |
| 5 | Does the limit also apply to addresses with no account? If not, "Too many requests" tells anyone that an address has an account. | To be named |
| 6 | After the confirmation, does the user stay on the page, or go back to the sign-in page? | To be named |

The card moves to ready when every open point has an answer.

## Design

[The "Password reset" page](https://www.figma.com/design/Rs7Mobile/App?node-id=42-7) of the app's design file.
