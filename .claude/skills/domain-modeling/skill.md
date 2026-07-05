---
name: domain-modeling
description: Define how core business entities, value objects, invariants, and use cases are modeled for Pokemanager.
---

# Purpose

This skill defines the business model for Pokemanager. It guides how entities, value objects, domain rules, and use cases should be designed so that the system remains expressive, type-safe, and independent from infrastructure.

# Activation criteria

Use this skill when:

- creating or updating core domain entities
- adding a new business rule or invariant
- splitting responsibilities between entities and use cases
- introducing a new domain concept such as collection, wishlist, or expansion

# Project context

Pokemanager is centered on collection management, wishlists, statistics, search, and account features. The domain model should make the business rules explicit and protect them from infrastructure details.

# Scope

## In scope

- domain entities and value objects
- invariants and business rules
- use case organization
- domain events and aggregates where needed
- ownership and lifecycle rules

## Out of scope

- UI widgets and presentation state
- database schema details
- GraphQL transport concerns

# Responsibilities

This skill is responsible for:

- defining the domain vocabulary
- capturing business invariants in the model
- keeping business logic cohesive and explicit
- preventing the domain from being polluted by infrastructure concerns

# Architecture decisions

## 1. Keep the domain model expressive

Use rich entities and value objects when they clarify the business concept. Avoid anemic models that only carry data.

## 2. Keep business rules inside the domain

Rules such as quantity limits, ownership constraints, and state transitions should be implemented in the domain layer.

## 3. Use use cases for orchestration

Use cases coordinate domain objects and services to fulfill a specific business action.

## 4. Prefer simple domain boundaries

Do not over-engineer with complex patterns unless the domain truly requires it.

# Workflow

1. Identify the business concept and its invariants.
2. Model the entity or value object around that concept.
3. Implement rules in the domain layer.
4. Expose the behavior through a use case or service.
5. Validate the behavior through tests.

# Implementation guidelines

- Make invalid states hard to represent.
- Keep entities focused on their responsibilities.
- Use value objects for concepts with intrinsic rules, such as quantity, condition, and card identifiers.
- Keep use cases narrow and concrete.

# Coding standards

- Prefer immutable value objects where appropriate.
- Keep domain code free from framework imports.
- Keep constructor and method signatures explicit.
- Avoid mixing persistence concerns into entities.

# Naming conventions

- Use PascalCase for entities and value objects.
- Use verb-based names for use cases such as AddCardToCollection, UpdateWishlistItem.
- Use domain-specific names rather than technical names.

# Best practices

- Model the language of the domain directly.
- Keep business rules close to the data they protect.
- Separate state transitions from transport and persistence.

# Anti-patterns

Avoid:

- placing business rules in UI components
- using generic services that contain unrelated logic
- allowing entities to know about databases or HTTP

# Required patterns

- entity-centric modeling
- explicit invariants
- use-case orchestration
- infrastructure-independent domain design

# Forbidden patterns

Do not:

- make the domain depend on Prisma, GraphQL, or Next.js
- put persistence logic inside domain entities
- blur the boundary between domain rules and infrastructure implementation

# Examples

```ts
export class CardCollection {
  constructor(private readonly items: CollectionItem[] = []) {}

  addItem(item: CollectionItem): void {
    if (item.quantity <= 0) {
      throw new Error('Quantity must be greater than zero');
    }

    this.items.push(item);
  }
}
```

# Checklists

- [ ] The domain concept has clear invariants.
- [ ] Business rules are implemented in the domain layer.
- [ ] The model is testable without infrastructure.
- [ ] The concept is named using domain language.

# Definition of done

A change is done when the business concept is modeled clearly, its invariants are protected, and the implementation remains independent from infrastructure.

# Related skills

- project-architecture
- type-safety-and-validation
- collection-management
- wishlist-management
