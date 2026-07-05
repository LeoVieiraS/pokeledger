---
name: type-safety-and-validation
description: Standardize how TypeScript, Zod, runtime validation, and shared contracts are used across the Pokemanager codebase.
---

# Purpose

This skill defines how strong typing and validation are handled across the monorepo. It ensures that domain rules, API input, persistence contracts, and UI forms are validated consistently and safely.

# Activation criteria

Use this skill when:

- introducing new schemas, DTOs, or request payloads
- defining domain entities or value objects
- validating GraphQL input or form data
- modeling persistence contracts
- deciding whether a type should be inferred, explicit, or validated at runtime

# Project context

Pokemanager relies on TypeScript, Zod, and explicit contracts to preserve correctness. The architecture requires that business rules remain independent from infrastructure and that the domain model remains predictable and testable.

# Scope

## In scope

- TypeScript typing strategy
- Zod schema design
- runtime validation patterns
- shared contract ownership
- API and form input validation
- environment variable validation

## Out of scope

- implementation details of database queries
- UI component rendering logic
- feature business rules without a validation concern

# Responsibilities

This skill is responsible for:

- defining the default strategy for types and schemas
- ensuring runtime validation is applied where external input enters the system
- preventing type drift between layers
- guiding safe conversions between domain and transport models

# Architecture decisions

## 1. Use explicit types for public contracts

Public interfaces, repository ports, GraphQL input types, and feature APIs should use explicit TypeScript types instead of relying on inference alone.

## 2. Use Zod at system boundaries

Use Zod to validate external inputs such as:

- user input from forms
- GraphQL arguments
- API payloads
- environment configuration
- imported file content

## 3. Separate domain types from transport types

Do not reuse infrastructure or transport models directly inside the domain layer. Convert them into domain-specific types at the boundary.

## 4. Keep validation close to the boundary

Validation should occur at the system boundary where data enters the application, not deep inside business logic.

# Workflow

1. Define the domain or input shape.
2. Create or update a Zod schema when the data crosses a boundary.
3. Convert the parsed value into the internal domain type.
4. Propagate the validated result through the application.
5. Add tests that prove invalid input is rejected.

# Implementation guidelines

- Prefer discriminated unions and literal types for stateful domain objects.
- Use Zod object schemas for structured input.
- Use branded types or domain-specific wrappers when a primitive needs stronger semantics.
- Keep schemas close to the modules that consume them.
- Reuse shared schemas instead of duplicating similar validation logic.

# Coding standards

- Avoid any or unknown unless the use case truly requires it.
- Keep types narrow and specific.
- Make invalid states unrepresentable whenever possible.
- Prefer parse and transform pipelines over ad hoc checks.

# Naming conventions

- Use PascalCase for types and interfaces.
- Use camelCase for schemas and variables.
- Name schemas consistently, for example: createCardInputSchema, cardFilterSchema.
- Use suffixes such as Input, Output, Payload, and Result when helpful.

# Best practices

- Validate once at the boundary and trust the parsed value inside the application.
- Keep runtime validation and TypeScript types aligned.
- Share schemas between GraphQL and form layers when the shape is identical.
- Treat validation as part of the application contract, not an afterthought.

# Anti-patterns

Avoid:

- accepting unvalidated input and trusting it later
- duplicating the same shape in multiple places without a shared schema
- using broad types when the domain can be represented more precisely
- mixing domain models with transport DTOs

# Required patterns

- schema-first validation at system boundaries
- explicit input and output types for use cases
- domain mapping between external and internal models
- runtime validation for external data

# Forbidden patterns

Do not:

- bypass validation for convenience
- put Zod validation in the wrong layer just to make code shorter
- spread raw request objects into domain logic directly

# Examples

```ts
import { z } from 'zod';

export const createCardInputSchema = z.object({
  name: z.string().min(1),
  setCode: z.string().min(1),
  quantity: z.number().int().positive(),
});

export type CreateCardInput = z.infer<typeof createCardInputSchema>;
```

```ts
const result = createCardInputSchema.safeParse(input);
if (!result.success) {
  throw new Error('Invalid input');
}
```

# Checklists

- [ ] External input is validated at the boundary.
- [ ] Shared contracts have explicit types.
- [ ] Domain models do not depend on transport-only types.
- [ ] Invalid states are handled intentionally.

# Definition of done

A change is done when validation and typing are explicit, shared, and consistent across the relevant layer.

# Related skills

- project-architecture
- repository-conventions
- domain-modeling
- graphql-api-contracts
