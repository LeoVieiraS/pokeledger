---
name: project-architecture
description: Define and preserve the modular monorepo architecture for Pokemanager, keeping business rules independent from frameworks, infrastructure, and delivery concerns.
---

# Purpose

This skill is the architectural foundation of the Pokemanager project. It defines the monorepo structure, package boundaries, dependency direction, and decision-making rules that keep the codebase maintainable, testable, and framework-independent over time.

It is the authoritative reference for how the system should be organized before implementation begins.

# Planning requirement

Before any significant implementation work begins, a concrete plan must be created in PLAN mode.

This applies to:

- new features that span multiple layers or packages
- architectural changes
- new packages or modules
- changes that affect dependency boundaries
- work that introduces new integrations or persistence flows

The plan must define:

- the goal and scope of the work
- the impacted packages and layers
- the proposed architecture or boundary changes
- the risks and open questions
- the validation strategy and test approach
- the implementation order

Implementation must not start until the plan exists and is clear enough to guide execution.

# Activation criteria

Use this skill when:

- a new package, app, or module is being introduced
- a feature spans multiple layers such as domain, API, persistence, or UI
- a dependency direction is unclear
- a new integration point is being added
- an architectural decision needs to be documented or reviewed
- a change risks coupling business rules to Next.js, GraphQL, Prisma, HTTP, or the database

# Project context

Pokemanager is a modern web application for managing Pokémon card collections. The project targets:

- a modular monorepo structure
- long-term maintainability and simplicity
- strong typing and explicit contracts
- Clean Architecture boundaries
- responsive web delivery for mobile browsers
- deployment on Vercel

The initial stack is expected to be:

- Node.js LTS
- TypeScript
- yarn
- Turborepo
- Next.js App Router
- React
- Tailwind CSS
- GraphQL
- GraphQL Yoga
- GraphQL Code Generator
- Prisma
- PostgreSQL
- Zod
- React Hook Form
- TanStack Query
- Vitest
- Playwright
- Docker
- Vercel

# Scope

## In scope

- monorepo layout and package ownership
- dependency flow between packages
- Clean Architecture layering
- framework-independent domain design
- infrastructure boundaries
- module organization for features and shared concerns
- long-term maintainability decisions

## Out of scope

- detailed UI component implementation
- database migration content
- deployment pipeline script details
- feature-specific business rules beyond architecture shape
- framework-specific implementation tricks that do not affect project architecture

# Responsibilities

This skill is responsible for:

- defining the canonical project structure
- enforcing package boundaries and dependency direction
- preserving separation of concerns across the monorepo
- keeping business logic independent from delivery frameworks and infrastructure
- guiding new features toward the correct architecture instead of ad hoc solutions
- preventing overengineering and accidental complexity

# Architecture decisions

## 1. Monorepo structure

Use a modular monorepo with clear package responsibilities:

- apps/web for the user-facing web application
- packages/domain for business rules and use cases
- packages/graphql for transport and schema exposure
- packages/database for persistence implementation details
- packages/auth for authentication and authorization infrastructure
- packages/ui for reusable interface primitives
- packages/shared for truly cross-cutting utilities
- packages/config for shared configuration
- packages/testing for shared test utilities and helpers

## 2. Dependency direction

The dependency direction must always be inward:

- the web app depends on domain and infrastructure packages
- infrastructure packages depend on domain abstractions
- the domain package must not depend on Next.js, GraphQL, Prisma, HTTP, or database implementations
- infrastructure depends on the domain, never the reverse

## 3. Clean Architecture layering

The architecture should follow this conceptual model:

- domain: entities, value objects, use cases, ports, invariants, rules
- application: orchestration of domain use cases where needed
- infrastructure: Prisma repositories, GraphQL resolvers, authentication adapters, external API clients, storage adapters
- presentation: React components, routes, hooks, page composition

## 4. Framework independence

Business logic must remain portable. Do not place domain rules in:

- React components
- Next.js route handlers
- GraphQL resolvers
- Prisma models
- repository implementations that are tied to a specific framework

## 5. Simplicity over abstraction

Prefer straightforward composition over elaborate patterns. Introduce abstractions only when they solve a real problem such as:

- isolating an external dependency
- enabling testing through seams
- preserving domain independence

# Workflow

## When starting a new feature

1. Create or update a plan in PLAN mode before implementation begins.
2. Identify the domain capability being added.
3. Decide whether the feature belongs in the domain package, infrastructure package, or app layer.
4. Model the business intent before choosing transport or persistence mechanisms.
5. Add interfaces or ports in the domain layer when infrastructure needs to be abstracted.
6. Implement infrastructure details in the appropriate package.
7. Expose the feature through the presentation layer only after the core behavior is defined.

## When reviewing a change

1. Check whether the change introduces framework leakage into the domain.
2. Verify that dependencies point inward.
3. Confirm that infrastructure concerns are isolated behind boundaries.
4. Ensure the feature remains testable without the full app stack.

# Implementation guidelines

## Package responsibilities

- Keep each package focused on one clear responsibility.
- Avoid placing unrelated concerns inside a single package.
- Prefer feature-oriented modules inside packages when a package grows beyond a simple size.
- Keep package APIs minimal and explicit.

## Module organization

- Place domain entities and use cases in the domain package.
- Place adapters and integrations in infrastructure packages.
- Place UI composition in the web app or ui package.
- Keep shared primitives in shared only when they are truly cross-cutting.

## Dependency rules

- Import from abstraction layers, not from concrete implementations when possible.
- Keep the domain package free from runtime framework imports.
- Use ports and interfaces for persistence, identity, and external integrations.
- Implement those ports in infrastructure packages.

## Feature integration

- Add business rules first.
- Add persistence and transport adapters second.
- Connect the feature to the web surface last.

# Coding standards

- Write TypeScript with explicit types.
- Favor small, focused modules over large monolithic files.
- Keep public package interfaces stable and intentional.
- Avoid circular dependencies.
- Prefer composition over inheritance.
- Keep code readable and easy to reason about.
- Name packages and modules according to their responsibility.

# Naming conventions

- Use descriptive package names that reflect responsibility, such as domain, graphql, database, auth, ui, shared.
- Use lowercase kebab-case for package folders and module files.
- Use PascalCase for types and classes.
- Use camelCase for functions, variables, and methods.
- Use UPPER_SNAKE_CASE for shared constants when appropriate.

# Best practices

- Keep the domain package pure and dependency-light.
- Use ports and adapters to isolate external systems.
- Define contracts before implementation details.
- Make state transitions explicit and easy to test.
- Favor small use cases with clear input and output.
- Keep infrastructure implementations thin and straightforward.
- Design for replaceability of frameworks and storage backends.

# Anti-patterns

Avoid these patterns:

- placing domain logic inside React components
- writing use cases directly inside route handlers or page components
- importing Prisma or database clients into the domain package
- putting GraphQL resolver logic in the domain package without clear transport boundaries
- building a single giant package that mixes all concerns
- creating abstractions before the real need is proven
- allowing cyclic dependencies between packages

# Required patterns

Use these patterns consistently:

- Ports and adapters for infrastructure boundaries
- Use-case driven organization for business capabilities
- Explicit interfaces for shared contracts
- Thin infrastructure implementations
- Feature-oriented modules with clear ownership
- Dependency inversion where infrastructure must be swapped or tested

# Forbidden patterns

Do not:

- let the web app contain business rules that should live in the domain package
- let infrastructure packages define or mutate domain invariants directly
- couple the domain package to the Next.js router, React, GraphQL, or Prisma APIs
- bypass package boundaries for convenience
- introduce framework-specific abstractions that hide simple logic

# Examples

## Example package layout

```text
apps/
  web/
packages/
  domain/
  graphql/
  database/
  auth/
  ui/
  shared/
  config/
  testing/
```

## Example dependency flow

```text
web -> domain
web -> graphql
web -> ui
graphql -> domain
graphql -> auth
database -> domain
auth -> domain
```

## Example of a correct boundary

```ts
// domain layer
export interface CardRepository {
  findById(id: string): Promise<Card | null>;
  save(card: Card): Promise<void>;
}

export class AddCardToCollection {
  constructor(private readonly cardRepository: CardRepository) {}

  async execute(input: AddCardToCollectionInput): Promise<void> {
    // domain rules here
  }
}
```

```ts
// infrastructure layer
export class PrismaCardRepository implements CardRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string) {
    return this.prisma.card.findUnique({ where: { id } });
  }
}
```

# Checklists

## Architecture review checklist

- [ ] The change respects package boundaries.
- [ ] Business rules remain in the domain layer.
- [ ] Infrastructure is isolated behind interfaces or adapters.
- [ ] The implementation remains framework-independent where it should.
- [ ] The change does not introduce unnecessary abstraction.
- [ ] The package dependency graph remains simple and readable.
- [ ] A PLAN-mode plan exists before implementation for significant work.

## New package checklist

- [ ] The package has a single clear responsibility.
- [ ] Its public API is minimal and explicit.
- [ ] Its dependencies point inward and do not violate layering rules.
- [ ] It can be tested in isolation.
- [ ] It is documented in the project architecture guidance.

# Definition of done

A change is done when:

- the architecture remains consistent with this skill
- no package violates the dependency direction
- domain rules remain independent from infrastructure and delivery frameworks
- new code can be understood and tested without the entire stack
- the change does not add avoidable complexity
- significant work was preceded by a PLAN-mode plan

# Related skills

- repository-conventions
- type-safety-and-validation
- domain-modeling
- graphql-api-contracts
- data-and-persistence
- authentication-and-authorization
- deployment-and-operations
