---
name: repository-conventions
description: Establish the shared conventions for file organization, naming, imports, package structure, and code style across the Pokemanager monorepo.
---

# Purpose

This skill defines the baseline conventions that every contributor should follow when working in the Pokemanager repository. It reduces ambiguity, improves consistency, and keeps the codebase readable and maintainable as it grows.

It is the primary reference for how files, modules, packages, and imports should be organized.

# Activation criteria

Use this skill when:

- creating a new file, module, package, or feature folder
- deciding where a piece of code should live
- reviewing naming or import patterns
- resolving disagreement about structure or layout
- onboarding a new contributor to the repository
- introducing a shared utility, hook, schema, or test helper

# Project context

Pokemanager is a modular monorepo for a Pokémon card management application. The repository is expected to scale over time with multiple apps, packages, and infrastructure adapters.

Consistency is essential because the same conventions must work across:

- Next.js web application code
- shared UI primitives
- domain modules
- GraphQL schema and resolvers
- Prisma and persistence code
- tests and fixtures

# Scope

## In scope

- directory and file organization
- package-level structure
- naming conventions
- import/export conventions
- code grouping and module boundaries
- shared conventions for scripts, docs, and configuration files

## Out of scope

- business logic implementation details
- framework-specific UI patterns beyond general structure
- deployment pipeline configuration beyond repository conventions
- individual feature implementation choices that do not affect organization

# Responsibilities

This skill is responsible for:

- defining the canonical repository structure
- standardizing naming and module organization
- preventing inconsistent file placement and duplication
- documenting conventions for shared code and feature code
- ensuring contributors can navigate the repository quickly

# Architecture decisions

## 1. Feature-first organization inside packages

Organize code by responsibility and feature boundaries rather than by technical layer alone. For example, a collection feature may contain:

- domain logic
- application services
- GraphQL resolvers
- UI screens
- tests

This keeps related code together while still preserving package boundaries.

## 2. Package-level consistency

Each package should follow a predictable internal structure:

- src/
- index.ts or public entry points
- internal modules grouped by concern
- tests colocated near the implementation when practical

## 3. Shared code must be intentionally shared

Shared code should live in packages/shared or a domain-specific shared package only when it is genuinely reused across boundaries.

Do not move utilities into a shared folder just because they are convenient. Prefer local modules when a concern is used in only one feature or package.

## 4. Keep entry points explicit

Each package should expose only the intended public API. Internal implementation details should remain private unless they are intentionally reusable.

## 5. Avoid hidden architecture shortcuts

Do not place files in ambiguous folders such as utils/ or common/ without a clear reason. If the code is feature-specific, keep it near the feature. If it is broadly reusable, place it in a proper shared package.

# Workflow

## When creating a new module

1. Determine whether the code belongs to a feature, a shared package, or an infrastructure package.
2. Choose the appropriate package and folder.
3. Create the module with a clear responsibility and minimal public surface.
4. Add colocated tests when appropriate.
5. Export the functionality from the intended package entry point if it is meant to be reused.

## When refactoring structure

1. Identify the concern being reorganized.
2. Move the code to the correct package and folder.
3. Preserve the public contract where needed.
4. Update imports and references.
5. Ensure tests still reflect the intended structure.

# Implementation guidelines

## File naming

- Use kebab-case for file names when the codebase style allows it.
- Use descriptive names that state the purpose directly.
- Prefer names such as user-profile.ts, card-search.ts, collection-stats.ts over vague names.
- Use index.ts only for package entry points or simple folder aggregation.

## Folder structure

- Keep folders shallow and purposeful.
- Group related files together.
- Avoid deeply nested folders unless the concern is genuinely complex.
- Prefer structure that reflects the domain or feature rather than the framework.

## Import conventions

- Prefer explicit imports over wildcard imports.
- Keep import paths readable and stable.
- Avoid deep relative paths when a package entry point or shared alias is available.
- Group imports by concern if the style guide requires it.

## Package boundaries

- Do not import from a package that is not meant to be consumed by the current package.
- Keep package interfaces clear and minimal.
- If a package requires a helper from another package, make sure that dependency is intentional and documented.

# Coding standards

- Keep files focused and readable.
- Keep modules small enough to understand quickly.
- Avoid placing unrelated logic inside one file.
- Favor explicitness over clever abstractions.
- Use comments sparingly and only where behavior is non-obvious.
- Prefer code that explains itself through naming and structure.

# Naming conventions

## Packages

- Use lowercase kebab-case for package folders.
- Use names that reflect responsibility, for example: auth, ui, domain, graphql, database.

## Files

- Use kebab-case for file names.
- Use PascalCase for React component files when the project convention requires it.
- Use .test.ts or .spec.ts for test files.

## Symbols

- Use PascalCase for types, interfaces, and classes.
- Use camelCase for functions, variables, and methods.
- Use UPPER_SNAKE_CASE for constants that represent fixed values.

# Best practices

- Keep feature code close to the feature.
- Keep shared utilities genuinely shared.
- Avoid “miscellaneous” folders unless the content truly belongs there.
- Make package entry points deliberate and documented.
- Keep structure stable enough that contributors can predict where code should go.

# Anti-patterns

Avoid these patterns:

- dumping unrelated files into a generic utils folder
- scattering feature code across multiple unrelated folders
- placing domain logic inside the web app just because it is convenient
- creating circular dependency chains through import shortcuts
- duplicating similar modules in multiple packages
- writing files with names that do not communicate intent

# Required patterns

Use these patterns consistently:

- package-owned modules with clear responsibilities
- colocated feature folders when appropriate
- explicit public exports from package entry points
- stable and readable import paths
- consistent folder names and file naming rules

# Forbidden patterns

Do not:

- create new folders without a clear reason
- place responsibility-agnostic helpers in unrelated packages
- hide important code in ambiguous names such as common, misc, shared2, or helper
- rely on deep relative imports for normal code access
- break package boundaries for convenience

# Examples

## Example feature folder structure

```text
packages/domain/src/
  collection/
    entities/
    use-cases/
    ports/
    index.ts
```

## Example shared utility placement

```text
packages/shared/src/
  date/
    format-date.ts
    parse-date.ts
```

## Example web feature structure

```text
apps/web/src/
  app/
    collections/
      page.tsx
  features/
    collection/
      components/
      hooks/
      services/
      types/
```

# Checklists

## File placement checklist

- [ ] The file lives in the package that owns the concern.
- [ ] The file name clearly expresses the responsibility.
- [ ] The module is not placed in a generic folder without justification.
- [ ] The import path is clear and stable.

## New package checklist

- [ ] The package has a single clear responsibility.
- [ ] The package exposes only intentional public APIs.
- [ ] The folder structure is simple and consistent.
- [ ] Internal implementation is organized logically.

# Definition of done

A change is done when:

- the code is placed in a location that matches the repository convention
- the naming and structure are clear and consistent
- imports are readable and intentional
- the package boundary remains understandable
- the module can be found by a new contributor without ambiguity

# Related skills

- project-architecture
- type-safety-and-validation
- testing-and-quality-standards
- graphql-api-contracts
