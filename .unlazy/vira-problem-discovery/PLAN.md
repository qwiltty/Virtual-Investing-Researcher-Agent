# Plan: VIRA problem discovery

Scope: vira-problem-discovery
Depth: tree 3
Mode: orchestrated

## Contract

- Research the VIRA retail-investor problem. Treat the broker as the case sponsor and the investor as the target user unless the brief indicates otherwise.
- Each leaf writes one Russian Markdown evidence note with sourced observations, inferences, contrary evidence and limitations. The driver compares candidate statements and writes the final Russian report in docs/VIRA-UX-исследование-проблемы.md.
- Native Codex subagents run the three independent leaves in one wave. PowerShell and Node run local coordination commands from the repository root. The driver verifies every qualitative gate against cited records or original pages. Human review is the oracle for evidence strength and relevance.
- Project files are evidence. Keep the existing waterfall trace, distinguish planned, observed and built outcomes, and preserve existing project work.

## Current contract inventory

Contract revision: 1.

| ID | Required outcome or constraint | Owner | Observing gate or manual review | Disposition | Revision |
|---|---|---|---|---|---|
| C1 | Identify user, trigger, job and unmet need | Root | G1 | ACTIVE | 1 |
| C2 | Check official product capabilities and original investor evidence | 1.1.2, 1.1.3 | G1 in both leaves, root G2 | ACTIVE | 1 |
| C3 | Trace local docs and Waterfall decisions | 1.1.1 | leaf G1, root G5 | ACTIVE | 1 |
| C4 | Compare agent variants and select based on evidence and counterexamples | 1.1 | N3, root G3 | ACTIVE | 1 |
| C5 | Provide a bounded validation protocol and state which evidence is still missing | Root | G4 | ACTIVE | 1 |
| C6 | Use unlazy, find-skills, ECC and Superpowers with distinct parallel subagents | Root | G6, node N1 and N5 | ACTIVE | 1 |

## Tree

- 1 VIRA research ........ GATES.md
  - 1.1 Evidence synthesis ........ gates/node-1.1.md
    - 1.1.1 Project and waterfall evidence ........ gates/leaf-1.1.1.md
    - 1.1.2 Investor behavior evidence ........ gates/leaf-1.1.2.md
    - 1.1.3 Existing solutions ........ gates/leaf-1.1.3.md

## Leaf dispatch table

| Leaf | Owns | Needs | Tier | Planned wave | State |
|---|---|---|---|---|---|
| 1.1.1 | .unlazy/vira-problem-discovery/evidence-1.1.1.md | - | judgment | 1 | VERIFIED |
| 1.1.2 | .unlazy/vira-problem-discovery/evidence-1.1.2.md | - | judgment | 1 | VERIFIED |
| 1.1.3 | .unlazy/vira-problem-discovery/evidence-1.1.3.md | - | judgment | 1 | VERIFIED |
