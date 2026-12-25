# merchant-app

Where a small business signs up, sees its money, gives some of it back and tries a till. The agent of a business can read the same money, and nothing more.

![The page of a café: what is on its way to its bank, its payments, payouts and refunds](docs/pictures/money.png)

The company is invented, and so is every business in it. No real money moves here.

## For whom

For cafés, clinics and plumbers. The team Merchants owns it: ask them before you change what the app promises.

| Component | What it is | Who may open it |
|---|---|---|
| `web` | The pages | Everybody |
| `assistant` | The same money for an agent, in MCP. It only reads | An agent with the key of its business |

| The first page | On a phone at night | The pretend card page |
|---|---|---|
| ![The first page: take cards today, have your money the next working day](docs/pictures/first-page.png) | ![The money of a café on a phone, in dark colours](docs/pictures/money-on-a-phone-at-night.png) | ![A customer chooses one of three pretend cards](docs/pictures/card-page.png) |

## Try it in five minutes

You need Node 26. The last command also needs Docker and [`pave`](https://github.com/pavedroads/platform-pave/blob/main/docs/install.md).

```sh
npm ci
npm test
pave app run
```

The last command says where `web` runs. A café has signed up there already. Put its key behind the address, and you are that café:

```text
http://localhost:<port>/key/the-key-of-corner-cafe-on-your-laptop-only-
```

Take a payment at the till, open a payment and give a part of it back. The apps around this one are played from [tests/stand-ins/](tests/stand-ins/), so nothing leaves your laptop, and their lists stay as they are.

## Where things stand

| Folder | What is in it |
|---|---|
| [openspec/](openspec/) | What the app promises. Each promise has a test of the same name |
| [app.yaml](app.yaml) | Who may open it, whom it asks, what it keeps |
| [src/web.ts](src/web.ts), [src/assistant.ts](src/assistant.ts) | The two components: every address they answer |
| [src/business/](src/business/) | Signing up, and the key |
| [src/money/](src/money/) | What is on its way, amounts and days |
| [src/neighbours/](src/neighbours/) | What we ask payments, refunds, payouts and the identity check |
| [src/pages/](src/pages/) | The pages, their style and the one script |
| [src/platform/](src/platform/) | What speaks with the platform. It comes from the starter |

There is no framework. A page is made here and is one piece: its style is in it, and it loads nothing from anywhere. Only the card page has a script, because the browser itself speaks with payments there. So a card never comes to us.

## How it is released

A merge into `main` runs in development, and then in staging. For production somebody asks and an approver says yes. Nobody writes a version by hand.

How to run it: [docs/run.md](docs/run.md). When it fails: [docs/when-it-fails.md](docs/when-it-fails.md).
