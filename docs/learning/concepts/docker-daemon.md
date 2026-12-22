---
tags: [concept, deep-dive]
---

# Docker daemon on macOS

## Concept

`docker` (CLI) → Unix socket → `dockerd` (daemon) → pulls images, starts containers. Containers are a Linux kernel feature, so on macOS Docker Desktop runs the daemon inside a hidden Linux VM.

## Why it exists

The CLI is only a client: closing Docker Desktop stops the VM and the daemon, and every `docker` command fails with "cannot connect to the Docker daemon".

## In the project

`pnpm exec supabase start` asks the daemon to pull the Supabase images and start about ten containers: Postgres, PostgREST (REST API), GoTrue (Auth), Kong (API gateway), Realtime, Studio, and others. Data survives `supabase stop` in Docker volumes.

## Related

- [Daemon](../glossary/daemon.md)
- [Docker](../glossary/docker.md)
- [Virtual machine (VM)](../glossary/virtual-machine.md)
- [Kernel](../glossary/kernel.md)
- [Container](../glossary/container.md)
- [Volume](../glossary/volume.md)
- [Docker Desktop](../technologies/docker-desktop.md)
- [Supabase CLI](../technologies/supabase-cli.md)

## Sources

- [Docker docs, Docker architecture](https://docs.docker.com/get-started/docker-overview/#docker-architecture)
- [Supabase docs, Local development](https://supabase.com/docs/guides/local-development)
