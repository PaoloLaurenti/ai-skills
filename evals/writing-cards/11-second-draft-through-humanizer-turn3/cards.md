# Cards: Password reset (Linear, team Mobile)

## Reset link request — NOT APPROVED (draft 1)

Status in the tracker: To refine (skeleton card, has open points).

### Decisions behind the card

- Scope: only this card. The project has no other cards. It stays one slice. (Requester, in the conversation.)
- The structure follows `dor.md`: Context, User story, Acceptance criteria, Design. Open points is added because the card is a skeleton.
- The requester has no other decisions to give. What is missing stays an open point of the card.
- The limit of 3 requests an hour belongs to asking for the link. It stays out to keep a single slice. No card covers it yet.
- Who decides the open points: not given by the requester or the sources, so "Not assigned yet".
- The Figma frame was not read: no Figma tool was available. The card only links it.

### Card

# Reset link request

## Context

This card is the first step of the [Password reset](FEATURE.md) feature: asking for a reset link. It does not build the "New password" page or the limit of 3 requests an hour for each address.

## User story

As a user who forgot my password, I want a reset link, so that I do not need support.

## Acceptance criteria

- As a user on the sign-in page, when I tap "Forgot password?", I see a page that asks for my email address.
- As a user with an account, when I submit my email address, the page says "If an account exists for this address, we sent you a link".
- As a user without an account, when I submit my email address, the page shows the same message. This way, nobody can find out which addresses have an account.

## Design

[The "Password reset" page](https://www.figma.com/design/Rs7Mobile/App?node-id=42-7) of the app's design file.

## Open points

| # | Question | Who decides |
|---|----------|-------------|
| 1 | Does this card send the email with the link? If it does not, the page says a link was sent, but no email comes. If it does, the link opens a page that this card does not build. Also, nobody has decided when a link expires. | Not assigned yet |
| 2 | What does the page show when the address is empty or not valid, for example without "@"? The feature spec does not say. | Not assigned yet |
| 3 | What does the page show when the request fails, for example with no connection? The feature spec does not say. | Not assigned yet |
