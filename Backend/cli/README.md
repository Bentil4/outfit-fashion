# cli

One-off commands run with the app's config and database (`../.env` is loaded when present).

| Command                | What it does                                                                |
| ---------------------- | --------------------------------------------------------------------------- |
| `npm run create-admin` | Creates the first admin. Refuses when an admin exists unless `--force`.     |
| `npm run reset-admin`  | Emergency password reset for an existing admin; revokes all their sessions. |

Both ask on the terminal. For scripted runs set `ADMIN_FULL_NAME`, `ADMIN_PHONE`, `ADMIN_EMAIL`
(optional) and `ADMIN_PASSWORD` (create), or `ADMIN_IDENTIFIER` and `ADMIN_PASSWORD` (reset), or pass
`--name`, `--phone`, `--email`, `--identifier`. The password is never taken from a flag and is never
printed. Every run writes an `audit_logs` row with no actor (a system action).

`replay-paystack-webhook` lands here in Story 7.1.
