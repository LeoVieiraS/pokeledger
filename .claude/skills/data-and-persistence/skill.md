---
name: data-and-persistence
description: Define the persistence architecture, Prisma conventions, repository boundaries, and database access patterns for Pokemanager.
---

# Purpose

This skill defines how persistence should be modeled in Pokemanager. It guides Prisma usage, repository implementation, database access boundaries, and the relationship between domain rules and persistence concerns.

# Activation criteria

Use this skill when:

- creating or updating Prisma models
- adding repositories or persistence adapters
- defining transactions or database access rules
- deciding how domain objects are stored and retrieved

# Project context

Pokemanager needs a durable persistence layer for users, collections, wishlist items, and related metadata. The database layer should be explicit, testable, and kept behind domain boundaries.

# Scope

## In scope

- Prisma model conventions
- repository interfaces and adapters
- transaction boundaries
- database access patterns
- migration and schema evolution practices

## Out of scope

- frontend state management details
- unrelated infrastructure concerns

# Responsibilities

This skill is responsible for:

- defining how persistence is structured in the project
- keeping persistence implementation behind explicit repository boundaries
- guiding consistent Prisma usage and migration practices
- preserving domain independence from database details

# Architecture decisions

## 1. Keep persistence behind repository ports

The domain should depend on repository interfaces, not concrete Prisma implementations.

## 2. Keep Prisma usage inside the infrastructure layer

Prisma models and database logic belong in the database package or a persistence adapter package.

## 3. Make transactions explicit

Operations that need atomicity should be represented clearly and not rely on implicit behavior.

## 4. Keep domain mapping explicit

Persistence models should be mapped into domain entities at the boundary.

# Workflow

1. Define the domain capability that requires persistence.
2. Add or update the repository interface in the domain layer.
3. Implement the concrete repository in the infrastructure layer.
4. Map persistence data to and from domain types.
5. Validate the behavior with tests.

# Implementation guidelines

- Use Prisma for persistence in the infrastructure layer.
- Keep repository implementations thin and focused.
- Avoid leaking Prisma types into the domain package.
- Use transactions when multiple writes must succeed atomically.

# Coding standards

- Keep data access logic out of domain entities and use cases.
- Return domain models from repository methods where possible.
- Use explicit mapping functions for transformations.

# Naming conventions

- Use names such as UserRepository, CollectionRepository, WishlistRepository, and PrismaCollectionRepository.
- Use clear model names such as User, Card, CollectionItem, and WishlistEntry.

# Best practices

- Keep migrations intentional and reviewed.
- Make persistence models reflect domain needs, not the reverse.
- Keep repository methods aligned with the use cases they support.

# Anti-patterns

Avoid:

- importing Prisma client into domain modules
- storing business logic in repository implementations
- exposing raw persistence models to the app layer

# Required patterns

- repository interfaces in the domain layer
- concrete adapters in the infrastructure layer
- explicit mapping between persistence and domain models
- atomic transactions for multi-step writes

# Forbidden patterns

Do not:

- mix repository logic and domain rules in the same class
- bypass repository boundaries for convenience
- let the database shape dictate the domain model without mapping

# Examples

```ts
export interface CollectionRepository {
  findByUserId(userId: string): Promise<Collection | null>;
  save(collection: Collection): Promise<void>;
}
```

# Checklists

- [ ] Persistence is isolated behind repository interfaces.
- [ ] Prisma models are handled in the infrastructure layer.
- [ ] Domain models are mapped explicitly.
- [ ] Transactions are used where necessary.

# Definition of done

A change is done when persistence is explicit, isolated, and aligned with the domain model.

# Related skills

- project-architecture
- domain-modeling
- authentication-and-authorization
- collection-management
