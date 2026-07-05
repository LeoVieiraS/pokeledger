---
name: external-pokemon-api-integration
description: Define how Pokemanager integrates with external Pokémon data sources while preserving clean boundaries and resilience.
---

# Purpose

This skill defines how external Pokémon API integration should be implemented in Pokemanager. It covers adapter design, normalization, resilience, caching, rate-limit awareness, and avoiding leakage of external concerns into the domain.

# Activation criteria

Use this skill when:

- integrating with an external Pokémon data source
- adding adapters for card metadata or search enrichment
- handling network failures or rate limiting
- normalizing external payloads into internal models

# Project context

Pokemanager uses external Pokémon-related data to enrich the collection experience. The integration must stay behind clear boundaries so the domain remains independent from third-party APIs.

# Scope

## In scope

- external API adapters
- payload normalization
- error handling and retries
- caching strategy
- rate-limit awareness
- contract mapping to internal domain models

## Out of scope

- unrelated third-party integrations
- UI rendering of external data

# Responsibilities

This skill is responsible for:

- isolating external API integration behind adapters
- preventing external SDKs from leaking into the domain
- defining safe normalization and fallback behavior
- keeping the app resilient to service instability

# Architecture decisions

## 1. Treat the external API as an infrastructure concern

All calls to third-party services should be handled by infrastructure adapters, not directly in the domain or UI layers.

## 2. Normalize external data into stable internal types

The domain should not depend on external payload shapes or SDK types.

## 3. Handle failures explicitly

Network errors, 429s, and malformed responses should be handled via an explicit strategy.

## 4. Keep caching and throttling policy centralized

These concerns should not be duplicated across features.

# Workflow

1. Define the integration contract required by the domain.
2. Implement an adapter for the external service.
3. Normalize responses into internal domain types.
4. Apply caching, retries, and fallback behavior.
5. Expose the result through the domain or application layer.

# Implementation guidelines

- Keep external API client code minimal and focused.
- Map every external response to an internal contract.
- Use explicit error types for transient, rate-limit, and service errors.
- Apply backoff and retry strategies carefully.

# Coding standards

- Avoid leaking external library types into the domain package.
- Keep adapters thin and deterministic.
- Make failures observable and testable.

# Naming conventions

- Use names such as PokemonApiClient, CardMetadataAdapter, ExternalCardProvider, and CardDataNormalizer.

# Best practices

- Cache responses when appropriate and safe.
- Respect rate limits and avoid unnecessary requests.
- Fail closed or provide a graceful fallback when the external service is unavailable.

# Anti-patterns

Avoid:

- writing API calls directly inside use cases or components
- depending on third-party SDK types in the domain layer
- ignoring error handling for network instability

# Required patterns

- adapter-based integration
- normalized internal contract
- explicit error handling
- caching and rate-limit awareness

# Forbidden patterns

Do not:

- let the domain depend on HTTP or SDK details directly
- assume the external service is always available
- silently swallow integration failures

# Examples

```ts
export interface CardMetadataProvider {
  getCardById(id: string): Promise<CardMetadata | null>;
}
```

```ts
export class PokemonApiCardMetadataProvider implements CardMetadataProvider {
  async getCardById(id: string) {
    // call the external API and normalize the response
    return null;
  }
}
```

# Checklists

- [ ] External API access is isolated behind an adapter.
- [ ] External payloads are normalized before use.
- [ ] Failure handling is explicit and testable.
- [ ] Rate limits and cache policy are considered.

# Definition of done

A change is done when the external integration is resilient, isolated, and converted into stable internal contracts.

# Related skills

- project-architecture
- type-safety-and-validation
- domain-modeling
- import-and-export
