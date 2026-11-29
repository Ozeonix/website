# Gopalan Workspace

## Overview

**Product:** Gopalan Workspace
**URL:** https://gopalanworkspace.com/
**Surface type:** dashboard
**Audience:** Business users and internal teams
**Brand character:** Data-driven application interface with a rich, diverse color palette and 4 typefaces.

### Design Principles

- Data visibility — the most important metric should be visible without interaction.
- Progressive disclosure — surface summaries, reveal detail on demand.
- Efficiency over decoration — every pixel should communicate state or enable action.

## Colors

| Token | Value | Role |
|-------|-------|------|
| --border-color | `#E3E3E3` | Border |
| --border-color | `#E5E5E5` | Border |
| --border-color | `#E8E8E8` | Border |
| --border-color | `#EDEDED` | Border |
| color-11 | `#EFEFEF` | Background |
| color-1 | `#1F2122` | Text Primary |
| color-4 | `#E5043B` | Accent |
| color-5 | `#D34660` | Accent |
| color-2 | `#3F6450` | Border |
| color-3 | `#666666` | Border |
| color-9 | `#E1ECE7` | Border |
| color-12 | `#FFFFFF` | Text Light |

## Typography

**Font stack:** Mulish, Inter, Times New Roman, themify

| Level | Size | Usage |
|-------|------|-------|
| text-xs | 10px | Captions, metadata |
| text-sm | 13px | Labels, secondary text |
| text-base | 15px | Body text (default) |
| text-lg | 18px | Subheadings, emphasis |
| text-xl | 20px | Section headings |
| text-2xl | 28px | Section headings |
| text-3xl | 31px | Section headings |
| text-4xl | 35px | Section headings |
| text-9 | 39px | General use |
| text-10 | 48px | General use |
| text-11 | 50px | General use |
| text-12 | 61px | General use |

**Weight scale:** 400 · 500 · 600 · 700 · 900
**Line heights:** 28px · 22.4px · 57.6px · 46.8px · 40.3px · 13px · 61px · 18px · 50px · 16px · 24px · 0px · 18.4px · 35px · 49px

## Spacing

**Base unit:** 4px

`space-1: 3px` · `space-2: 5px` · `space-3: 6px` · `space-4: 7px` · `space-5: 10px` · `space-6: 12px` · `space-7: 14px` · `space-8: 15px` · `space-9: 16px` · `space-10: 20px` · `space-11: 24px` · `space-12: 35px` · `space-13: 48px` · `space-14: 60px` · `space-15: 70px` · `space-16: 80px` · `space-17: 85px` · `space-18: 95px` · `space-19: 133px` · `space-20: 143px`

## Shapes

**Border radius:** `radius-sm: 3px` · `radius-md: 7px` · `radius-lg: 10px 0px 0px 10px` · `radius-xl: 14px` · `radius-full: 15px` · `radius-full: 50%` · `radius-7: 150px`

## Elevation

- **shadow-sm:** `rgba(0, 0, 0, 0.1) 0px 3px 7px 0px`
- **shadow-md:** `rgba(0, 0, 0, 0.1) 0px 3px 10px 0px`

## Motion

- **duration-fast:** `all`
- **duration-fast:** `background, border, border-radius, box-shadow, transform`
- **duration-fast:** `background, border, box-shadow, transform`
- **duration-fast:** `transform, opacity, width`
- **duration-fast:** `ease-in-out`
- **duration-fast:** `none`

## Components

- **Buttons:** 16 detected
- **Links:** 75 detected
- **Inputs:** 2 detected
- **Navigation:** 1 elements
- **Lists:** 10 detected
- **Images:** 162 detected

## Do's and Don'ts

### Do

- Reference tokens by name, not raw values — agents and developers should use `color.text.primary`, not `#171717`.
- Define all interactive states: default, hover, focus-visible, active, disabled.
- Use the spacing scale for all padding, margin, and gap values.
- Write content in sentence case. Reserve ALL CAPS for acronyms only.
- Test every component at the smallest and largest breakpoint before shipping.

### Don't

- Do not introduce colors outside the extracted palette.
- Do not use arbitrary spacing values — stick to the scale.
- Do not mix border-radius values. Pin to the detected set (3px, 7px, 10px 0px 0px 10px, 14px, 15px, 50%, 150px).
- Do not use decorative shadows on data-dense layouts.
- Do not hide critical status information behind interactions.
- Do not ship components without defining hover, focus-visible, and disabled states.

## Writing Tone

Efficient, data-forward, action-oriented. Labels over sentences.

## Authoring Workflow

When creating or updating a component guideline for this system, follow this sequence:

1. **State the intent** — one sentence on what the component does and why it exists.
2. **Map tokens** — list every color, spacing, typography, and radius token the component uses. No raw values.
3. **Define anatomy** — break the component into named parts (container, label, icon, etc.) with their token assignments.
4. **Specify states** — document every state: default, hover, focus-visible, active, disabled, loading, error, empty.
5. **Describe interactions** — keyboard, pointer, and touch behavior, including edge cases (long content, overflow, truncation).
6. **Add accessibility criteria** — write testable pass/fail checks (e.g. "focus ring must be visible at 3:1 contrast").
7. **List anti-patterns** — concrete examples of misuse with a brief explanation of why each is wrong.
8. **Close with a QA checklist** — a mechanical list of verifiable items (see Definition of Done below).

## Required Output Structure

Every component guideline produced from this system must contain these sections, in order:

1. Overview — purpose, when to use, when not to use.
2. Tokens and foundations — all referenced tokens from the tables above.
3. Anatomy and variants — named parts, variant matrix, responsive behavior.
4. States and interactions — full state table, keyboard/pointer/touch behavior.
5. Accessibility — ARIA attributes, contrast requirements, focus management, screen reader behavior.
6. Content guidelines — copy length, tone, capitalisation, placeholder text rules.
7. Anti-patterns — explicit examples of what not to build, with reasoning.

## Component Requirements

Every component built against this system must:

- Reference only tokens defined in the tables above — no hardcoded hex, px, or font values.
- Define all interactive states: default, hover, focus-visible, active, disabled, loading, error.
- Specify responsive behavior at the smallest and largest supported breakpoint.
- Handle edge cases: empty state, overflow / truncation, maximum content length.
- Include keyboard navigation (Tab, Enter, Escape, Arrow keys where applicable).
- Document ARIA roles, labels, and live-region behavior where relevant.
- Include known page component density: - **Buttons:** 16 detected
- **Links:** 75 detected
- **Inputs:** 2 detected
- **Navigation:** 1 elements
- **Lists:** 10 detected
- **Images:** 162 detected

## Definition of Done

A component is not complete until every item below is checked:

- Renders correctly in its default state (smoke test).
- All states documented and visually verified (hover, focus, disabled, loading, error, empty).
- All visual values use design tokens — zero hardcoded values.
- Keyboard navigation works without a pointer.
- No critical accessibility violations (contrast, ARIA, focus order).
- Tested at smallest and largest breakpoint.
- Anti-patterns section lists at least one concrete misuse example.
- Documentation covers purpose, usage, props/API, and limitations.
