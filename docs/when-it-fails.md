# When merchant-app fails at 3 am

Nobody expects you to mend the code at night. Bring back what worked, then write down what you saw.

A business loses nothing while this app is down. Customers still pay at payments, and money still leaves for the bank. Its owner only can't see it.

1. **Was there a release today?** `pave app status merchant-app` says so. Then go back, that takes less than five minutes:

   ```sh
   pave release rollback merchant-app --reason "what you saw"
   ```
2. **No release?** Look at the last lines: `pave app logs merchant-app`.

   | You read | It means | Do this |
   |---|---|---|
   | `a part is missing`, with `called payments`, `refunds` or `payouts` | That app does not answer. Our pages open and say which part is missing | Nothing here. Look at that app: its team is on call too |
   | `a part is missing`, with `called identity-check` | The partner does not answer, so nobody can sign up. Everybody else sees their money | Look at the page of the partner. If it takes longer than an hour, write to them |
   | `a refund got no answer` | refunds was silent when a business pressed the button. Pressing again gives the money back only once | Look at refunds |
   | `a page failed`, with `at` | A mistake in our code. `at` names the file and the line | Go back if it is new. Else leave it for the morning, if only a few pages fail |
   | `an agent got no answer` | The same as the first line, for an agent | Look at the app in `called` |
   | `a call failed`, with `at` | The same as `a page failed`, for an agent | The same |
   | `failed`, right after a start | The program can't start. `at` says where: a setting, a secret or the database | Compare `app.yaml` with the last version that ran |
   | `waits for the database` | Our own database gives no answer. Nobody can sign in or sign up | `pave app status merchant-app` shows it. After ten minutes call Platform |
   | `called payments: blocked` | `app.yaml` here or there does not allow this call | Nothing at night, unless it is new. Then go back |
   | `did not end well` | Something took too long when the program stopped. The platform starts the next one | Nothing, if the next one runs |
   | Nothing at all | It may not be this app | `pave app list` shows what else is down |
3. **A business says that it can't get in?** Its link is its key, and we keep only a digest of it. Nobody can look the link up. It signs up again, or waits for the morning.
4. **Somebody else has the link of a business?** Then they see its money and can give money back. Delete its row in `businesses`: the link opens nothing from then on. Two people look at it together.
5. **It goes on hurting somebody?** `pave app pause merchant-app` stops it and keeps its data. One person is enough for that.

In the morning the team reads what you wrote, and adds a line to this table.
