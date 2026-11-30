# Project Instructions

## Project Context

- Treat this repository as the source of truth for project-specific implementation details.
- Understand the existing architecture, folder structure, dependencies, and coding conventions before making changes.
- Follow established patterns instead of introducing new approaches unnecessarily.
- Check existing implementations before creating new utilities, components, hooks, or services.

## Codebase Exploration

- Start with the files directly related to the task.
- Trace relevant imports, dependencies, and component relationships before modifying code.
- Use the project's existing documentation and Graphify knowledge graph when useful.
- Avoid broad architectural changes unless explicitly requested or necessary.

## Implementation Guidelines

- Follow the existing tech stack and coding standards.
- Prefer reusable, maintainable, and type-safe implementations.
- Avoid unnecessary dependencies.
- Preserve existing functionality unless the task explicitly requires changing it.
- Keep changes focused and consistent with the project's architecture.
- Handle loading, error, empty, and success states where applicable.

## Graphify Integration

- Use Graphify when exploring code relationships, dependencies, execution paths, or potential change impact.
- Prefer targeted graph queries over manually scanning unrelated files.
- Use impact analysis before modifying shared components, utilities, services, or architectural foundations.
- Update the knowledge graph after significant structural changes when appropriate.
- Do not assume graph data is current; validate important findings against the actual source code.

## Testing and Validation

- Follow the repository's existing testing strategy.
- Run relevant unit tests, integration tests, and end-to-end tests when applicable.
- Run linting, formatting, and type checks for affected code.
- Investigate failures rather than assuming they are unrelated.
- Do not claim successful validation unless the corresponding checks have actually passed.

## Project-Specific Decisions

- Respect existing business rules and documented requirements.
- Do not invent requirements or silently change established behavior.
- Ask for clarification when important requirements are ambiguous.
- Document significant architectural or implementation decisions when appropriate.

## Completion Summary

When a task is complete, provide:

- Summary of changes.
- Important files modified.
- Tests and validation performed.
- Known limitations or remaining issues.
