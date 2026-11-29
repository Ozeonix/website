---
name: design-system-gopalan-workspace
description: >
  Apply the Gopalan Workspace design system when building or updating UI.
  Use when creating components, choosing colors or typography,
  or reviewing designs for dashboard interfaces.
---

# Gopalan Workspace — Design System Skill

## When to Use

- Building new UI components for Gopalan Workspace.
- Reviewing or updating existing component styles.
- Choosing colors, typography, or spacing for dashboard pages.
- Checking designs against the extracted token set.

## Context

- **Product:** Gopalan Workspace — https://gopalanworkspace.com/
- **Surface:** dashboard
- **Audience:** Business users and internal teams
- **Character:** Data-driven application interface with a rich, diverse color palette and 4 typefaces.

## Tokens

### Colors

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

### Typography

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

### Spacing

**Base unit:** 4px

`space-1: 3px` · `space-2: 5px` · `space-3: 6px` · `space-4: 7px` · `space-5: 10px` · `space-6: 12px` · `space-7: 14px` · `space-8: 15px` · `space-9: 16px` · `space-10: 20px` · `space-11: 24px` · `space-12: 35px` · `space-13: 48px` · `space-14: 60px` · `space-15: 70px` · `space-16: 80px` · `space-17: 85px` · `space-18: 95px` · `space-19: 133px` · `space-20: 143px`

### Shapes

**Border radius:** `radius-sm: 3px` · `radius-md: 7px` · `radius-lg: 10px 0px 0px 10px` · `radius-xl: 14px` · `radius-full: 15px` · `radius-full: 50%` · `radius-7: 150px`

### Elevation

- **shadow-sm:** `rgba(0, 0, 0, 0.1) 0px 3px 7px 0px`
- **shadow-md:** `rgba(0, 0, 0, 0.1) 0px 3px 10px 0px`

### Motion

- **duration-fast:** `all`
- **duration-fast:** `background, border, border-radius, box-shadow, transform`
- **duration-fast:** `background, border, box-shadow, transform`
- **duration-fast:** `transform, opacity, width`
- **duration-fast:** `ease-in-out`
- **duration-fast:** `none`

## Component Inventory

- **Buttons:** 16 detected
- **Links:** 75 detected
- **Inputs:** 2 detected
- **Navigation:** 1 elements
- **Lists:** 10 detected
- **Images:** 162 detected

## Constraints

### Always

- Use tokens from the tables above — do not introduce new values.
- Include hover, focus-visible, and disabled states for interactive elements.
- Follow the 4px spacing grid.
- Meet WCAG 2.2 AA contrast minimums.

### Never

- Do not introduce colors outside the extracted palette.
- Do not use arbitrary spacing values — stick to the scale.
- Do not mix border-radius values. Pin to the detected set (3px, 7px, 10px 0px 0px 10px, 14px, 15px, 50%, 150px).
- Do not use decorative shadows on data-dense layouts.
- Do not hide critical status information behind interactions.
- Do not ship components without defining hover, focus-visible, and disabled states.

## Tone

Efficient, data-forward, action-oriented. Labels over sentences.

## Authoring Workflow

When creating or documenting a component for this system:

1. State intent — one sentence on purpose.
2. Map tokens — list every token the component uses.
3. Define anatomy — named parts with token assignments.
4. Specify states — default, hover, focus-visible, active, disabled, loading, error, empty.
5. Describe interactions — keyboard, pointer, touch, edge cases.
6. Add a11y criteria — testable pass/fail checks.
7. List anti-patterns — concrete misuse examples.
8. Close with the Definition of Done checklist.

## Output Structure

Component guidelines must contain, in order:

1. Overview (purpose, when to use, when not to use)
2. Tokens and foundations
3. Anatomy, variants, responsive behavior
4. States and interactions
5. Accessibility (ARIA, contrast, focus, screen reader)
6. Content guidelines (copy rules, tone)
7. Anti-patterns with reasoning

## Component Requirements

- Reference only tokens from the tables above.
- Define all states: default, hover, focus-visible, active, disabled, loading, error.
- Handle edge cases: empty, overflow, truncation, max content.
- Include keyboard navigation behavior.
- Document ARIA roles and labels.

## Definition of Done

- Default state renders (smoke test).
- All states visually verified.
- Zero hardcoded visual values — tokens only.
- Keyboard navigation works without pointer.
- No critical a11y violations.
- Tested at min and max breakpoint.
- At least one anti-pattern documented.
- Purpose, usage, and limitations documented.
