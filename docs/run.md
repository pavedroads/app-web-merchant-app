# How to run merchant-app

## On your laptop

| Command | What it does |
|---|---|
| `npm ci` | Fetches the packages, exactly as they stand in `package-lock.json` |
| `npm test` | Checks the types and runs every test. It takes seconds and needs nothing else |
| `npm run build` | Puts everything the image needs into `build/` |
| `pave app run` | Starts both components with a small database of their own and made-up secrets |
| `pave app check` | The same checks as on a pull request, and a plan of what would change |

`tables/test-data.sql` holds a café for your laptop. Its link is `/key/the-key-of-corner-cafe-on-your-laptop-only-`. This key opens nothing anywhere else.

## In our environments

A merge into `main` runs in development by itself, and then in staging. For production somebody asks, and an approver says yes: `pave release promote merchant-app`.

Try a change in staging. In development nobody can sign up, because the partner that knows real businesses has no address there.

| What you want to know | Where |
|---|---|
| Does it run, and which version? | `pave app status merchant-app` |
| What does it print? | `pave app logs merchant-app` |
| Everything on one page | `pave app open merchant-app` |

## The agent of a business

`assistant` speaks MCP at `POST /mcp`. An agent brings the key of its business, which is the last part of the link:

```sh
curl -H "Authorization: Bearer the-key-of-corner-cafe-on-your-laptop-only-" -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "list_payments", "arguments": {}}}' \
  http://localhost:<port>/mcp
```

In our environments the address is `http://assistant-merchant-app.<environment>.pavedroads.localhost:7080/mcp`.

There are three tools: `list_payments`, `list_refunds` and `list_payouts`. What a person typed is marked as data in the answer.

## A program that plays a café

It uses the same forms as a person, and needs no browser:

1. `GET /sign-up`. The page holds a hidden field `key` with 43 characters. That will be the key of the café.
2. `POST /sign-up` as a form with `key`, `name`, `address` and `company-number`. The answer is 201 and a cookie. The same form again is the same café.
3. `GET /till/card?amount=1`. The name of the café for payments stands in `data-business="biz_…"`. Its customers pay at payments directly.
4. `POST /refunds` as a form with `payment`, `amount` (such as `3.40`), `reason` and `idempotency-key`. The answer is 303.

## How it starts and stops

The platform starts the image with the name of a component from `app.yaml`. The program makes the tables that are missing, answers `/health`, and prints `ready`. When it has to stop, it takes nothing new, finishes what it began, and ends.

Settings and secrets stand in `app.yaml`. The only secret is `IDENTITY_CHECK_KEY`, for the partner that knows real businesses. Each environment has its own, and without it `web` does not start there:

```sh
pave secret set merchant-app/IDENTITY_CHECK_KEY --env staging
```

You type the value and see nothing. In production somebody else says yes to it. A new one replaces the old one by itself.
