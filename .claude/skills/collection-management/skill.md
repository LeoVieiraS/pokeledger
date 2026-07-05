---
name: collection-management
description: Define how users create, update, organize, and inspect their Pokémon card collections in Pokemanager.
---

# Purpose

This skill defines the business behavior for personal card collections. It covers domain rules for adding cards, managing quantities, tracking expansions, and deriving statistics from the collection.

# Activation criteria

Use this skill when:

- adding or changing collection features
- defining card quantity or ownership rules
- implementing collection statistics or expansion tracking
- introducing new collection views or workflows

# Project context

Collection management is the core feature of Pokemanager. Users need a reliable way to track owned cards, maintain quantities, browse expansions, and view useful insights.

# Scope

## In scope

- adding and removing cards from a collection
- quantity management
- collection organization and filtering
- expansion tracking
- collection statistics
- ownership and state rules

## Out of scope

- wishlist behavior
- external API ingestion beyond metadata enrichment
- presentation-only UI details

# Responsibilities

This skill is responsible for:

- defining the collection domain model
- capturing invariants around ownership and quantity
- organizing collection-related operations into clear use cases
- ensuring collection data remains consistent across features

# Architecture decisions

## 1. Treat collection behavior as a domain capability

The collection feature should be modeled in the domain package and exposed through use cases.

## 2. Keep collection rules explicit

Rules such as minimum quantity, duplicate handling, and ownership checks should be defined clearly.

## 3. Separate collection state from presentation state

UI state should not contain the business rules for collection updates.

## 4. Derive stats from the collection model

Statistics should be computed from the same collection data used by all other collection workflows.

# Workflow

1. Model the collection operation and its expected invariants.
2. Add or update the relevant use case.
3. Persist or update the collection via the repository boundary.
4. Expose the result through the app or API layer.
5. Verify the behavior with tests.

# Implementation guidelines

- Keep card additions and updates consistent.
- Make quantity rules explicit and validated.
- Use value objects where the state deserves semantics, such as card conditions or statuses.
- Keep aggregations and stats derived from a single source of truth.

# Coding standards

- Keep collection use cases small and purposeful.
- Do not mix collection business rules with UI code.
- Keep repository interactions isolated behind interfaces.
- Preserve a stable and predictable domain model.

# Naming conventions

- Use names such as AddCardToCollection, RemoveCardFromCollection, UpdateCollectionItem, and CalculateCollectionStats.
- Use domain-specific names rather than generic CRUD terms when the behavior is richer.

# Best practices

- Keep collection updates atomic where possible.
- Ensure the collection remains consistent after partial failures.
- Keep stats and summary views derived from the same model.

# Anti-patterns

Avoid:

- storing business rules inside page components
- allowing duplicate or inconsistent collection rows without domain checks
- computing stats from different data shapes across features

# Required patterns

- use-case-driven collection operations
- explicit quantity and ownership rules
- shared domain model for collection and statistics
- repository boundary for persistence

# Forbidden patterns

Do not:

- bypass domain validation when updating collection items
- mix collection logic with wishlist logic
- expose raw persistence entities directly to the UI layer

# Examples

```ts
export class AddCardToCollection {
  constructor(private readonly repository: CollectionRepository) {}

  async execute(input: { cardId: string; quantity: number }) {
    if (input.quantity <= 0) {
      throw new Error('Quantity must be greater than zero');
    }

    return this.repository.addCard(input.cardId, input.quantity);
  }
}
```

# Checklists

- [ ] Collection rules are enforced in the domain layer.
- [ ] Quantity and ownership invariants are explicit.
- [ ] Collection statistics are derived from the same source of truth.
- [ ] The workflow is covered by tests.

# Definition of done

A change is done when collection operations remain consistent, business rules are preserved, and the feature can be tested independently from infrastructure.

# Related skills

- domain-modeling
- data-and-persistence
- search-and-filtering
- import-and-export
