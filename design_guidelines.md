# Design Guidelines: Korean Grade Record Management System

## Design Approach

**System Selected:** Material Design (adapted for Korean education context)
**Rationale:** Data-dense educational application requiring clarity, hierarchy, and excellent readability for Korean text and numerical data. Material Design provides proven patterns for tables, cards, and data visualization while maintaining professional credibility.

## Typography

**Primary Font:** Noto Sans KR (Google Fonts)
- Excellent Korean character support with professional appearance
- Use weights: 400 (Regular), 500 (Medium), 700 (Bold)

**Hierarchy:**
- Page Title (h2): 28px, weight 700
- Section Headers (h3): 20px, weight 600
- Table Headers: 14px, weight 600, uppercase tracking
- Body Text: 15px, weight 400
- Numbers/Stats: 16px, weight 500 (tabular figures for alignment)
- Small Labels: 13px, weight 400

## Layout System

**Spacing Units:** Tailwind spacing with consistent rhythm: 2, 4, 8, 12, 16, 24, 32
- Tight spacing: 2-4 units (within components)
- Medium spacing: 8-12 units (between related elements)
- Section spacing: 16-24 units (between major sections)

**Container:**
- Main content: max-width 1200px, centered with px-4 mobile padding
- Tables: 95% width for visual breathing room
- Detail panels: full-width within container

## Component Library

### Tables (Primary Interface)

**Main History Table:**
- Clean white background with subtle borders (1px #e0e0e0)
- Header background: #fafafa with bottom border emphasis (2px #1976d2)
- Row hover state: background #f5f5f5 with smooth 0.2s transition
- Sortable headers: Include arrow indicators, pointer cursor
- Cell padding: 12px vertical, 16px horizontal
- Text alignment: Center for all columns

**Detail Grade Table:**
- Slightly elevated with subtle shadow (0 2px 4px rgba(0,0,0,0.08))
- Zebra striping: alternate rows with #fafafa background
- Grade column: Bold text with badge-style background in brand color
- Number columns: Monospace formatting for alignment

### Cards & Panels

**Detail Container:**
- White background, rounded corners (8px)
- Shadow: 0 4px 12px rgba(0,0,0,0.1)
- Padding: 24px
- Margin bottom: 32px for visual separation

**Split Layout (Detail View):**
- Flex layout with 3:1 ratio (view panel : lookup panel)
- Gap: 24px between panels
- Divider: 1px solid #e0e0e0 between sections

### Buttons & Controls

**Toggle Buttons (Chart/Table):**
- Position: absolute top-right of view panel
- Size: 32px × 32px square
- Background: Primary blue (#1976d2) with white text
- Icon-only: "→" and "←" arrows
- Hover: darken to #1565c0
- Border radius: 6px

**Action Button (Lookup):**
- Full width within panel
- Height: 44px for easy tapping
- Background: Success green (#43a047)
- Hover: darken to #388e3c
- Text: 15px, weight 600, white color
- Border radius: 8px

### Form Inputs

**Score Input Field:**
- Full width, height 44px
- Border: 2px solid #e0e0e0
- Focus state: border #1976d2, outline ring
- Padding: 12px
- Font size: 15px
- Border radius: 8px
- Placeholder text: 14px, color #9e9e9e

### Data Visualization

**Chart Container:**
- Background: white
- Padding: 16px
- Fixed dimensions: 960×540px for consistency
- Chart.js styling: Clean bars with primary blue (#1976d2)
- Axis labels: 13px, #616161 color
- Grid lines: subtle #f5f5f5

**Result Display (Rank Lookup):**
- Extra large text: 32px, weight 700
- Color: #212121 (dark for emphasis)
- Center alignment
- Padding: 24px vertical for prominence

### Status & Feedback

**Sort Indicators:**
- Triangle symbols: ▲ ▼
- Position: after column header text
- Color: #1976d2 when active
- Smooth transition on state change

**Loading/Empty States:**
- Center-aligned text with icon
- Color: #757575
- Use supporting illustrations if needed

## Color Palette

**Primary:** #1976d2 (Material Blue 700)
**Success:** #43a047 (Material Green 600)
**Background:** #fafafa (Light neutral)
**Surface:** #ffffff (Pure white)
**Borders:** #e0e0e0 (Light gray)
**Text Primary:** #212121 (Near black)
**Text Secondary:** #757575 (Medium gray)

## Responsive Behavior

**Mobile (<768px):**
- Stack detail split to vertical layout
- Tables: Horizontal scroll with sticky first column
- Remove lookup panel border-left
- Reduce padding to 16px
- Font sizes: Scale down by 1-2px

**Desktop (≥768px):**
- Full two-column detail layout
- Tables display full width
- Generous spacing and padding

## Korean Language Optimization

- Line height: 1.6 for Korean readability (vs. 1.5 for English)
- Letter spacing: Normal (Korean doesn't benefit from tracking)
- Word breaks: keep-all to prevent awkward mid-word breaks
- Number formatting: Use Korean separators (comma thousands)

## Accessibility

- Table headers with proper scope attributes
- ARIA labels for sortable columns
- Focus indicators: 2px outline in primary color
- Minimum touch target: 44×44px for mobile
- Color contrast ratio: 4.5:1 minimum for text