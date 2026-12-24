---
tags: [concept, deep-dive]
---

# CI job permissions

## Concept

Each GitHub Actions job gets its own `GITHUB_TOKEN`, with only the scopes declared under `permissions:`. Split the workflow so the powerful permission lives in the job that runs the least third-party code.

## Why it exists

`pnpm install` runs code from hundreds of packages, install scripts included. A compromised package (supply chain attack) runs with the token of the job it is installed in:

- with `pages: write` it could publish a malicious page on the site;
- with `contents: read` it can only read code that is already public.

## In the project

`.github/workflows/deploy.yml`:

- `build`: `contents: read` only; installs dependencies and builds.
- `deploy`: `pages: write`, `id-token: write`; runs only GitHub's official `deploy-pages` action, no npm code.

## Related

- [Least privilege](../glossary/least-privilege.md)
- [Supply chain (software)](../glossary/supply-chain.md)
- [Job](../glossary/job.md)
- [CI/CD](../glossary/ci-cd.md)
- [GitHub Actions](../technologies/github-actions.md)
- [Jobs: CI, background, cron](jobs.md)

## Sources

- [GitHub docs, Controlling permissions for GITHUB_TOKEN](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/controlling-permissions-for-github_token)
- [GitHub docs, Security hardening for GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/security-hardening-for-github-actions)
