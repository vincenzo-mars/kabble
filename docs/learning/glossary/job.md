---
tags: [glossary]
---

# Job

A unit of work run without user interaction. In GitHub Actions: a group of steps running on one fresh runner VM, with its own `GITHUB_TOKEN` permissions; the jobs of a workflow run in parallel unless `needs` orders them.

Sources:

- [GitHub docs, Using jobs in a workflow](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/using-jobs-in-a-workflow)

## Related

- [CI/CD](ci-cd.md)
- [Background job](background-job.md)
- [Cron job](cron-job.md)
- [GitHub Actions](../technologies/github-actions.md)
- [Jobs: CI, background, cron](../concepts/jobs.md)
- [CI job permissions](../concepts/ci-job-permissions.md)
