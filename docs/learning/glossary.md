# Glossary

Technical jargon met while building Phoebble. One entry per term, alphabetical, with a short explanation, how it shows up in the project, and an authoritative source.

## API gateway

Single entry point that receives every API request and routes it to the right service. In the local Supabase stack this is Kong, in front of PostgREST, Auth, Realtime and Edge Functions.

Sources:

- [Supabase docs, Architecture](https://supabase.com/docs/guides/getting-started/architecture)

## Artifact (CI)

A file or bundle produced by one CI job and handed to another or kept for download. Here: `build/` packed by `upload-pages-artifact`, published by `deploy-pages`.

Sources:

- [GitHub docs, Storing workflow data as artifacts](https://docs.github.com/en/actions/tutorials/store-and-share-data)

## BaaS

Backend-as-a-Service: a provider runs database, auth, APIs and their infrastructure for you; you ship only schema and code. Supabase is our BaaS: no servers or containers to operate in production.

Sources:

- [Supabase docs, Architecture](https://supabase.com/docs/guides/getting-started/architecture)

## CI/CD

Continuous Integration: every change is built and tested automatically (our `ci.yml` on each PR). Continuous Delivery/Deployment: a passing change is released automatically (our `deploy.yml` on `main`).

Sources:

- [GitHub docs, About continuous integration](https://docs.github.com/en/actions/get-started/continuous-integration)

## CLI

Command-line interface: a program driven by typed commands in a terminal (e.g. `docker`, `supabase`, `pnpm`), as opposed to a graphical app.

Sources:

- [MDN, Command line crash course](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Environment_setup/Command_line)

## Container

A running instance of an image: an isolated process with everything it needs (filesystem, libraries, config), behaving the same on any machine. Image is to container as class is to object. `supabase start` runs each Supabase service as a container.

Sources:

- [Docker docs, What is a container?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/)

## Contrast ratio

How distinguishable text is from its background, from 1:1 to 21:1 (WCAG). Minimum 4.5:1 for body text, 3:1 for large text and UI parts. Our red accent is 3.6:1 on the background: buttons and titles only.

Sources:

- [W3C, WCAG 2.2 SC 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## Daemon

A process that runs in the background without a user interface, waiting for requests. The Docker daemon (`dockerd`) actually runs the containers; the `docker` CLI only sends it commands.

Sources:

- [Docker docs, Docker architecture](https://docs.docker.com/get-started/docker-overview/#docker-architecture)

## Deep link

A URL that opens a page inside the app directly (e.g. `/leaderboard/normal/` shared with a friend), not the home page. On a static host it works only if the server answers that path: for us, the `404.html` fallback.

Sources:

- [SvelteKit docs, adapter-static: fallback page](https://svelte.dev/docs/kit/adapter-static#Options-fallback)

## Design token

A named design value (color, spacing, font) defined once and reused everywhere, here as CSS custom properties in `src/lib/styles/tokens.css` (`var(--color-bg)`). Change the token, the whole UI follows.

Sources:

- [W3C Design Tokens Community Group, Format spec](https://www.designtokens.org/tr/drafts/format/)
- [MDN, Using CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties)

## Digest

Content hash of an image (`myapp@sha256:9f86…`). Immutable: same digest, same bytes. Production deploys pin the digest, not a tag, so every replica runs exactly the tested image. Same idea as the integrity hashes in a lockfile.

Sources:

- [OCI Image Spec, Descriptors: digests](https://github.com/opencontainers/image-spec/blob/main/descriptor.md#digests)
- [Docker docs, Pull an image by digest](https://docs.docker.com/reference/cli/docker/image/pull/#pull-an-image-by-digest-immutable-identifier)

## Docker

Tool that builds, runs and manages containers. Flow: `docker` CLI → daemon → pulls image → starts container. On macOS the daemon runs inside a hidden Linux VM (Docker Desktop or OrbStack), since containers are a Linux kernel feature.

Sources:

- [Docker docs, Overview](https://docs.docker.com/get-started/docker-overview/)

## Dockerfile

Text file listing the steps to build an image (`FROM`, `RUN`, `COPY`, `CMD`); each step produces a layer. We use Supabase's prebuilt images and write none.

Sources:

- [Docker docs, Dockerfile reference](https://docs.docker.com/reference/dockerfile/)

## Environment variable

A named value given to a program by its environment, not written in the code (`PUBLIC_SUPABASE_URL`). Same code, different config per environment (local, CI, production). Kept in `.env` (git-ignored); `.env.example` lists the names. In SvelteKit only `PUBLIC_*` variables reach the browser.

Sources:

- [The Twelve-Factor App, III Config](https://12factor.net/config)
- [SvelteKit docs, $env/static/public](https://svelte.dev/docs/kit/$env-static-public)

## Fallback

A backup option used when the primary one is not available.
In the project: GitHub Pages serves `404.html` for any URL it does not know; SvelteKit's `adapter-static` generates that file as a single-page-app entry point, so deep links like `/play/solo/` still load the app.

Sources:

- [SvelteKit, adapter-static: fallback](https://svelte.dev/docs/kit/adapter-static)
- [GitHub Docs, Creating a custom 404 page for your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)

## Hash

Fixed-length fingerprint computed from data (e.g. SHA-256); changing one byte changes it completely. Used for image digests, lockfile integrity, git commits.

Sources:

- [NIST, FIPS 180-4 Secure Hash Standard](https://csrc.nist.gov/pubs/fips/180-4/upd1/final)

## Health check

Periodic probe (e.g. an HTTP request) telling the orchestrator whether a container is ready and alive; failing containers get no traffic or are restarted.

Sources:

- [Kubernetes docs, Liveness, readiness and startup probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)

## Hook

A function the framework calls at a fixed moment, letting you plug in your own logic. `src/hooks.client.ts` exports `handleError`, which SvelteKit calls on every client-side error.

Sources:

- [SvelteKit docs, Hooks](https://svelte.dev/docs/kit/hooks)

## i18n

Internationalization: preparing an app to support multiple languages (18 letters between the "i" and the "n").

Sources:

- [W3C, Internationalization](https://www.w3.org/International/)

## Image

Read-only package with everything needed to start a program: base filesystem, libraries, the program, its start command. Built with `docker build` or downloaded with `docker pull`. Named `owner/name:tag`.

Sources:

- [Docker docs, What is an image?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/)

## Immutability (deployments)

A running container is never modified: to change something, build a new image and replace the containers. What was tested in CI is bit-for-bit what runs.

Sources:

- [The Twelve-Factor App, V. Build, release, run](https://12factor.net/build-release-run)

## Kernel

Core of the operating system: manages processes, memory, files and devices. Containers rely on Linux kernel features, hence the Linux VM on macOS.

Sources:

- [The Linux Kernel documentation](https://docs.kernel.org/)

## Layer

One step of an image build, storing only the file differences from the previous step. Images are stacks of layers; shared layers are downloaded and stored once. A running container adds a temporary writable layer on top.

Sources:

- [Docker docs, Understanding image layers](https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/)

## Least privilege

Give each user, key or job only the permissions it needs, nothing more. In our workflows: the build job can only read the repo; only the deploy job can write to Pages.

Sources:

- [NIST CSRC Glossary, least privilege](https://csrc.nist.gov/glossary/term/least_privilege)
- [GitHub docs, Controlling permissions for GITHUB_TOKEN](https://docs.github.com/en/actions/writing-workflows/choosing-what-your-workflow-does/controlling-permissions-for-github_token)

## Load balancer

Component that spreads incoming requests across several replicas, skipping unhealthy ones.

Sources:

- [Kubernetes docs, Service](https://kubernetes.io/docs/concepts/services-networking/service/)

## Locale

A language (optionally with region) identified by a BCP 47 tag, e.g. `it`, `en-US`.

Sources:

- [MDN, Intl: locale identification](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl#locale_identification_and_negotiation)

## Lockfile

A file (`pnpm-lock.yaml`) recording the exact resolved version of every dependency, direct and transitive. Committed to git so every machine and CI install exactly the same tree.

Sources:

- [pnpm docs, pnpm install --frozen-lockfile](https://pnpm.io/cli/install#--frozen-lockfile)

## OCI

Open Container Initiative: the open standard defining image and runtime formats, so images work across Docker, Kubernetes and other tools.

Sources:

- [Open Container Initiative](https://opencontainers.org/)

## Orchestrator

Software that decides which servers run which containers, how many replicas, and restarts or replaces them when they fail. Examples: Kubernetes, AWS ECS, Google Cloud Run.

Sources:

- [Kubernetes docs, Overview](https://kubernetes.io/docs/concepts/overview/)

## PATH

Environment variable listing the folders where the shell looks for commands. A newly installed command is "not found" until its folder is in `PATH` and the shell has been restarted.

Sources:

- [POSIX, Environment variables: PATH](https://pubs.opengroup.org/onlinepubs/9799919799/basedefs/V1_chap08.html)

## Phantom dependency

A package your code imports without declaring it in `package.json`, working only because another dependency happened to install it. It breaks silently when that dependency changes. pnpm's strict `node_modules` layout prevents it.

Sources:

- [pnpm docs, Motivation](https://pnpm.io/motivation)

## Placeholder

Something that temporarily occupies the place of the real thing, so the surrounding structure can exist before the content does.
In the project: routes such as `/leaderboard/[difficulty]` are created with a minimal page ("coming soon") so the URL structure is fixed before the feature is built.
Not to be confused with the HTML `placeholder` attribute, which is the hint text shown inside an empty input.

Sources:

- [MDN, HTML attribute: placeholder](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/placeholder) (the HTML meaning, for contrast)

## Publishable key / secret key

Supabase API keys. **Publishable** (`sb_publishable_…`, formerly "anon key"): safe in the browser, grants only what RLS allows. **Secret** (`sb_secret_…`, formerly "service_role"): bypasses RLS, server-side only, never in frontend code or git.

Sources:

- [Supabase docs, Understanding API keys](https://supabase.com/docs/guides/api/api-keys)

## Registry

Online store of images (Docker Hub, GitHub Container Registry, AWS ECR). CI pushes images there; servers pull from it.

Sources:

- [Docker docs, What is a registry?](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-registry/)

## Replica

One of several identical copies of the same container, run for capacity and fault tolerance.

Sources:

- [Kubernetes docs, Deployments](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)

## Route ID

SvelteKit's name for a route, taken from its folder path under `src/routes` (e.g. `/play/[mode]`, brackets = dynamic parameter). Not a URL: `resolve('/play/[mode]', { mode: 'solo' })` turns it into one. A pathname (`resolve('play/solo/')`) is the actual URL path instead.

Sources:

- [SvelteKit docs, $app/paths: resolve](https://svelte.dev/docs/kit/$app-paths#resolve)

## Rolling update

Deploy strategy: start new containers, wait for their health checks, then stop the old ones, one batch at a time. Zero downtime.

Sources:

- [Kubernetes docs, Deployments: rolling update](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#rolling-update-deployment)

## Scaffolding

Generating the initial skeleton of a project (folders, config, base files) with a tool instead of writing it by hand.
In the project: `sv create` scaffolds the SvelteKit app; `supabase init` scaffolds the `supabase/` folder.

Sources:

- [Svelte CLI, sv create](https://svelte.dev/docs/cli/sv-create)
- [Supabase CLI, supabase init](https://supabase.com/docs/reference/cli/supabase-init)

## Seed data

Sample rows loaded into the local database after migrations (`supabase/seed.sql`), so development starts with data. Local only, never production.

Sources:

- [Supabase docs, Seeding your database](https://supabase.com/docs/guides/local-development/seeding-your-database)

## Service worker

A script the browser runs in the background, between the page and the network. It can intercept requests and answer from a cache, which is what makes a PWA work offline.

Sources:

- [MDN, Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)

## Stateless

A process that keeps no data of its own between requests, so it can be replaced or replicated at any time. Data lives in a database or a volume.

Sources:

- [The Twelve-Factor App, VI. Processes](https://12factor.net/processes)

## Strategy (Paraglide)

Ordered list of sources Paraglide checks to pick the locale; the first that answers wins.

Sources:

- [Paraglide JS docs, Strategy](https://inlang.com/m/gerre34r/library-inlang-paraglideJs/strategy)

## Stub

A minimal stand-in for a function or module: it has the right signature (name, parameters, return type) but an empty or canned body, e.g. it always returns `ok`. It lets the rest of the system call it before it is really implemented.
In tests, a test stub returns predefined answers to calls made during the test; it differs from a mock, which also verifies how it was called.

Sources:

- [Martin Fowler, Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html)
- [Gerard Meszaros, xUnit Test Patterns: Test Stub](http://xunitpatterns.com/Test%20Stub.html)

## Supply chain (software)

All third-party packages your code depends on, directly or transitively. A compromised package compromises you; fewer dependencies mean a smaller attack surface.

Sources:

- [SLSA, Supply-chain Levels for Software Artifacts](https://slsa.dev/)

## Tag (image)

Human-readable, movable label on an image (`postgres:17`, `latest`). Can be repointed to a different image at any time; use it for people, use the digest for deploys.

Sources:

- [Docker docs, docker image tag](https://docs.docker.com/reference/cli/docker/image/tag/)

## Trailing slash

The final `/` of a URL path (`/settings/` vs `/settings`). Static hosts store pages as `settings/index.html`, so we use `trailingSlash: 'always'` and write links with the slash to avoid redirects and broken relative paths.

Sources:

- [SvelteKit docs, Page options: trailingSlash](https://svelte.dev/docs/kit/page-options#trailingSlash)

## Tree-shaking

Removing code that is never imported from the final bundle at build time, so users download only what is used.

Sources:

- [MDN, Tree shaking](https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking)

## Virtual machine (VM)

A computer simulated in software, with its own operating system, running inside a host. Docker Desktop runs a hidden Linux VM on macOS.

Sources:

- [Docker docs, Docker Desktop](https://docs.docker.com/desktop/)

## Volume

Persistent folder managed by Docker that outlives containers. The local Supabase database data lives in one until a reset.

Sources:

- [Docker docs, Volumes](https://docs.docker.com/engine/storage/volumes/)
