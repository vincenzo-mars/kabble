---
tags: [glossary]
---

# Stub

A minimal stand-in for a function or module: it has the right signature (name, parameters, return type) but an empty or canned body, e.g. it always returns `ok`. It lets the rest of the system call it before it is really implemented.
In tests, a test stub returns predefined answers to calls made during the test; it differs from a mock, which also verifies how it was called.

Sources:

- [Martin Fowler, Mocks Aren't Stubs](https://martinfowler.com/articles/mocksArentStubs.html)
- [Gerard Meszaros, xUnit Test Patterns: Test Stub](http://xunitpatterns.com/Test%20Stub.html)

## Related

- [Placeholder](placeholder.md)
