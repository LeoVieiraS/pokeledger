---
name: search-and-filtering
description: Define how card search, advanced filtering, sorting, and query semantics should work in Pokemanager.
---

# Purpose

This skill defines how users search and filter Pokémon cards in Pokemanager. It covers query semantics, filter composition, sorting rules, and the separation between search logic and presentation.

# Activation criteria

Use this skill when:

- implementing search or filtering behavior
- adding new query parameters or filter controls
- defining sorting rules or search ranking behavior
- reviewing search performance or query complexity

# Project context

Pokemanager includes card discovery and collection browsing. Search and filtering are central to usability and should be dependable across the app and API layers.

# Scope

## In scope

- card search behavior
- filter composition
- sorting rules
- query normalization and validation
- search performance considerations

## Out of scope

- analytics or dashboard-specific summarization
- UI-only layout concerns

# Responsibilities

This skill is responsible for:

- defining search semantics and filter logic
- ensuring query behavior is explicit and testable
- keeping search rules independent from presentation concerns
- guiding integration with the domain and API layers

# Architecture decisions

## 1. Model search as a domain capability

Search and filtering rules belong to the domain or application layer, not the UI alone.

## 2. Keep query shapes explicit

Search inputs should use clear, validated schemas.

## 3. Separate search logic from rendering

The UI should compose controls and display results, but the rules for filtering and ranking should live in reusable logic.

## 4. Favor predictable semantics

Search behavior should be easy to understand and consistent across the app.

# Workflow

1. Define the search or filter requirement.
2. Model the query and its supported operators.
3. Apply normalization and validation.
4. Execute the search through the proper service or repository boundary.
5. Validate behavior with tests.

# Implementation guidelines

- Use a structured query object rather than ad hoc string parsing where possible.
- Normalize input values before applying rules.
- Keep default behavior explicit and documented.
- Avoid hidden search behavior that is hard to explain.

# Coding standards

- Keep filtering logic composable and readable.
- Preserve predictable behavior for empty queries and no-result states.
- Avoid duplicating filter logic in multiple components.

# Naming conventions

- Use names such as SearchCards, FilterCards, CardQuery, CardSearchService, and SortCards.

# Best practices

- Centralize search and filtering rules so they can be reused.
- Validate filter input consistently.
- Keep the search contract stable across GraphQL and UI layers.

# Anti-patterns

Avoid:

- implementing search directly inside React components
- mixing filter UI state with business logic
- using inconsistent semantics across collection and discovery views

# Required patterns

- explicit query schema
- composable filter logic
- validation at the boundary
- testable search service

# Forbidden patterns

Do not:

- let the UI define the meaning of a filter without a shared rule
- bypass validation and rely on raw text input
- introduce opaque search behavior that cannot be tested easily

# Examples

```ts
export interface CardSearchQuery {
  term?: string;
  setCode?: string;
  rarity?: string;
  sortBy?: 'name' | 'price' | 'date';
}
```

```ts
export function filterCards(cards: Card[], query: CardSearchQuery) {
  return cards.filter((card) => {
    if (query.setCode && card.setCode !== query.setCode) return false;
    return true;
  });
}
```

# Checklists

- [ ] Search query inputs are validated.
- [ ] Filtering logic is reusable and explicit.
- [ ] Sorting semantics are documented and consistent.
- [ ] Search behavior is covered by tests.

# Definition of done

A change is done when search and filtering behavior is explicit, validated, and easy to reason about across the stack.

# Related skills

- type-safety-and-validation
- collection-management
- graphql-api-contracts
