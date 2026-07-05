---
name: deployment-and-operations
description: Define the deployment, environment, and operational conventions for running Pokemanager on Vercel and related infrastructure.
---

# Purpose

This skill defines how Pokemanager should be deployed, configured, and operated in development and production environments. It covers Vercel deployment expectations, environment management, runtime configuration, and operational readiness.

# Activation criteria

Use this skill when:

- preparing a deployment
- adding or updating environment variables
- changing runtime configuration
- reviewing production readiness
- introducing operational tooling or observability

# Project context

Pokemanager is intended to be deployed on Vercel as a web application. The deployment process should be predictable, secure, and simple while still supporting the needs of a growing product.

# Scope

## In scope

- Vercel deployment conventions
- environment variable handling
- runtime configuration practices
- Docker and local environment conventions
- operational readiness and observability expectations

## Out of scope

- low-level infrastructure provisioning beyond the project-level conventions

# Responsibilities

This skill is responsible for:

- defining deployment and operational expectations
- keeping environment handling explicit and secure
- guiding predictable production readiness
- preserving the ability to run locally and in production with minimal drift

# Architecture decisions

## 1. Keep configuration explicit

Environment variables and runtime configuration should be declared clearly and validated at startup.

## 2. Keep deployment concerns separate from domain logic

The deployment layer should not define or mutate business rules.

## 3. Prefer predictable production behavior

The production setup should be simple, observable, and consistent with local development.

## 4. Use environment-specific configuration intentionally

Different environments should vary only where needed, not by accident.

# Workflow

1. Identify the runtime configuration requirement.
2. Add or update the environment variable contract.
3. Validate configuration at startup or build time.
4. Ensure the deployment path remains aligned with the app architecture.
5. Verify the change in local and target environments where practical.

# Implementation guidelines

- Validate environment variables using a shared configuration layer.
- Keep secrets out of source control.
- Keep local and production behavior aligned where possible.
- Document any required environment configuration clearly.

# Coding standards

- Do not hardcode secrets or environment-specific values.
- Make configuration explicit and discoverable.
- Keep deployment setup simple and maintainable.

# Naming conventions

- Use descriptive names for environment variables such as DATABASE_URL, NEXT_PUBLIC_API_URL, and AUTH_SECRET.
- Keep configuration groups organized and documented.

# Best practices

- Use a single source of truth for configuration.
- Fail fast when required environment values are missing or invalid.
- Keep deployment artifacts reproducible and reviewable.

# Anti-patterns

Avoid:

- scattering configuration across the codebase without a standard approach
- hardcoding URLs, secrets, or feature toggles into the source
- relying on implicit environment behavior that is hard to reason about

# Required patterns

- explicit environment contract
- startup-time validation
- predictable deployment process
- clear operational boundaries

# Forbidden patterns

Do not:

- treat environment variables as a free-form global escape hatch
- allow production code to silently depend on missing configuration
- mix deployment concerns with domain logic

# Examples

```ts
export const env = z.object({
  DATABASE_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
});
```

# Checklists

- [ ] Environment variables are documented and validated.
- [ ] Production deployment behavior is predictable.
- [ ] Secrets are handled safely.
- [ ] Operational concerns remain separate from business logic.

# Definition of done

A change is done when deployment and environment handling are explicit, secure, and aligned with the project architecture.

# Related skills

- project-architecture
- authentication-and-authorization
- data-and-persistence
