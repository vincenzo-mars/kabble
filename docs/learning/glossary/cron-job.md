---
tags: [glossary]
---

# Cron job

A job started by the clock, on a schedule written in cron syntax (`0 3 * * *` = every day at 03:00). The name comes from the Unix `cron` daemon. Available in GitHub Actions (`on: schedule`) and in Supabase (`pg_cron`).

Sources:

- [POSIX, crontab](https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html)
- [GitHub docs, Events that trigger workflows: schedule](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule)
- [Supabase docs, Cron](https://supabase.com/docs/guides/cron)

## Related

- [Job](job.md)
- [Background job](background-job.md)
- [GitHub Actions](../technologies/github-actions.md)
- [Jobs: CI, background, cron](../concepts/jobs.md)
