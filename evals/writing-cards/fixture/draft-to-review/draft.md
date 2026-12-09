# Ask for a reset link

## Context

People who forget their password can ask for a reset link from the app. The confirmation never says whether an account exists for the address. This card covers the request of the link only; the email and the "New password" page come in later cards.

## User story

As a person who forgot my password, I want to ask for a reset link, so that I can set a new password without contacting support.

## Acceptance criteria

- As a user, when I tap "Forgot password?" on the sign-in page, a page opens and asks for the email address of my account.
- As a user, when I send the address of my account, I see the confirmation, and the link in the email stays valid for a while, after which it no longer opens the "New password" page and I have to ask for a new one.
- As a user, when I send an address with no account, I see the same confirmation. The confirmation never says whether an account exists for the address.

## Design

The "Password reset" page of the app's design file.
