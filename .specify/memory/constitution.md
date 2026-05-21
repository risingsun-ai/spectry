<!--
Sync Impact Report:
- Version change: 0.0.1 → 1.0.0
- Modified principles: N/A (initial constitution)
- Added sections: Core Principles (4), Development Workflow, Governance
- Templates requiring updates: ✅ plan-template.md, spec-template.md, tasks-template.md
- Follow-up TODOs: None
-->

# SpecKit Constitution

## Core Principles

### I. Code Quality (NON-NEGOTIABLE)
All code MUST pass linting and type checking before merge. Code reviews require at least one approval. Complexity must be justified with working tests. Technical debt MUST be documented and prioritized.

### II. Test-First Development (NON-NEGOTIABLE)
TDD is mandatory: Write failing tests first, then implement. 80%+ test coverage required for all new libraries. Integration tests for all inter-library contracts.

### III. User Experience Consistency
All interfaces MUST follow consistent patterns. CLI tools follow: stdin/args → stdout, errors → stderr. Support both JSON and human-readable output formats. Error messages must be actionable and consistent.

### IV. Performance Standards
All libraries MUST have documented performance characteristics. Operations under 100ms MUST be synchronous. Larger operations MUST support progress callbacks or async patterns. Memory usage MUST be bounded and documented.

## Development Workflow

Code changes MUST follow: Write tests → Run tests → Implement → Verify → Review → Merge.

## Governance

Amendments require documentation and team approval. Version follows semantic versioning.

**Version**: 1.0.0 | **Ratified**: 2025-05-21 | **Last Amended**: 2025-05-21