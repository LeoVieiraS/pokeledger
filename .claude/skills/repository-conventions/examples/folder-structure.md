# Example repository structure

This example shows how feature-oriented structure and package ownership should be expressed in Pokemanager.

```text
apps/web/src/
  app/
    dashboard/page.tsx
  features/
    collection/
      components/
      hooks/
      services/
packages/domain/src/
  collection/
    entities/
    use-cases/
    ports/
packages/graphql/src/
  collection/
    resolvers/
    types/
```

The rule is simple: keep code near the concern it serves, and keep ownership clear across packages.
