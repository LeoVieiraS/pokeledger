---
name: graphql-api-contracts
description: Define the GraphQL schema structure, resolver conventions, and contract discipline for Pokemanager.
---

# Purpose

This skill defines how GraphQL should be used in Pokemanager. It ensures that the API layer remains simple, explicit, and aligned with the domain model instead of becoming a place for business logic.

# Activation criteria

Use this skill when:

- adding a new GraphQL query or mutation
- defining resolvers or schema types
- updating pagination or filtering contracts
- introducing GraphQL code generation or typed operations

# Project context

Pokemanager uses GraphQL as a transport layer for the web app. The schema should expose domain operations cleanly and remain independent from UI concerns.

# Scope

## In scope

- schema design
- resolver conventions
- input/output types
- pagination and filtering contracts
- GraphQL code generation discipline

## Out of scope

- UI component implementation
- database schema design details

# Responsibilities

This skill is responsible for:

- defining GraphQL structure for the project
- keeping transport concerns separate from domain logic
- preserving explicit contracts between frontend and backend
- guiding schema evolution and versioning discipline

# Architecture decisions

## 1. GraphQL is a transport layer

Resolvers should orchestrate the domain layer, not contain business rules themselves.

## 2. Keep schema types explicit and stable

The GraphQL contract should be easy to reason about and evolve carefully.

## 3. Use code generation for strong typing

GraphQL Code Generator should be used to keep frontend and backend contracts aligned.

## 4. Prefer simple, focused resolvers

Resolvers should be thin adapters around application services.

# Workflow

1. Define the domain capability being exposed.
2. Add the GraphQL schema shape.
3. Implement a thin resolver that delegates to the domain or application layer.
4. Generate and verify typed operations.
5. Add tests for the query or mutation contract.

# Implementation guidelines

- Keep resolvers short and explicit.
- Validate GraphQL input at the boundary.
- Use consistent naming for queries, mutations, and types.
- Keep pagination, sorting, and filtering conventions consistent.

# Coding standards

- Do not place business rules directly in resolvers.
- Avoid overly broad resolver methods.
- Keep GraphQL types aligned with the domain concepts they represent.

# Naming conventions

- Use PascalCase for GraphQL type names.
- Use camelCase for field names and arguments.
- Use descriptive names such as collectionById, addCardToCollection, and searchCards.

# Best practices

- Keep schema changes intentional and documented.
- Use code generation to reduce drift.
- Shape errors consistently and predictably.

# Anti-patterns

Avoid:

- embedding domain logic inside resolvers
- creating overly generic resolver methods
- exposing persistence details through the API

# Required patterns

- thin resolvers
- explicit schema contracts
- typed generated operations
- consistent error handling

# Forbidden patterns

Do not:

- mix transport concerns and business logic in the same resolver
- bypass validation for GraphQL input
- make the schema a dumping ground for unrelated features

# Examples

```graphql
type Query {
  collectionById(id: ID!): Collection
}

type Mutation {
  addCardToCollection(input: AddCardToCollectionInput!): Collection
}
```

# Checklists

- [ ] Resolvers stay thin and delegate to the domain layer.
- [ ] Schema types are explicit and consistent.
- [ ] Input is validated.
- [ ] Code generation is used to preserve typing.

# Definition of done

A change is done when the GraphQL contract is explicit, typed, and separated from business logic.

# Related skills

- project-architecture
- type-safety-and-validation
- collection-management
