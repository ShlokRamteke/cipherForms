---
name: CipherForm
description: Privacy-First Form Builder & Intelligent RAG Analytics Engine
colors:
  primary: "#1a1a1a"
  primary-hover: "#333333"
  neutral-bg: "#f5f5f0"
  neutral-surface: "#ffffff"
  neutral-muted: "#4a4a4a"
  neutral-subtle: "#64748b"
  border-ink: "#1a1a1a"
  accent-amber: "#d97706"
typography:
  display:
    fontFamily: "Crimson Pro, Georgia, Cambria, serif"
    fontSize: "clamp(2.5rem, 6vw, 4.5rem)"
    fontWeight: 300
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Crimson Pro, Georgia, Cambria, serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "normal"
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "JetBrains Mono, Liberation Mono, monospace"
    fontSize: "0.625rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.15em"
rounded:
  none: "0px"
  sm: "2px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral-bg}"
    rounded: "{rounded.none}"
    padding: "16px 32px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.neutral-surface}"
    rounded: "{rounded.none}"
    padding: "16px 32px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    rounded: "{rounded.none}"
    padding: "16px 32px"
  input-field:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    rounded: "{rounded.none}"
    padding: "12px 16px"
  card-panel:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.none}"
    padding: "24px 32px"
---

# Design System: CipherForm

## Overview

**Creative North Star: "The Cryptographic Monograph"**

CipherForm's visual world merges the meticulous discipline of Swiss editorial layout with the tactile, high-security rigor of a cryptographic blueprint. The experience rejects ephemeral SaaS trends, glassmorphic bubbles, and generic rounded cards in favor of stark contrast, deliberate spatial tension, and uncompromising architectural permanence.

Every surface evokes an authentic cryptographic dossier or research terminal: warm tactile paper canvases (`#f5f5f0`), razor-sharp obsidian ink borders (`#1a1a1a`), italicized high-contrast serifs (`Crimson Pro`) paired with utilitarian monospace indicators (`JetBrains Mono`), and hard-offset architectural drop shadows. The system treats form fields, encryption privacy policies, and RAG analytics streams not as consumer widgets, but as critical security infrastructure.

**Key Characteristics:**
- Tactile alabaster paper ground contrasted with pitch-black obsidian ink rules.
- High-contrast editorial typography featuring expressive serif headings and disciplined monospace metadata.
- Sharp 0px corner geometry, explicit hairline divider borders, and 1px/4px hard offset drop shadows with zero diffuse blur.
- Monolithic buttons and structured technical data grids with clear status indicators.

## Colors

The palette is rooted in high-contrast editorial monochrome with warm tactile paper grounds and precise semantic security accents.

### Primary
- **Obsidian Ink** (`#1a1a1a`): The primary structural color used for high-emphasis text, primary solid action buttons, strict 1px hairline borders, and graphic crosshairs.
- **Obsidian Hover** (`#333333`): Subtle lift state for primary ink buttons and active interactive elements.

### Neutral
- **Alabaster Paper** (`#f5f5f0`): Warm, physical paper canvas background that gives the interface its signature editorial monograph ground.
- **Technical White** (`#ffffff`): Pure crisp container background for data tables, metrics cards, form canvas panels, and input surfaces.
- **Carbon Muted** (`#4a4a4a`): Secondary body copy, section introductions, structural subtext, and deactivated metadata lines.
- **Graphite Subtle** (`#64748b`): Technical section step numbering, field nomenclature labels, and breadcrumb trails.

### Tertiary
- **Protocol Amber** (`#d97706`): Reserved strictly for draft indicators, in-progress schema warnings, and cryptographic attention states.

### Named Rules
**The Pure Ink Rule.** The primary canvas relies on `#1a1a1a` and `#f5f5f0` for over 90% of visual weight. Colors other than monochrome are reserved strictly for semantic encryption status or draft alerts.
**The Ghost Border Fallback.** When surfaces stack without background color contrast, separation is achieved exclusively via a 1px solid `#1a1a1a` rule, never with colored divider lines.

## Typography

**Display Font:** Crimson Pro (with Georgia, Cambria, serif)  
**Body Font:** Inter (with system-ui, -apple-system, sans-serif)  
**Label/Mono Font:** JetBrains Mono (with Liberation Mono, ui-monospace, Menlo, monospace)

**Character:** An authoritative dialogue between classic literary editorial elegance (`Crimson Pro`) and ultra-precise cryptographic terminal data (`JetBrains Mono`), grounded in clean neutral body ergonomics (`Inter`).

### Hierarchy
- **Display** (300/400 italic, clamp(2.5rem, 6vw, 4.5rem), line-height: 1.0, tracking: -0.04em): Hero page headings and dramatic console titles.
- **Headline** (400 italic/normal, 2.25rem (36px), line-height: 1.1, tracking: -0.02em): Section headers, drawer titles, and major modal headings.
- **Title** (600 semi-bold, 1.25rem (20px), line-height: 1.3): Card titles, form field headers, and tab navigation labels.
- **Body** (400 regular, 0.9375rem (15px), line-height: 1.5, max-width: 68ch): Long-form explanations, AI conversational synthesis, and respondent instructions.
- **Label** (600 uppercase, 0.625rem (10px), line-height: 1.2, tracking: 0.15em–0.25em): System status indicators, protocol tags, security policy badges, and step markers.

### Named Rules
**The Monospace Metadata Doctrine.** All timestamps, record counts, version identifiers, encryption keys, and protocol badges must be rendered in uppercase JetBrains Mono with extended letter tracking (`tracking-[2px]`).

## Layout

The spatial model employs an authentic Swiss column grid with strict bounding rules and modular panels:
- **Spatial Rhythm:** Built on an 8px baseline grid (8px, 16px, 24px, 32px, 48px, 64px, 96px).
- **Navigation Shell:** Fixed 256px (`w-64`) left sidebar with 1px right ink border, anchoring the main scrollable document canvas.
- **Header Console:** Persistent top banner with 1px bottom ink rule, featuring a system status ticker and immediate primary action.
- **Data Grids:** Strict 4-column metrics displays connected by shared 1px interior ink borders rather than separated cards.
- **Responsive Behavior:** Multi-column metric grids stack seamlessly into 2 columns on tablet and 1 column on mobile (<640px) while maintaining full-bleed border continuity.

## Elevation & Depth

CipherForm rejects diffuse drop shadows, feathered blurs, and floating elevation planes. Depth is established through tonal layering, crisp hairline borders, and hard mechanical offset drop shadows.

### Shadow Vocabulary
- **Micro Hard Drop** (`box-shadow: 1px 1px 0px 0px #000000`): Applied to active tab buttons, secondary utility triggers, and filter bars.
- **Architectural Offset** (`box-shadow: 4px 4px 0px 0px #1a1a1a`): Applied to key hero showcase frames, technical diagram blueprints, and prominent callout containers.
- **Corner Crosshairs**: Four 14px L-shaped 1px ink corner marks offset by `-5px` around high-security showcase elements.

### Named Rules
**The Zero-Blur Doctrine.** No Gaussian blur or diffuse box-shadow may ever be applied to any container or interactive element. Shadows are either 0px offset or crisp 1-4px solid ink projections.

## Shapes

- **Corner Strategy:** Strictly rectangular (0px border-radius `rounded-none`). No pill buttons, no soft card corners.
- **Hairlines:** Continuous 1px solid `#1a1a1a` borders bounding containers, dividers, table cells, and button frames.
- **Form Accents:** 2px solid left accent bars (`border-l-2 border-[#1a1a1a]`) on lead section paragraphs and editorial quotes.

## Components

### Buttons
- **Shape:** Sharp rectangular corners (0px radius).
- **Primary:** Solid Obsidian Ink background (`#1a1a1a`), crisp paper text (`#f5f5f0`), 16px 32px padding, uppercase 11px font with 1.5px tracking. On hover: `#333333`.
- **Secondary / Ghost:** Transparent background with 1px solid ink border (`border border-[#1a1a1a]`), uppercase 11px font. On hover: subtle 5% black tint (`bg-[#1a1a1a]/5`).
- **Icon Actions:** 36x36px square bounding box with 1px solid ink border and centered 14px monochrome icon.

### Cards / Containers
- **Corner Style:** 0px sharp radius.
- **Background:** White (`#ffffff`) or Paper Tint (`#f9f9f5`).
- **Border:** 1px solid `#1a1a1a`.
- **Internal Padding:** 24px to 32px on desktop, 16px on mobile.

### Inputs / Fields
- **Style:** 1px solid `#1a1a1a` bounding box, transparent or white background, 12px 16px padding, Inter 15px text.
- **Focus:** Sharp 1px solid ink focus-visible with zero diffuse halo.
- **Nomenclature Label:** 10px uppercase JetBrains Mono label with 1px tracking positioned above field input.

### Navigation
- **Sidebar Items:** Full-width 12px uppercase links with 14px icons. Active item receives 1px solid ink frame with inverted solid black background and cream text.

### Badges & Security Pills
- **Privacy Mode Chips:** 1px border with 10px uppercase mono font (`🔒 PRIVATE`, `🛡️ REDACTED`, `🌐 DERIVED`, `📊 ANALYZABLE`), tinted with 5% alpha backgrounds.

## Do's and Don'ts

### Do:
- **Do** use `Crimson Pro` in italic or light weight for major editorial headlines and hero section titles.
- **Do** maintain sharp 0px corners across all buttons, cards, modals, inputs, and tabs.
- **Do** use 1px solid `#1a1a1a` borders and hard 1px/4px solid offset shadows for structural contrast.
- **Do** format technical statuses, counts, and metadata in uppercase `JetBrains Mono` with expanded tracking.
- **Do** keep background surfaces strictly within `#f5f5f0` (canvas) and `#ffffff` (data cards).

### Don't:
- **Don't** apply rounded corners (`rounded-lg`, `rounded-full`, `rounded-md`) to buttons, inputs, or cards.
- **Don't** use soft diffuse blurred shadows (`shadow-md`, `shadow-lg`, `shadow-xl`).
- **Don't** introduce generic SaaS vibrant blues, purples, or multi-color gradients into core navigation or chrome.
- **Don't** use lowercase or standard sans-serif for protocol statuses, version numbers, or privacy badges.
