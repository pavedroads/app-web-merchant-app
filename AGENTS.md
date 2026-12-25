# For agents that work on merchant-app

- What the app must do stands in `openspec/`. A change begins there: a requirement with a scenario, then a test with the name of that scenario, then the code.
- `npm ci`, then `npm test`. All tests have to pass before you open a pull request. A test must be able to fail: see it fail once.
- `src/main.ts` starts one component by its name. `src/web.ts` and `src/assistant.ts` are its two components. `src/platform/` speaks with the platform: use it, and change it only when the task says so.
- `app.yaml` says who may call the app, whom it calls, and what it keeps. Propose a change there in the pull request and say why. A person decides.
- Leave alone: `.github/`, the first line of the `Dockerfile`, and each step in `tables/` that is already on `main`.
- Never write a real name, an account or a secret into code, tests or lines. `print` drops every field that is not on its list. Don't widen the list on your own.
- `assistant` only reads. Never give it a tool that changes something.
- A page loads nothing, from us or from anybody else. A picture is a drawing in `src/pages/pictures.ts`, and the style lies in `src/pages/style.css`.
- Look at a page before you say that it is done: on a phone and a desktop, light and dark, with the keyboard only, and with a neighbour that does not answer.
- No new package without a good reason in the pull request. Versions are exact.
- Write short sentences and plain words. Say app, component, alarm.
