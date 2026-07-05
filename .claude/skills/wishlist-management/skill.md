---
name: wishlist-management
description: Define how users manage desired Pokémon cards, track wishlist intent, and relate wishlist items to their collection.
---

# Purpose

This skill defines the wishlist feature for Pokemanager. It covers how users add cards to a wishlist, track desired items, and optionally relate wishlist intent to collection progress.

# Activation criteria

Use this skill when:

- adding wishlist features or workflows
- defining wishlist state transitions
- relating wishlist items to collection items
- changing how users prioritize or manage desired cards

# Project context

Pokemanager supports both personal collections and wishlists. Wishlist behavior should be explicit, predictable, and separated from collection state.

# Scope

## In scope

- adding and removing wishlist items
- wishlist priorities and metadata
- conversion between wishlist and collection states
- wishlist summaries and views

## Out of scope

- payment or premium feature gating
- presentation-only wishlist UI details

# Responsibilities

This skill is responsible for:

- defining wishlist domain behavior
- keeping wishlist operations distinct from collection operations
- ensuring wishlist state transitions are explicit
- supporting future integration with collection workflows

# Architecture decisions

## 1. Keep wishlist logic in the domain layer

Wishlist behavior should be modeled as a business capability rather than as a UI concern.

## 2. Separate wishlist intent from ownership

A card in the wishlist is not the same as a card owned in the collection. The distinction should be explicit in the model.

## 3. Support future composition with collection features

Wishlist and collection features may interact, but the interaction should be implemented through explicit use cases and adapters.

# Workflow

1. Define the wishlist operation.
2. Apply domain rules for the new state.
3. Persist the wishlist item via the repository boundary.
4. Expose the result through the app or API layer.
5. Verify behavior with tests.

# Implementation guidelines

- Use explicit status values for wishlist states when needed.
- Keep wishlist operations focused and clear.
- Make conversion or matching rules explicit rather than implicit.

# Coding standards

- Keep wishlist logic independent from UI state.
- Avoid mixing collection and wishlist rules in the same use case unless the workflow is intentionally combined.
- Preserve a consistent model for wishlist items.

# Naming conventions

- Use names such as AddWishlistItem, RemoveWishlistItem, UpdateWishlistItem, and MatchWishlistToCollection.

# Best practices

- Keep wishlist semantics separate from collection ownership semantics.
- Make item matching or fulfillment rules explicit if introduced.
- Reuse the same validation and typing conventions as other domain features.

# Anti-patterns

Avoid:

- representing wishlist state as collection state
- embedding wishlist logic into page components
- making wishlist behavior implicit and hard to reason about

# Required patterns

- explicit wishlist model
- domain-level state transitions
- clear separation from collection behavior

# Forbidden patterns

Do not:

- let the UI define the business semantics of a wishlist
- mutate collection state indirectly when a wishlist operation occurs unless it is an explicit feature workflow

# Examples

```ts
export class AddWishlistItem {
  constructor(private readonly repository: WishlistRepository) {}

  async execute(input: { cardId: string; priority: number }) {
    if (input.priority < 1) {
      throw new Error('Priority must be greater than zero');
    }

    return this.repository.addItem(input.cardId, input.priority);
  }
}
```

# Checklists

- [ ] Wishlist behavior is explicit and distinct from collection behavior.
- [ ] State transitions are validated.
- [ ] The feature is covered by tests.

# Definition of done

A change is done when wishlist operations are modeled clearly and remain independent from collection management rules.

# Related skills

- domain-modeling
- collection-management
- search-and-filtering
