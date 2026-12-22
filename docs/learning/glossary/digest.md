---
tags: [glossary]
---

# Digest

Content hash of an image (`myapp@sha256:9f86…`). Immutable: same digest, same bytes. Production deploys pin the digest, not a tag, so every replica runs exactly the tested image. Same idea as the integrity hashes in a lockfile.

Sources:

- [OCI Image Spec, Descriptors: digests](https://github.com/opencontainers/image-spec/blob/main/descriptor.md#digests)
- [Docker docs, Pull an image by digest](https://docs.docker.com/reference/cli/docker/image/pull/#pull-an-image-by-digest-immutable-identifier)

## Related

- [Hash](hash.md)
- [Tag (image)](tag.md)
- [Image](image.md)
- [Lockfile](lockfile.md)
- [Immutability (deployments)](immutability.md)
