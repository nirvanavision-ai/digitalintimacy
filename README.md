# Digital Intimacy

A mobile-first vertical video platform for the adult creator economy.
Prepaid wallets, one-dollar unlocks, branching series, verified performers,
double-blind identity. Compliance is the moat, not the overhead.

## In this repository

- **`db/`** — PostgreSQL schema: the atomic wallet ledger, per-node
  entitlements, performer records behind the 2257 firewall, and the publish
  gate invariants, with tests in `db/test_invariants.sql`.
- **`site/`** — the pre-launch site and interactive feed prototype: age gate,
  procedural screening-room demo of the branching mechanic, creator terms,
  and the full compliance surface (terms, privacy, § 2257 notice, removal
  routes, billing support). See `site/README.md`.
