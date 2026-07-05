---
name: import-and-export
description: Define how users import and export Pokémon card collection data safely and consistently in Pokemanager.
---

# Purpose

This skill defines how import and export workflows should be implemented in Pokemanager. It covers parsing, validation, transformation, and safe file handling for collection data exchange.

# Activation criteria

Use this skill when:

- implementing import or export features
- parsing uploaded files or exported data
- adding support for new file formats
- defining recovery behavior for malformed input

# Project context

Pokemanager includes collection management and future data portability needs. Import and export should be reliable, explicit, and resilient to bad input.

# Scope

## In scope

- import of collection data from files or external sources
- export of collection data in structured formats
- validation and transformation of imported records
- handling malformed or partial data

## Out of scope

- general file storage infrastructure
- unrelated data synchronization features

# Responsibilities

This skill is responsible for:

- defining the import/export workflow model
- ensuring imported data is validated before use
- preserving consistent output formats for export
- guiding behavior for malformed data and partial failures

# Architecture decisions

## 1. Validate imported data before applying it

Imported data should be parsed and validated before it reaches the domain layer.

## 2. Keep import/export adapters separate

Parsing logic should be isolated from the domain rules that consume the data.

## 3. Preserve deterministic export formats

Exported files should be structured, readable, and predictable.

## 4. Fail gracefully

Malformed imports should produce clear errors and preserve user trust.

# Workflow

1. Receive the import/export input.
2. Parse and validate the file or payload.
3. Transform the parsed data into internal domain types.
4. Apply the operation through the application or domain layer.
5. Report results or errors clearly to the user.

# Implementation guidelines

- Prefer explicit schema validation for every supported import format.
- Keep transformation logic separate from the domain rules.
- Preserve user-friendly error messages for invalid records.
- Support partial failures carefully and report them clearly.

# Coding standards

- Keep import logic focused and testable.
- Do not let parsing code mutate domain state directly.
- Use explicit error handling for malformed data.

# Naming conventions

- Use names such as ImportCollectionData, ExportCollectionData, ParseImportFile, and TransformImportedRecords.

# Best practices

- Treat imported data as untrusted input.
- Support idempotent import behavior where appropriate.
- Write tests with representative malformed samples.

# Anti-patterns

Avoid:

- applying imported data without validation
- mixing parsing and persistence concerns in one place
- exporting data in inconsistent or ambiguous formats

# Required patterns

- boundary validation for imports
- explicit transformation layer
- clear error reporting
- deterministic export format

# Forbidden patterns

Do not:

- silently ignore malformed records without reporting them
- store raw imported payloads without transformation when domain types are needed

# Examples

```ts
export const importCollectionSchema = z.object({
  cards: z.array(z.object({ cardId: z.string(), quantity: z.number().int().positive() })),
});
```

# Checklists

- [ ] Imported data is validated before use.
- [ ] Export format is deterministic and documented.
- [ ] Malformed input produces explicit errors.
- [ ] Import/export behavior is covered by tests.

# Definition of done

A change is done when import and export workflows are safe, explicit, and resilient to bad data.

# Related skills

- type-safety-and-validation
- collection-management
- external-pokemon-api-integration
