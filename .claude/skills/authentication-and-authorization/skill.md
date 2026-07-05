---
name: authentication-and-authorization
description: Define how users authenticate, manage sessions, and access protected resources in Pokemanager.
---

# Purpose

This skill defines the authentication and authorization approach for Pokemanager. It covers identity, session handling, access control, and secure boundaries for protected features.

# Activation criteria

Use this skill when:

- introducing login, registration, or logout flows
- protecting routes or data access
- defining permissions or premium access rules
- integrating an identity provider or session store
- reviewing security-sensitive behavior

# Project context

Pokemanager includes user accounts, personal collections, wishlists, and future premium features. Authentication must be reliable, secure, and independent from the UI layer.

# Scope

## In scope

- sign-in and sign-up flows
- session management
- authorization rules
- protected resource access
- account security conventions
- premium gating integration

## Out of scope

- browser-specific UI styling
- unrelated account management features beyond auth and access control

# Responsibilities

This skill is responsible for:

- defining the authentication model
- keeping authorization rules explicit
- preventing security concerns from being scattered across the app
- guiding integration with infrastructure services and adapters

# Architecture decisions

## 1. Keep auth logic in the auth package and domain boundaries

Authentication and authorization logic should be organized in dedicated modules and exposed through clear interfaces.

## 2. Authorize at the boundary

Access decisions should be enforced at the API boundary, service boundary, or route boundary rather than relying on UI-only checks.

## 3. Separate identity from application logic

The domain should not need to know implementation details of the auth provider.

## 4. Use explicit roles and capabilities

Prefer capability-based or role-based checks that are easy to audit and extend.

# Workflow

1. Define the identity and authorization requirement.
2. Decide whether the rule belongs to authentication, authorization, or domain access control.
3. Implement the behavior in the auth or domain boundary.
4. Enforce it at the proper application boundary.
5. Add security-focused tests.

# Implementation guidelines

- Use secure session handling and short-lived tokens where appropriate.
- Keep sensitive operations behind explicit authorization checks.
- Avoid trusting client-side state for permission enforcement.
- Return clear authorization errors when access is denied.

# Coding standards

- Treat authentication as a security-sensitive cross-cutting concern.
- Keep secrets and credentials out of application code.
- Use environment variables for configuration and never hardcode secrets.
- Favor explicit permission checks over broad allow-all logic.

# Naming conventions

- Use names such as AuthService, SessionManager, PermissionChecker, and AccessPolicy.
- Use clear verbs for actions such as signIn, signOut, authorize, and requireAccess.

# Best practices

- Enforce authorization on the server and API boundary.
- Keep auth concerns centralized rather than duplicated.
- Design for future providers or migration by using interfaces and adapters.

# Anti-patterns

Avoid:

- trusting frontend state for authorization
- scattering permission checks across components
- hardcoding access rules in routes without a reusable policy layer

# Required patterns

- explicit auth interfaces
- centralized authorization policy
- boundary enforcement
- secure session and token handling

# Forbidden patterns

Do not:

- let components decide whether a user can access protected data
- expose protected data without verifying identity
- assume a user is authenticated because the UI renders a page

# Examples

```ts
export interface AuthContext {
  userId: string | null;
  isAuthenticated: boolean;
}

export class AuthorizationService {
  canAccessCollection(userId: string, ownerId: string): boolean {
    return userId === ownerId;
  }
}
```

# Checklists

- [ ] Protected resources enforce authorization at the boundary.
- [ ] Authentication is centralized and not duplicated.
- [ ] Security-sensitive flows have explicit tests.
- [ ] Secrets and tokens are handled safely.

# Definition of done

A change is done when authentication and authorization are secure, explicit, and enforced consistently across the relevant boundaries.

# Related skills

- project-architecture
- domain-modeling
- data-and-persistence
- deployment-and-operations
