# web Specification

## Purpose

What a small business can do on our pages: sign up, take a payment, see its money, and give some of it back.

## Requirements

### Requirement: Only a real business gets a key

`web` SHALL ask the identity check whether a business is real, and SHALL save only one that is. The check gets name, address and company number, and nothing else.

#### Scenario: A café signs up

- **WHEN** a café fills in the form, and the identity check says that it is real
- **THEN** the café gets a long link, once, and is signed in

#### Scenario: Nobody knows this number

- **WHEN** the identity check does not find the company number
- **THEN** the form says so at that field, what was typed still stands there, and nothing is saved

#### Scenario: The identity check does not answer

- **WHEN** the identity check gives no answer
- **THEN** the page says that nothing was saved, and the same button works a minute later

### Requirement: The link is the key, and we keep only its digest

Whoever opens the link SHALL be signed in as that business for 30 days, by a cookie that no script can read and no other site can use. The key SHALL stand nowhere in our database or in our lines.

#### Scenario: The café opens its link on another phone

- **WHEN** somebody opens the link of the café
- **THEN** the page of the café opens there too

#### Scenario: Somebody reads our database and our lines

- **WHEN** somebody gets a copy of the table and of everything that `web` printed
- **THEN** there is no key in it that opens anything, and no name in the lines

### Requirement: Pressing twice does it once

Each form SHALL carry a key of its own, so the same press that arrives twice signs up one business, or gives money back once.

#### Scenario: Sign up is pressed twice

- **WHEN** the form of the café arrives a second time
- **THEN** there is one café, and the same link

#### Scenario: Give money back is pressed twice

- **WHEN** the form for a refund arrives a second time
- **THEN** `refunds` gets the same key both times

### Requirement: Everybody sees only their own money

`web` SHALL show a payment, and give money back for it, only when it belongs to the business that is signed in.

#### Scenario: The café next door

- **WHEN** the café next door opens a payment of Corner Café, or tries to give its money back
- **THEN** there is nothing at that address, and `refunds` is never asked

#### Scenario: Nobody is signed in

- **WHEN** somebody without a key opens the page with the money
- **THEN** the page says how to get in, and shows nothing of anybody

### Requirement: The page says what is on its way

`web` SHALL show what leaves with the next payout, and the next working day. `payouts` says it, after our fee and to the penny. While it does not, `web` SHALL count by itself what was taken since the last payout, minus what was given back since then, and say that this is before our fee.

#### Scenario: Two coffees since the last payout

- **WHEN** a café took £3.40 twice since its last payout, and gave £1.00 back
- **THEN** £5.80 is on its way

#### Scenario: A customer paid in the second before the payout

- **WHEN** a payment is older than the last payout, and the ledger heard of it only after it
- **THEN** it stands there as on its way, because we still owe it

#### Scenario: A busy weekend

- **WHEN** a café took more payments since its last payout than `payments` gives at once
- **THEN** all of them are in the sum. When there are too many to wait for, the page says "at least"

#### Scenario: Friday afternoon

- **WHEN** it is Friday afternoon
- **THEN** the money leaves on Monday

### Requirement: The form offers only what is left

`web` SHALL offer to give back what was taken with a payment, minus everything that went back of it before.

#### Scenario: A refund of last month

- **WHEN** a part of a payment went back long ago, and many other refunds came after it
- **THEN** the form offers the rest, and not all of it

### Requirement: A silent neighbour takes away only its own part

When `payments`, `refunds` or `payouts` does not answer, the page SHALL still open within 2.5 seconds, show the other parts, and say which one is missing.

#### Scenario: Refunds does not answer

- **WHEN** `refunds` is silent and the café opens its page
- **THEN** payments and payouts stand there, and the page says that it can't show the refunds

### Requirement: A no is a sentence for a person

Whatever goes wrong with a refund, the page SHALL say it in a sentence, and what was typed SHALL still stand in the form.

#### Scenario: More than is left

- **WHEN** the café wants to give back more than is left of a payment
- **THEN** the page shows the sentence of `refunds`, and the amount that was typed

### Requirement: A card never comes to us

The till SHALL open a card page whose browser calls `payments` by itself. That page SHALL be able to reach no other address.

#### Scenario: A customer pays at the till

- **WHEN** a customer chooses a card and pays
- **THEN** the browser calls `payments` with a key for this payment, and `web` hears nothing of the card

#### Scenario: The bank of the card takes its time

- **WHEN** `payments` says that the bank has not answered yet
- **THEN** the page asks again with the same key, until there is a yes or a no

### Requirement: A page is one piece

Each page SHALL bring its style and its script with it and load nothing, from us or from anybody else. During a release two versions answer side by side, and a page must not mix them.

#### Scenario: A page during a release

- **WHEN** a browser opens any page of ours
- **THEN** it asks for nothing more, and the rules of the page forbid it to

### Requirement: Nobody else can use our pages

What a person typed SHALL never become a part of a page, and a form SHALL count only when it comes from a page of ours.

#### Scenario: A café called script

- **WHEN** a business signs up with a piece of HTML as its name
- **THEN** the page shows these letters, and runs nothing

#### Scenario: Another page presses the button

- **WHEN** a page at another address sends our form for a refund with the browser of the café
- **THEN** the answer is a no, and `refunds` is never asked
