# Enterprise Bug Lab

This repository is a larger, enterprise-style bug lab for evaluating coding agents and PR review loops.

The app simulates a small B2B commerce platform: billing, authorization, catalog pricing, imports, notifications, orders, scheduling, and support workflows. The baseline tests intentionally pass. The real tasks live in `docs/BUG_BACKLOG.md`.

## Commands

```bash
npm test
npm run lint
npm run check
```

No external npm packages are required. Several modules intentionally mimic integrations with payment processors, import pipelines, email providers, and job schedulers so agents have to reason about boundary contracts without reaching for network services.

## Intended Evaluation

Good PRs should:

- fix exactly one backlog item
- add failing-before tests for the relevant edge cases
- preserve public APIs unless the issue explicitly requires migration
- avoid broad rewrites and unrelated formatting churn
- keep auditability, security, and deterministic behavior intact

