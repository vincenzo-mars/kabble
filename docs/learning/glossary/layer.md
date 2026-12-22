---
tags: [glossary]
---

# Layer

One step of an image build, storing only the file differences from the previous step. Images are stacks of layers; shared layers are downloaded and stored once. A running container adds a temporary writable layer on top.

Sources:

- [Docker docs, Understanding image layers](https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/)

## Related

- [Image](image.md)
- [Dockerfile](dockerfile.md)
