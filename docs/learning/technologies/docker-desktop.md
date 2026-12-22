---
tags: [technology, backend]
---

# Docker Desktop

Runs the Docker daemon in a hidden Linux VM on macOS; must be open for `supabase start`. Installed on the author's machine (CLI 29.10.2).
Source: [Docker docs, Docker Desktop](https://docs.docker.com/desktop/)

## Containers in production (general vs Phoebble)

- **General:** CI builds the image once, pushes it to a registry, an orchestrator pulls it by digest and runs replicas on Linux servers behind a load balancer; rolling updates with health checks; containers stateless, config and secrets injected via env.
- **Phoebble:** containers only locally (`supabase start`) and in CI (GitHub Actions runner VM, for pgTAP). Production is Supabase (BaaS, infrastructure not ours) + GitHub Pages (static files on a CDN). We ship only SQL migrations and Edge Function code.

Source: [The Twelve-Factor App](https://12factor.net/) (III Config, VI Processes, X Dev/prod parity)

## Related

- [Docker](../glossary/docker.md)
- [Daemon](../glossary/daemon.md)
- [Virtual machine (VM)](../glossary/virtual-machine.md)
- [Container](../glossary/container.md)
- [Registry](../glossary/registry.md)
- [Orchestrator](../glossary/orchestrator.md)
- [Digest](../glossary/digest.md)
- [Replica](../glossary/replica.md)
- [Load balancer](../glossary/load-balancer.md)
- [Rolling update](../glossary/rolling-update.md)
- [Health check](../glossary/health-check.md)
- [Stateless](../glossary/stateless.md)
- [Docker daemon on macOS](../concepts/docker-daemon.md)
