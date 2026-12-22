---
tags: [glossary]
---

# Rolling update

Deploy strategy: start new containers, wait for their health checks, then stop the old ones, one batch at a time. Zero downtime.

Sources:

- [Kubernetes docs, Deployments: rolling update](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment)

## Related

- [Health check](health-check.md)
- [Replica](replica.md)
- [Orchestrator](orchestrator.md)
