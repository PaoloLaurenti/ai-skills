# Reset link request

## Context

This card is the first part of [Password reset](FEATURE.md). With Password reset, a user who forgot their password can set a new one in the app. In this card, the user gives the email address of their account and asks for a reset link. Choosing the new password comes in a later card.

## User story

As a user who forgot my password, I want to ask for a reset link from the app, so that I do not have to contact support.

## Acceptance criteria

- A user on the sign-in page taps "Forgot password?" and sees a page that asks for the email address of the account.
- A user with an account submits their email address and sees "If an account exists for this address, we sent you a link".
- A user who submits an email address with no account sees the same message. This way, no one can find out which email addresses have an account.

## Design

[The "Password reset" page](https://www.figma.com/design/Rs7Mobile/App?node-id=42-7) of the app's design file.

## Open points

| # | Question | Who decides |
| --- | --- | --- |
| 1 | Does this card send the real email with the reset link? If yes, the link must open a page, but there is no card for the "New password" page yet. If no, the card is done when the page shows the message. | Product owner |
| 2 | What does the user see after submitting an empty field or an email address that is not valid? [Password reset](FEATURE.md) does not say. | Product owner |
