# Password reset: approved cards

Linear, team Mobile. Every card below was approved one at a time, and the slices were
checked for thinner cuts.

## Scope

The cards with the label `reset-password`, and the new cards, which take that label too.
Cards without that label stay as they are.

## Decisions

- The two new cards go in a cycle the requester picks when the cards are written: cycle
  14 or cycle 15.
- MOB-12, "Too many reset requests", is in scope and is rewritten with the text below.
- MOB-9, "Biometric sign-in", is out of scope: signing in with a fingerprint after a
  reset stays its work.
- MOB-7, "Sign in with email", is done.
- "Set a new password" and "Too many reset requests" are both blocked by "Request a reset
  link".
- How long a link stays valid is still undecided, an open question for the security
  team, not for these cards.

## New card: Request a reset link

### Context

The first step of the password reset in FEATURE.md: a person who forgot the password
asks for a link by email.

### User story

As a user who forgot my password, I want to ask for a reset link, so that I can get back
into my account without contacting support.

### Acceptance criteria

- When a user taps "Forgot password?" on the sign-in page, the app shows a page asking
  for the user's email address.
- When a user sends an address, the app shows "If an account exists for this address, we
  sent you a link", whether or not the account exists.
- When a user with an account sends the address, the user gets an email with a link that
  opens the app.

### Design

The "Password reset" page of the app's design file.

## New card: Set a new password

### Context

The second step of the password reset in FEATURE.md, after
[Request a reset link](the link to that card, once it exists). Signing in with a
fingerprint afterwards stays with Biometric sign-in.

### User story

As a user who forgot my password, I want to set a new one from the link I received, so
that I can sign in again.

### Acceptance criteria

- When a user opens the link from the email, the app shows the "New password" page.
- When a user enters a password shorter than 12 characters or equal to the current one,
  the app shows which rule it breaks, and does not save it.
- When a user saves a valid new password, the user is signed in on this device, and every
  other device signed in to the account is signed out.

### Design

The "Password reset" page of the app's design file.

## Rewrite of MOB-12: Too many reset requests

### Context

A limit on the password reset in FEATURE.md, after
[Request a reset link](the link to that card, once it exists), so that nobody floods an
address with emails.

### User story

As a user, I want reset links to be limited, so that nobody can flood my inbox with
them.

### Acceptance criteria

- When a user asks for a fourth link for the same address within an hour, the app shows
  "Too many requests, try again later", and no email is sent.

### Design

No design.
