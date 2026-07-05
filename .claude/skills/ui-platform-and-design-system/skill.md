---
name: ui-platform-and-design-system
description: Define the frontend UI conventions, responsive behavior, component structure, and shared design-system expectations for Pokemanager.
---

# Purpose

This skill defines how the web UI should be built for Pokemanager. It covers component structure, responsive behavior, design-system usage, accessibility expectations, and how the UI should remain composable and maintainable.

# Activation criteria

Use this skill when:

- creating components or screen-level features
- introducing shared UI primitives
- defining responsive layouts or interaction patterns
- reviewing accessibility or design consistency

# Project context

Pokemanager is a responsive web application intended for mobile browsers as well as larger screens. The UI should be simple, accessible, and consistent without overcomplicating the implementation.

# Scope

## In scope

- component structure and decomposition
- responsive behavior and mobile-first design
- shared UI primitives and patterns
- accessibility quality bar
- composition of features and pages

## Out of scope

- backend business rules
- non-UI infrastructure details

# Responsibilities

This skill is responsible for:

- defining the web UI architecture for the project
- preserving consistency across components and screens
- encouraging accessible and responsive experiences
- keeping UI logic separate from domain behavior

# Architecture decisions

## 1. Use a small, composable component system

Build the interface from small reusable primitives and feature-specific composition rather than large monolithic components.

## 2. Prefer mobile-first responsive behavior

The UI should work well on small screens first and expand gracefully for larger breakpoints.

## 3. Keep business logic out of components

Components should present data and invoke behavior through hooks or services, not contain domain rules directly.

## 4. Use accessible defaults

Accessibility should be a default expectation, not an afterthought.

# Workflow

1. Identify the UI responsibility being implemented.
2. Decide whether the code belongs in a primitive, feature component, or page composition layer.
3. Build the UI with reusable composition.
4. Connect it to hooks, services, or API contracts.
5. Verify behavior and accessibility.

# Implementation guidelines

- Use Tailwind CSS for styling consistency.
- Favor clear component boundaries and simple props.
- Keep feature state near the feature rather than in global components.
- Use responsive utilities intentionally and consistently.

# Coding standards

- Components should be focused and readable.
- Avoid over-abstracting the UI.
- Prefer explicit props and simple state handling.
- Ensure interaction states are understandable and testable.

# Naming conventions

- Use PascalCase for component names.
- Use descriptive names such as CollectionCard, SearchFilters, and DashboardSummary.
- Use feature-oriented folders for grouped UI code.

# Best practices

- Build from primitives to composite features.
- Keep interactions predictable.
- Make forms and controls accessible by default.
- Reuse shared patterns rather than inventing new ones.

# Anti-patterns

Avoid:

- giant page components that mix layout, logic, and styling
- duplicated UI patterns across features
- inaccessible form controls and navigation

# Required patterns

- mobile-first responsive layout
- composable UI components
- accessible interactions
- clear separation between UI and domain logic

# Forbidden patterns

Do not:

- place business rules inside presentational components
- create one-off UI structures without considering reusability
- ignore accessibility for the sake of speed

# Examples

```tsx
export function CollectionCard({ card, onAdd }: CollectionCardProps) {
  return (
    <div className="rounded-lg border p-4">
      <h3 className="font-semibold">{card.name}</h3>
      <button onClick={onAdd}>Add to collection</button>
    </div>
  );
}
```

# Checklists

- [ ] The UI is responsive and works on mobile.
- [ ] Components are small and reusable.
- [ ] Accessibility expectations are met.
- [ ] Domain logic remains outside presentation components.

# Definition of done

A change is done when the UI is responsive, accessible, composable, and aligned with the shared design-system conventions.

# Related skills

- project-architecture
- repository-conventions
- graphql-api-contracts
