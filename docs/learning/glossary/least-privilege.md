---
tags: [glossary]
---

# Least privilege

Give each user, key or job only the permissions it needs, nothing more. In our workflows: the build job can only read the repo; only the deploy job can write to Pages.

Sources:

- [NIST CSRC Glossary, least privilege](https://csrc.nist.gov/glossary/term/least_privilege)
- [GitHub docs, Controlling permissions for GITHUB_TOKEN](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/controlling-permissions-for-github_token)

## Related

- [Publishable key / secret key](api-keys.md)
- [Supply chain (software)](supply-chain.md)
- [Job](job.md)
- [RLS (Row Level Security)](rls.md)
- [CI job permissions](../concepts/ci-job-permissions.md)
