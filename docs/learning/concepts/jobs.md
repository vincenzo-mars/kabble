---
tags: [concept, deep-dive]
---

# Jobs: CI, background, cron

## Concept

A job is a unit of work run without user interaction. What changes is who starts it and where it runs:

| Kind           | Started by                          | Runs on                                    | Example                                |
| -------------- | ----------------------------------- | ------------------------------------------ | -------------------------------------- |
| CI job         | a repo event (PR, push)             | a fresh runner VM, destroyed at the end    | `web` in `ci.yml`: build, lint, test   |
| Background job | the application, often via a queue  | the app's server, outside request/response | send an email after signup             |
| Cron job       | the clock (`0 3 * * *` = daily 3am) | wherever the scheduler lives               | purge inactive anonymous users nightly |

They overlap: GitHub Actions accepts `on: schedule` (a cron-started CI job), Supabase runs cron jobs inside Postgres with `pg_cron`.

## In the project

- CI jobs: `web` (`ci.yml`), `build` and `deploy` (`deploy.yml`).
- No background or cron jobs yet.

## Related

- [Job](../glossary/job.md)
- [Background job](../glossary/background-job.md)
- [Cron job](../glossary/cron-job.md)
- [CI/CD](../glossary/ci-cd.md)
- [GitHub Actions](../technologies/github-actions.md)
- [CI job permissions](ci-job-permissions.md)

## Sources

- [GitHub docs, Using jobs in a workflow](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/using-jobs-in-a-workflow)
- [POSIX, crontab](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html)
- [Supabase docs, Cron](https://supabase.com/docs/guides/cron)
