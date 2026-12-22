---
tags: [technology, ci-cd]
---

# GitHub Actions

GitHub's automation service: YAML workflows in `.github/workflows/` run jobs on hosted VMs (runners) on events like a pull request or a push. `ci.yml` checks every PR; `deploy.yml` publishes the site on push to `main`. Each job gets only the permissions it declares (`permissions:`).
Source: [GitHub docs, Understanding GitHub Actions](https://docs.github.com/en/actions/get-started/understand-github-actions)

## Related

- [CI/CD](../glossary/ci-cd.md)
- [Job](../glossary/job.md)
- [Artifact (CI)](../glossary/artifact.md)
- [Least privilege](../glossary/least-privilege.md)
- [pnpm/setup](pnpm-setup.md)
- [GitHub Pages actions](github-pages-actions.md)
- [CI job permissions](../concepts/ci-job-permissions.md)
- [Jobs: CI, background, cron](../concepts/jobs.md)
