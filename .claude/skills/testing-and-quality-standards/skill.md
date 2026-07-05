---
name: testing-and-quality-standards
description: Define the testing strategy, quality bar, and verification practices for the Pokemanager monorepo.
---

# Purpose

This skill defines how the project should be tested and how quality should be maintained across unit, integration, and end-to-end layers. It ensures that new features are verified in a practical and sustainable way.

# Activation criteria

Use this skill when:

- creating or updating tests
- defining a new feature workflow
- choosing where a bug should be covered
- establishing quality expectations for CI or review
- introducing shared fixtures or helpers

# Project context

Pokemanager is expected to grow steadily and to support critical user flows such as collection management, authentication, search, and import/export. A reliable testing strategy is essential to preserve confidence as the system evolves.

# Scope

## In scope

- unit testing conventions
- integration testing strategy
- end-to-end testing with Playwright
- fixtures and shared test helpers
- coverage expectations
- quality gates and review expectations

## Out of scope

- production runtime observability details
- deployment-specific smoke tests beyond the project standards

# Responsibilities

This skill is responsible for:

- defining the testing pyramid for the project
- establishing shared conventions for test design
- guiding when to use unit, integration, and end-to-end tests
- keeping quality expectations explicit and consistent

# Architecture decisions

## 1. Test the behavior, not the implementation

Prefer assertions on outputs and observable behavior over testing private implementation details.

## 2. Use the smallest layer that proves the behavior

- unit tests for pure domain logic
- integration tests for repositories, resolvers, or use cases with real collaborators
- end-to-end tests for critical user journeys

## 3. Keep fixtures reusable

Shared fixtures and builders should live in the testing package and be used consistently.

## 4. Treat tests as part of the product contract

Whenever a bug is fixed, add or update a regression test.

# Workflow

1. Identify the behavior to verify.
2. Choose the appropriate test layer.
3. Create the smallest focused test case.
4. Run the relevant test suite.
5. Add regression coverage when fixing defects.

# Implementation guidelines

- Use Vitest for unit and integration tests.
- Use Playwright for browser-based end-to-end flows.
- Keep tests readable and explicit.
- Use descriptive test names.
- Mock at the boundary only when necessary and with a clear reason.

# Coding standards

- Tests should be deterministic.
- Avoid unnecessary test setup complexity.
- Prefer real behavior over brittle mocks.
- Keep test data minimal and intentional.

# Naming conventions

- Name test files with .test.ts or .spec.ts.
- Use descriptive test names that describe the behavior.
- Use describe blocks to group related cases.
- Use test or it for individual scenarios.

# Best practices

- Cover the happy path and the main failure path.
- Add regression tests for bugs.
- Keep test fixtures isolated and reusable.
- Use shared helpers for repeated setup.

# Anti-patterns

Avoid:

- asserting only on mock behavior
- over-mocking unrelated layers
- writing brittle tests tied to implementation details
- skipping edge cases that are likely to regress

# Required patterns

- behavior-oriented testing
- layered test strategy
- regression coverage
- reusable fixtures

# Forbidden patterns

Do not:

- rely on implementation details instead of observable results
- add test-only production code unless absolutely necessary
- keep failing or flaky tests unresolved

# Examples

```ts
it('adds a card to the collection when the quantity is valid', async () => {
  const result = await addCardToCollection.execute({ cardId: '1', quantity: 1 });
  expect(result).toBeDefined();
});
```

```ts
it('rejects invalid quantities', async () => {
  await expect(addCardToCollection.execute({ cardId: '1', quantity: 0 })).rejects.toThrow();
});
```

# Checklists

- [ ] The change has relevant test coverage.
- [ ] The test targets behavior rather than implementation details.
- [ ] Regression cases are included when fixing a bug.
- [ ] The test suite remains deterministic and readable.

# Definition of done

A change is done when the relevant behavior is verified by tests at the proper layer and the change does not introduce regressions.

# Related skills

- project-architecture
- repository-conventions
- type-safety-and-validation
