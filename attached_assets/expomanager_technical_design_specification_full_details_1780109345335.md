# Technical Design Specification: ExpoManager System (v2.0)

This document provides a highly detailed technical specification of the ExpoManager UI/UX design. It is intended to serve as a comprehensive reference for AI models and developers to replicate the design with 100% fidelity.

---

## 1. Core Visual Identity & Design Tokens

### 1.1 Color System (Hex & Usage)

#### Primary Brand Colors (Gradients & Accents)
- **Primary Gradient:** `linear-gradient(to right, #6366f1, #8b5cf6)` (Indigo to Purple)
  - Used for: Primary Buttons, Active Sidebar Items, Header Accents.
- **Primary Solid:** `#6366f1` (Used for focus states and secondary icons).

#### Neutral Palette (Surfaces & Typography)
- **Background (App Shell):** `#f8f9fd` (Light bluish-gray)
- **Surface (Cards/Containers):** `#ffffff` (Pure White)
- **Surface Dim:** `#f1f5f9` (Subtle backgrounds for inputs/secondary areas)
- **Text Primary:** `#1a1d29` (Deep Charcoal) - Used for Titles (H1, H2) and body bold.
- **Text Secondary:** `#64748b` (Slate Gray) - Used for descriptions and labels.
- **Text Muted:** `#94a3b8` (Light Slate) - Used for placeholders and small details.
- **Border Color:** `#e2e8f0` (Consistent 1px solid stroke).

#### Functional/Status Colors (Semantic)
- **Success (Active/Available):** 
  - Text: `#059669` | Bg: `#d1fae5`
- **Warning (Review/Reminder):** 
  - Text: `#d97706` | Bg: `#fef3c7`
- **Danger (Error/Cancelled/Critical):** 
  - Text: `#dc2626` | Bg: `#fee2e2`
- **Info (Soon/Processing):** 
  - Text: `#2563eb` | Bg: `#dbeafe`

### 1.2 Typography (Work Sans)
- **Font Family:** `Work Sans`, sans-serif (RTL Optimized).
- **Scale:**
  - **H1 (Page Title):** 32px | Bold (700) | Line-height: 1.2
  - **H2 (Section Header):** 24px | Bold (700) | Line-height: 1.2
  - **H3 (Card Title):** 20px | Semibold (600)
  - **Body (Standard):** 14px | Regular (400) | Line-height: 1.5
  - **Small (Details):** 12px | Regular (400)
  - **Label (Forms):** 14px | Medium (500)

### 1.3 Shapes & Shadows
- **Border Radius:**
  - Standard Buttons/Inputs: `12px`
  - Cards/Modals: `16px`
  - Sidebar Items: `12px`
- **Shadows:**
  - **Soft Elevation:** `0 4px 6px -1px rgba(0, 0, 0, 0.1)` (Used for Cards)
  - **Colored Glow:** `0 10px 20px -5px rgba(99, 102, 241, 0.3)` (Used for Primary Buttons)

---

## 2. Shared Global Components

### 2.1 Side Navigation (RTL)
- **Width:** 256px
- **Position:** Fixed Right (for Arabic UI).
- **Style:** Pure white background, left border `#e2e8f0`.
- **Top Section:** Brand Logo (Gradient Text) + App Subtitle.
- **Menu Items:** 
  - Height: 48px | Margin: 4px x 16px.
  - Active State: Gradient background, white text, indigo glow shadow.
  - Inactive State: `#64748b` text, transparent background.
- **Bottom Section:** CTA Button ("New Exhibition") + Support/Logout links.

### 2.2 Top Navigation
- **Height:** 64px
- **Position:** Fixed Top, Z-index 40.
- **Style:** Glassmorphism (`bg-white/80` with `backdrop-blur-md`).
- **Layout:** 
  - Left: User Profile Avatar + Notifications/Settings Icons.
  - Center: Global Search Bar (Width: 400px, Bg: `#f1f5f9`, Icon: Search).
  - Right: Product Name/Logo reference.

---

## 3. Detailed Screen Architecture

### 3.1 Dashboard (SCREEN_23)
- **Header:** Greeting text ("Welcome back...") + Time/Date.
- **Stat Grid:** 4 cards (Column span 3 each). Each has:
  - Icon (Top left, 48px square, rounded, themed color).
  - Label (Muted text).
  - Big Number (Bold 24px).
  - Trend Indicator (Success/Danger text).
- **Charts Section:**
  - **Left (2/3):** Bar Chart (Monthly Stats). Rounded bars (`8px` top radius), primary gradient.
  - **Right (1/3):** Donut Chart (Distribution). 3 Segments: Tech (Indigo), Medical (Purple), Education (Blue).
- **Table (Full Width):** "Upcoming Exhibitions". 5 columns: Actions, Status, Booths%, Location, Name.

### 3.2 Exhibition Management (SCREEN_10)
- **Top Action Bar:** Title + "New Exhibition" Primary Button.
- **Search:** Full-width input with filter icon.
- **Card Grid (3 Columns):**
  - Header: 128px height, solid themed color (Industrial: Orange, Medical: Teal, Tech: Blue).
  - Title: Overlapping white box or centered white text.
  - Content: Date, Location (with icons), and 3 small stat tiles (Visitors, Exhibitors, Booths).

### 3.3 Booth Visual Designer (SCREEN_26)
- **Layout:** Split View.
- **Left Panel (320px):** "Booth Properties". Inputs for ID, Dimensions (Length/Width), Category (Dropdown), Status Toggle, and Price.
- **Center Canvas:** Light gray grid background (`#f8fafc`).
- **Interactive Elements:** Rectangular "Booths" on grid. 
  - Purple (Reserved): `#e0e7ff` border, `#4f46e5` text.
  - Green (Available): `#d1fae5` border, `#059669` text.
- **Toolbar (Floating):** Zoom controls, Auto-arrange, Text tool, Selection tool.

### 3.4 Exhibitor Analytics (SCREEN_13)
- **Top Metrics:** 4 Glass-styled stat cards with progress lines underneath.
- **Main Chart:** Area Chart (Visitor Traffic) with subtle indigo fill.
- **Side Panel:** "Actionable Insights" - list of cards with icons (Alert, Increase, Shift).
- **Bottom Table:** "Booth Engagement Heatmap" - includes mini progress bars for interaction intensity.

### 3.5 Admin Login (SCREEN_6)
- **Split Screen (50/50):**
  - **Right Side:** Solid Primary Gradient (`#6366f1` to `#8b5cf6`). Big White Logo + Welcome Message.
  - **Left Side:** White background. Centered Login Form. 
    - Inputs: Borderless style with `#f1f5f9` background.
    - Button: Full-width Primary Gradient.
    - Links: "Forgot Password" (Blue text).

---

## 4. Interaction Guidelines

- **Hover:** All buttons scale down to `0.98`. Cards gain an additional `shadow-lg`.
- **Loading:** Use a 32px spinner (Primary Indigo) centered on the surface.
- **Empty States:** 64px gray icon + `#64748b` text + CTA.
- **Transitions:** `duration-300 ease-in-out` for all color/shadow/transform changes.

---
**Version:** 2.1 (Full Specification)
**Target:** AI Reconstruction & Implementation Reference