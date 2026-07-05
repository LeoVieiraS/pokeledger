# Example monorepo layout

This example shows the intended package organization for Pokemanager.

```text
apps/
  web/
    src/
      app/
      components/
      features/
packages/
  domain/
    src/
      entities/
      use-cases/
      ports/
  graphql/
    src/
      schema/
      resolvers/
  database/
    src/
      prisma/
      repositories/
  auth/
    src/
      strategies/
      services/
  ui/
    src/
      components/
      primitives/
  shared/
    src/
      utils/
      types/
  config/
    src/
      tooling/
  testing/
    src/
      fixtures/
      helpers/
```

Key rule: the domain package should not import from apps, graphql, or database directly.
