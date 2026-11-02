# Restoreimgpro Codebase Architecture Audit & Transformation Targets

**Audit Date**: 2026-10-31  
**Auditor**: Explorer 3 (Restoreimgpro Codebase Auditor)  
**Target Codebase**: `E:\tutorial\restoreimgpro`  
**Reference Design System**: OpenLabs oa-design (`oa_design_temp.md`) & Hairline UI (`E:\tutorial\founderdada\CLAUDE.md`, `E:\tutorial\founderdada\src\components\site\plates.tsx`)  

---

## 1. Executive Summary & Architecture Overview

`restoreimgpro` is a full-stack Next.js application (branded as **BringBack AI**) providing AI-powered family photo restoration, face animation, family portrait compositing, add/remove person capabilities, and a private archival memory book.

The codebase is built on **Next.js 16.0.7 (App Router)**, **React 19**, **Tailwind CSS v4.1.9** (via `@tailwindcss/postcss`), and **shadcn/ui** primitives built on `@radix-ui/react-*`.

### Key Architectural Findings:
1. **Design System Collision**: The codebase currently exhibits a hybrid "cream/black/orange" aesthetic (`#F2F2F0` background, `#111111` black, `#FF4D00` orange accent, `#E6E6E6` surface containers) mixed with uncustomized shadcn components, heavy circular border radii (`rounded-[1.5rem]`, `rounded-[1.8rem]`, `rounded-[2rem]`), and loud multi-colored badges (red, green, amber, purple, pink).
2. **Global Font-Weight Ceiling Violation**: In `app/globals.css` (lines 173-184), all headings (`h1`–`h6`, `.font-serif`, `.heading`) are explicitly forced to `font-weight: 700 !important;` and `font-family: var(--font-manrope) !important;`. Across components, over 170 files explicitly specify `font-bold`, `font-semibold`, `font-[800]`, `font-[850]`, or `font-[900]`. This directly violates oa-design Rule 6: **"Weight stops at 500. No bold anywhere. Hierarchy comes from size, color and spacing."**
3. **Absence of Continuous-Curvature Squircles**: While sections often attempt a grouped layout using `bg-brand-surface p-2 rounded-[1.8rem]`, these use standard CSS circular border-radii that pinch at the corners rather than continuous-curvature squircles (`shape()` clip-paths or `corner-shape: squircle`).
4. **Absence of Action Pills**: Buttons across the site use either default shadcn `rounded-md` rectangles or oversized landing pills with scale-up hover animations (`hover:scale-105 active:scale-95`) and orange drop glows, rather than the physically pressed oa-design action pills (`PRIMARY` with `ArrowChip`, `SECONDARY`, `ON_PLATE`).
5. **Prime Candidates for Isolated Previews**: The codebase has exceptionally clean component boundaries that make it ideal for isolated before-and-after visual previews, specifically:
   - **The OA Premium Card Layout** (transforming the Dashboard Tool Card / Recent Restorations Widget).
   - **The Section Plate Layout** (transforming the 3-step or benefits section into a continuous-curvature plate).
   - **The Dashboard Panel** (transforming the tool grid and credit header into an oa-design app page).
   - **The Comparison Workspace** (transforming the sparkles comparison slider into a quiet squircle canvas).
   - **The Pricing Card** (transforming the heavy black/orange pricing tiers into refined squircle plates).

---

## 2. Dependencies & Configuration Analysis

### 2.1 Package Dependencies (`package.json`)
- **Framework & Core**:
  - `next`: `16.0.7`
  - `react`: `^19.0.0`
  - `react-dom`: `^19.0.0`
  - `typescript`: `^5.0.0`
- **Styling & CSS**:
  - `tailwindcss`: `^4.1.9`
  - `@tailwindcss/postcss`: `^4.1.9`
  - `postcss`: `^8.5.0`
  - `tailwindcss-animate`: `^1.0.7`
  - `tw-animate-css`: `1.3.3`
  - `class-variance-authority`: `^0.7.1`
  - `clsx`: `^2.1.1`
  - `tailwind-merge`: `^2.5.5`
- **UI Primitives & Libraries**:
  - `@radix-ui/react-*` (complete suite: accordion, alert-dialog, aspect-ratio, avatar, checkbox, collapsible, context-menu, dialog, dropdown-menu, hover-card, label, menubar, navigation-menu, popover, progress, radio-group, scroll-area, select, separator, slider, slot, switch, tabs, toast, toggle, toggle-group, tooltip)
  - `framer-motion`: `^12.23.12`
  - `lucide-react`: `^0.454.0`
  - `@tabler/icons-react`: `^3.34.1`
  - `sonner`: `^1.7.4`
  - `cmdk`: `1.0.4`
  - `vaul`: `^1.1.2`
  - `react-resizable-panels`: `^2.1.7`
  - `recharts`: `2.15.4`
- **Backend & Storage**:
  - `@supabase/ssr`: `0.10.3`, `@supabase/supabase-js`: `2.105.3`
  - `@aws-sdk/client-s3`: `^3.948.0` (Cloudflare R2 storage)
  - `@fal-ai/client`: `^1.6.2`

### 2.2 Global Styling & Token Analysis (`app/globals.css`)
- **Tailwind Version**: Tailwind v4 (`@import "tailwindcss";` and `@theme inline`).
- **Font Stack Conflicts**:
  - In `app/layout.tsx`: loads 5 Google Fonts: `Manrope` (weights 400, 700), `Inter`, `Patrick_Hand`, `Great_Vibes`, `Caveat`.
  - In `app/globals.css`:
    ```css
    --font-sans: var(--font-inter), sans-serif;
    --font-hand: var(--font-patrick-hand), cursive;
    body {
      font-family: var(--font-manrope), sans-serif !important;
      background-color: #F2F2F0;
      color: #111111;
    }
    h1, h2, h3, h4, h5, h6, .font-serif, .heading {
      font-family: var(--font-manrope), sans-serif !important;
      font-weight: 700 !important;
    }
    ```
  - **Conflict**: oa-design requires self-hosted **Inter Tight** (weights 300 to 500) with weight ceiling `<= 500`, plus **Geist Mono** for code/data. The forced `700 !important` and multi-font imports directly clash with the oa-design typography standard.
- **Inconsistent Color Tokens in CSS**:
  - `--color-brand-bg`: `#F2F2F0`
  - `--color-brand-surface`: `#E6E6E6`
  - `--color-brand-orange`: `#FF4D00`
  - `--color-brand-black`: `#111111`
  - `--color-brand-dark`: `#1A1A1A`
  - `--color-brand-gray`: `#EBEBE9`
  - Hardcoded `#f7f5f1` (used as canvas backdrop in workspace)
  - Hardcoded `#F5F5F7` (used in pricing cards)
- **Radix/Shadcn OKLCH Tokens**: Lines 30–99 define standard shadcn OKLCH tokens (`--background`, `--foreground`, `--card`, `--primary: oklch(0.205 0 0)`), but components regularly bypass these in favor of hardcoded hex colors and `brand-*` utilities.

---

## 3. Full Routing & Pages Map

The application uses Next.js App Router (`app/` directory). Out of 61 discovered `page.tsx` routes, the key operational routes are:

| Route Path | Type | Key Component / Page Function | Purpose |
|---|---|---|---|
| `/` | Public Landing | `app/page.tsx` (`Navbar`, `Hero`, `HowItWorks`, `Showcase`, `Benefits`, etc.) | Main marketing & conversion engine |
| `/dashboard` | Protected App | `app/dashboard/page.tsx` (`MainDashboardClient`) | Tool directory bento grid & quick start |
| `/dashboard/restore` | Protected App | `app/dashboard/restore/page.tsx` (`DashboardClient`, `ImageUpload`, `ImageComparison`) | Core restoration workspace |
| `/dashboard/animate` | Protected App | `app/dashboard/animate/page.tsx` (`AnimateDashboardClient`) | Face animation tool |
| `/dashboard/family-portrait` | Protected App | `app/dashboard/family-portrait/page.tsx` (`FamilyPortraitDashboardClient`) | Group portrait compositing tool |
| `/dashboard/add-person` | Protected App | `app/dashboard/add-person/page.tsx` (`AddPersonDashboardClient`) | Add person to photo |
| `/dashboard/remove-person` | Protected App | `app/dashboard/remove-person/page.tsx` (`RemovePersonDashboardClient`) | Object/person eraser |
| `/dashboard/nostalgic-hug` | Protected App | `app/dashboard/nostalgic-hug/page.tsx` (`NostalgicHugClient`) | AI reunion hug video generation |
| `/dashboard/memory-book` | Protected App | `app/dashboard/memory-book/page.tsx` | Archival Family Heritage Keepsake |
| `/dashboard/my-media` | Protected App | `app/dashboard/my-media/page.tsx` (`MyMediaClient`) | User restoration & animation media gallery |
| `/dashboard/account/delete` | Protected App | `app/dashboard/account/delete/page.tsx` | GDPR account & media deletion |
| `/pricing` | Public Marketing | `app/pricing/page.tsx` (`Pricing`, `FeatureDirectory`, `Comparison`) | Dedicated pricing & plan comparison |
| `/login` | Public Auth | `app/login/page.tsx` (`LoginFormClient`) | Magic link & Google OAuth sign in |
| `/auth/session-check` | Auth Helper | `app/auth/session-check/page.tsx` | Client-side cookie/token verification |
| `/admin/*` | Internal Admin | `app/admin/page.tsx` | Administrative audit, user, payments & checkout monitoring |

---

## 4. Deep Dive: The 5 Core Views

### 4.1 View A: Landing Page (`app/page.tsx`)
The landing page is composed of 10 primary sections framed between a fixed header and footer:
1. **Fixed Navbar (`components/landing/Navbar.tsx`)**:
   - Logo: BringBack icon + text `font-extrabold text-2xl`.
   - Center navigation: Floating pill container `bg-brand-gray/50 backdrop-blur-sm px-2 py-2 rounded-full border border-black/6`.
   - Right CTA: Black pill with orange sparkle icon chip (`bg-brand-orange`).
   - *Current Gap*: Lacks the oa-design scroll-driven **Header Morph** (transparent bar morphing into a floating glass pill `max-w-2xl` with glass shadow `inset 0 1px 0 white/.35`, `backdrop-blur-xl`, `border #8f8f8f/30`).
2. **Hero Section (`components/landing/Hero.tsx`)**:
   - Announcement Pill: `bg-[#111111] text-white rounded-full` with pulsing red dot.
   - Headline: Massive `font-[850]` headline (`Restore Damaged Photos, Combine Relatives & Animate Faces`).
   - Dual CTAs: Primary orange pill button (`bg-[#FF4D00]` with rotating arrow chip) + secondary white button with orange play icon.
   - Social Proof Stack: Rotated squircle avatars (`-rotate-6`, `rotate-6`, `rotate-12`) with `3.1K+` badge and 5 orange stars.
   - Hero Film Canvas (`HeroFilm.tsx`): Interactive comparison preview.
3. **How It Works (`components/landing/HowItWorks.tsx`)**:
   - Section Header: `// How BringBack AI Works //` badge with orange slashes.
   - Container: `bg-brand-surface p-2 rounded-[1.8rem]` (`#E6E6E6`).
   - 3 Step Cards: White cards (`rounded-[1.5rem] p-8 min-h-[420px]`) with giant `01`, `02`, `03` in `font-[800] text-gray-100`, title in `font-bold text-2xl`, and visual micro-apps that translate on hover (`group-hover:translate-y-[-5px]`).
4. **Nostalgic Hug Section (`components/landing/NostalgicHug.tsx`)**:
   - Embedded video container with play controls and emotional copy.
5. **Showcase Section (`components/landing/Showcase.tsx`)**:
   - 12-column grid in gray container `rounded-[1.8rem]`.
   - Left 4 cols: Vertical menu of damage types (Scratches & Dust, Tears & Rips, Color Restoration, Face Enhancement). Active item gets `bg-brand-black text-white` with orange icon.
   - Right 8 cols: Interactive comparison slider viewport (`rounded-[1.3rem]`).
6. **Photo Animation Section (`components/landing/PhotoAnimation.tsx`)**:
   - Symmetrical layout to Showcase: Left 8 cols video player, right 4 cols animation styles (Gentle Talking, Smile + Wave, Smile + Look Around, Warm Gaze).
7. **Why Us Section (`components/landing/WhyUs.tsx`)**:
   - Left 5 cols: Father & Son emotional visual in `rounded-[1.5rem]`.
   - Right 7 cols: 2x2 grid of metric cards (`rounded-[1.5rem] p-8`) with `font-[800]` large numbers, orange dot indicators.
8. **Benefits Section (`components/landing/Benefits.tsx`)**:
   - 4-column grid of 8 feature cards (`rounded-[1.5rem] p-5`), each featuring a micro visual simulation (water damage restoration, frame cycles, face mesh, color revival, multi-person, privacy).
9. **Pricing Section (`components/landing/Pricing.tsx`)**:
   - Detailed in View D below.
10. **FAQ Section (`components/landing/FAQ.tsx`)**:
    - Sticky 5-col header on left; 7-col accordion column on right in gray container `rounded-[1.8rem]`.
    - Accordion items: White cards `rounded-[1.5rem]` with orange plus/minus pill buttons.
11. **Final CTA (`components/landing/CTA.tsx`) & Footer (`components/landing/Footer.tsx`)**:
    - Dark plate with large primary CTA and multi-column navigational links.

---

### 4.2 View B: Image Restoration Workspace (`app/dashboard/restore/page.tsx`)
The restoration workspace is powered by `components/dashboard-client.tsx`, orchestrating multiple sub-components across distinct state transitions (`upload`, `loading`, `comparison`, `batch`, `error`):

1. **Upload Stage (`components/image-upload.tsx`)**:
   - Dropzone Container: `border-2 border-dashed rounded-xl bg-white p-8 text-center sm:p-12`.
   - Hover state: `border-gray-400 bg-gray-50`.
   - Preserve Colors Toggle: Custom pill-like button with checkmark icon (`h-12 px-1 text-xs font-bold rounded-lg`).
   - Batch Selection Grid: Supports 1 to 5 photos (`MAX_BATCH_SIZE = 5`). Grid of square thumbnails (`aspect-square rounded-lg bg-gray-100`) with delete badges.
   - Action Buttons: "Start Restoration" (`bg-black text-white h-11 rounded-lg`) or "Buy Credits" (`bg-[#FF4D00] text-white`).
2. **Loading / In-Progress Stage (`components/dashboard-client.tsx` lines 766–818)**:
   - Outer Container: `bg-white/80 backdrop-blur-sm border border-gray-200/80 rounded-2xl p-4 sm:p-5 shadow-xs`.
   - Image Canvas: `h-[260px] sm:h-[400px] lg:h-[480px] rounded-xl border border-gray-200/50 bg-[#f7f5f1] shadow-inner`.
   - Status Badges: Top-left pill (`bg-white/95 text-gray-900 font-bold`) with `Loader2` spinner; top-right pill (`bg-black/85 text-white font-bold`) reading "Safe to leave" or "Submitting".
   - Helper Box: `rounded-xl bg-gray-50 border border-gray-100 p-3`.
3. **Comparison Stage (`components/image-comparison.tsx`)**:
   - Canvas: Interactive split-slider using `clipPath: inset(0 ${100 - sliderPosition}% 0 0)`.
   - Divider Line: Heavy decorative gradient (`bg-gradient-to-b from-transparent via-indigo-500 to-transparent`) paired with Framer Motion and an animated `SparklesCore` canvas with multi-color particle clouds (`indigo-400`, `cyan-400`).
   - Labels: `bg-black/80 text-white rounded text-xs font-medium` for "Original" and "Restored".
   - Action Toolbar: Centered row with:
     * Download button: `bg-black text-white rounded-full h-10 px-5 font-semibold`.
     * Generate Video button: `bg-blue-600 text-white rounded-full h-10 px-5 font-semibold`.
     * Start Over button: `border border-gray-200 bg-white text-gray-700 rounded-full h-10 px-5 font-bold`.
     * Add to Family Heritage link: `rounded-full border border-black/10 bg-white px-5 py-2.5 font-semibold`.
4. **Batch Comparison Workspace (`components/batch-comparison-workspace.tsx`)**:
   - Desktop Layout: Grid with `[minmax(0,1fr)_19rem]` (main comparison canvas on left, photo queue list on right).
   - Queue Item Card: `flex w-full items-center gap-3 rounded-xl p-2 border border-gray-200/80 bg-white/50`, thumbnail in `h-14 w-14 rounded-lg bg-[#f7f5f1]`, status icon and label. Active item gets `border-brand-black ring-1 ring-brand-black bg-white`.
   - Mobile Queue: Horizontal scrollable queue of small thumbnails underneath the comparison canvas.

---

### 4.3 View C: Dashboard (`app/dashboard/page.tsx` & `components/main-dashboard-client.tsx`)
The user dashboard operates within the `SidebarProvider` layout (`components/dashboard/payment-controller.tsx`):

1. **Dashboard Header & Navigation**:
   - Header Bar (`h-16 shrink-0`): Left side has `SidebarTrigger`, vertical separator, and `DynamicBreadcrumb`.
   - Right Side (`HeaderUser`):
     * Credit Counter: `px-2 py-1 bg-muted/50 rounded-md` with `Coins` icon in `text-amber-600` and tabular balance.
     * Buy Credits Button: `h-7 px-2 text-xs bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100`.
     * User Avatar Dropdown: Ghost button with circular avatar; dropdown menu with "Buy Credits", "Dashboard", "Delete account", and "Log out" (`text-red-600`).
   - Sidebar (`AppSidebar`):
     * Header: BringBack AI logo + title.
     * NavMain: 9 navigation items (`Dashboard`, `Restore`, `Animate`, `Memory Book`, `Family Portrait`, `Add Person`, `Remove Person`, `Nostalgic Hug`, `My Media`).
     * Footer: `CreditsCard` with "Plan Usage", credit balance, and black "Get Credits" button.
2. **Main Dashboard Page (`components/main-dashboard-client.tsx`)**:
   - Title Row: Two-column header with `h1 font-extrabold text-3xl sm:text-6xl text-[#111111]` ("Bring Your Memories Back to Life.") and description on right.
   - Bento Grid Container: Wrapped in `bg-[#E6E6E6] p-4 rounded-[2rem]`.
   - Tool Cards (8 interactive cards):
     1. **Restore Photo (Large Hero Card, Span 2)**:
        - Layout: Flex row (`bg-white rounded-[1.5rem] p-5 hover:scale-[1.01]`).
        - Left Content: Icon in `bg-[#E6E6E6]`, title `text-2xl sm:text-4xl font-bold`, description, orange link ("Start Restoration" + `ChevronRight`).
        - Right Visual: 4:3 aspect ratio (`w-[50%] rounded-[1.2rem] bg-gray-900`) with preview image, "1 CREDIT" pill with pulsing orange dot, and gold "PRO" badge.
     2. **Animate Photo (Standard Card, Span 1)**:
        - Top 4:3 visual with autoplaying looped video (`blink-tilt-animation.mp4`), "10 CREDITS" pill with pulsing purple dot.
        - Bottom: Title `text-lg font-bold`, description, circle arrow button (`hover:bg-[#FF4D00]`).
     3. **Family Portrait (Standard Card, Span 1)**:
        - 4:3 visual with family image, "2 CREDITS" green badge, title, circle arrow button.
     4. **Add Person (Standard Card, Span 1)**:
        - 4:3 visual with add-person graphic, `UserPlus` icon in `bg-white/90`, "2 CREDITS" orange badge.
     5. **Remove Person (Standard Card, Span 1)**:
        - 4:3 visual with red eraser target overlay (`border-4 border-[#FF4D00] bg-[#FF4D00]/25`), `Eraser` icon.
     6. **Family Heritage Book (Standard Card, Span 1)**:
        - 4:3 visual with digital frame, gold "FAMILY PLAN" badge.
     7. **Nostalgic Hug (Standard Card, Span 1)**:
        - 4:3 visual with embedded YouTube video, "20 CREDITS" pink badge.
     8. **Digital Frame (Standard Card, Span 1)**:
        - 4:3 visual with digital frame, "FREE" blue badge.
3. **Media History Gallery (`components/my-media-client.tsx`)**:
   - Header with "My Media" and "Delete All Media" destructive button (`bg-red-600 text-white rounded-md`).
   - Sections for "Videos" and "Photos" displayed in masonry column layouts (`columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-6`).
   - Media Card: `break-inside-avoid border rounded-lg bg-white shadow-sm flex flex-col` with preview and bottom toolbar (date, Keepsake link, black Download button).

---

### 4.4 View D: Pricing Table & Checkout (`components/landing/Pricing.tsx` & `components/payment-plan.tsx`)

1. **Landing Pricing Section (`components/landing/Pricing.tsx`)**:
   - Header: `// Pricing //` badge with orange slashes, `font-[850]` headline ("Pay once. No subscription."), credit cost breakdown sentence.
   - Grid: 3 equal-width columns for Starter, Pro (Value Pack), and Family Plan.
   - **PricingCard Architecture**:
     - Outer Card: `h-full rounded-[1.5rem] p-3 flex flex-col group hover:-translate-y-1 transition-transform duration-300`.
     - Nested Header Card: `rounded-[1.5rem] p-6 mb-4 flex flex-col relative overflow-hidden bg-[#F5F5F7]` (Light) or `bg-white/10` (Dark Pro tier).
     - Badge & Icon: Square rounded-2xl icon + top-right uppercase badge.
     - Price & Title: `text-4xl font-[900] tracking-tighter`, title `text-2xl font-[850]`, discount badge.
     - Credits Line: Diminished uppercase tracking `font-extrabold text-[11px] text-orange-500`.
     - Optional Countdown Timer: `Timer` icon with tabular numbers countdown.
     - Feature List: Vertical stack with circular icon badges (`w-8 h-8 rounded-full bg-brand-orange/10 text-brand-orange`), bold text.
     - Button: Large rounded-full button (`pl-6 pr-2 py-2 rounded-full hover:scale-[1.02]`) with right circle arrow icon that turns orange on hover.
2. **In-Modal Payment Controller (`components/payment-plan.tsx`)**:
   - Modal Dialog: `bg-white rounded-2xl border border-gray-200 p-4 sm:p-8 max-w-2xl`.
   - Plan Selectors: Vertical list of selectable radio cards (`border rounded-xl px-3 py-2`). Selected plan gets `border-black bg-gray-50 ring-1 ring-black`.
   - Plan details show green dollar amount, credit counts, green checkmark perks, and red strikethrough limitations ("Not enough credits for animation").
   - Action Button: Full-width button with checkout redirect to Dodo Payments.

---

### 4.5 View E: Authentication Flows (`app/login/login-form-client.tsx`)

1. **Login Page Architecture**:
   - Wrapped inside standard `Navbar` and `Footer` on `bg-brand-bg`.
   - Centered Container: `max-w-md space-y-8`.
   - Heading: `text-4xl font-semibold tracking-tight text-black` ("Welcome to BringBack").
   - Card Container: `bg-white border-6 border-gray-200 rounded-xl p-8` (unusually thick `border-6` styling).
2. **Form Elements**:
   - Input: Email input with `bg-white border-gray-300 text-black rounded-lg h-12`.
   - CAPTCHA: Cloudflare Turnstile verification widget.
   - Primary Submit: Magic link button (`bg-black hover:bg-gray-800 text-white py-3 font-medium rounded-lg h-12`).
   - "Last used" Badge: Floating badge (`absolute -top-2 right-3 bg-white text-black text-xs px-2 rounded-full border border-purple-600`).
   - Divider: Horizontal line with centered text (`<div className="w-full border-t border-gray-300" /><span className="bg-white px-2 text-gray-500">Or</span>`).
   - Social Auth: Google sign-in button (`border-gray-300 hover:bg-gray-50 text-black rounded-lg h-12`).
   - Alerts: Red error box (`bg-red-50 border-red-200 text-red-700`) and green success box (`bg-green-50 border-green-200 text-green-700`).

---

## 5. Component-Level "Before" Baseline

To enable precise component transformations, the following table details the current baseline DOM structures, CSS classes, paddings, borders, and typography of all primary components:

| Component Type | Current File & Line | Current DOM / Container Structure | Styling, Padding & Radii | Typography & Font Weights | Gaps vs. oa-design |
|---|---|---|---|---|---|
| **Dashboard Tool Bento Card (Large)** | `components/main-dashboard-client.tsx:45` | `<Link><div className="flex flex-col..."><div className="flex-1">...</div><div className="w-[50%] aspect-[4/3] relative">...</div></div></Link>` | `bg-white rounded-[1.5rem] p-5`, hover lift `hover:scale-[1.01]`, image container `rounded-[1.2rem] border border-gray-100 shadow-inner` | Title: `font-bold text-2xl sm:text-4xl text-[#111111]`, subtitle: `font-medium`, CTA: `font-bold text-sm text-[#FF4D00]` | Missing squircle shape, circular radii, hover scale, orange accent, weights > 500, noisy badge stack |
| **Dashboard Tool Bento Card (Standard)** | `components/main-dashboard-client.tsx:86` | `<Link><div className="w-full aspect-[4/3]">...</div><div className="flex flex-col gap-2">...</div></Link>` | `bg-white rounded-[1.5rem] p-5`, aspect ratio `rounded-[1.2rem]`, hover scale `hover:scale-[1.01]`, circle arrow button `rounded-full border border-gray-200` | Title: `font-bold text-lg text-[#111111]`, description: `font-medium text-xs text-gray-500` | Weight 700, orange hover icon, circular border-radius, arbitrary hover scaling |
| **Plan Usage / Credits Card** | `components/dashboard/app-sidebar.tsx:62` | `<Card><CardContent><div className="text-sm font-medium">Plan Usage</div>...<Button>Get Credits</Button></CardContent></Card>` | Generic shadcn card `py-2`, content `px-3 gap-1`, button `bg-black text-white w-full h-8 rounded-md` | Title: `font-medium text-sm`, counter: `text-amber-600 font-normal`, button: `text-xs` | Lacks mini card squircle format, lacks header strip with icon + title + link, amber color rather than single ink, generic button |
| **Media History Card** | `components/my-media-client.tsx:442` | `<div className="break-inside-avoid border rounded-lg bg-white shadow-sm flex flex-col"><img/video /><div className="p-3 flex justify-between bg-gray-50 border-t">...</div></div>` | `rounded-lg border bg-white shadow-sm`, bottom footer `bg-gray-50 border-t p-3`, button `rounded-md bg-black text-white px-3 py-1.5` | Date: `text-sm text-gray-500`, button text: `text-sm font-medium` | Sharp/default `rounded-lg`, arbitrary masonry baseline breaking, noisy border-t divider, lacks oa-design row format |
| **Feature / Benefit Card** | `components/landing/Benefits.tsx:427` | `<div className="bg-white rounded-[1.5rem] p-5 flex flex-col gap-6 relative group h-full"><div className="h-56 rounded-[1.5rem]">{item.visual}</div><div className="flex flex-col gap-3">...</div></div>` | `bg-white rounded-[1.5rem] p-5`, visual box `h-56 rounded-[1.5rem] border border-gray-100 shadow-inner`, icon circle `w-10 h-10 rounded-full bg-brand-surface` | Title: `font-bold text-lg text-brand-black`, description: `font-medium text-sm`, link: `font-bold text-xs text-brand-orange` | Circular radius `rounded-[1.5rem]`, font weights 700, orange links and hover states, lacks continuous squircle |
| **Pricing Card** | `components/landing/Pricing.tsx:61` | `<div className="h-full rounded-[1.5rem] p-3 flex flex-col..."><div className="rounded-[1.5rem] p-6 mb-4 bg-[#F5F5F7]">...</div><div className="px-4 space-y-3 mb-6 flex-grow">...</div><div className="px-2 pb-2 mt-auto"><button>...</button></div></div>` | Outer: `rounded-[1.5rem] p-3`, inner header: `rounded-[1.5rem] p-6 bg-[#F5F5F7]`, button: `rounded-full pl-6 pr-2 py-2 bg-brand-black hover:scale-[1.02]` | Title: `font-[850] text-2xl`, Price: `font-[900] text-4xl`, credits: `font-extrabold text-[11px]`, features: `font-bold text-sm` | Extreme font weights (850, 900), dark tier breaks consistency, scale-up hover, lack of single blue accent & tabular numbers |
| **Metric / Stat Card** | `components/landing/WhyUs.tsx:99` | `<div className="bg-white rounded-[1.5rem] p-8 flex flex-col justify-between min-h-[240px] group"><div className="flex justify-between"><span>{val}</span><div>{dots}</div></div><p>{label}</p></div>` | `bg-white rounded-[1.5rem] p-8 min-h-[240px]`, dots: `w-2.5 h-2.5 rounded-full bg-brand-orange` | Stat: `font-[800] text-4xl sm:text-5xl text-brand-black`, Label: `font-bold text-lg text-brand-black/80` | Weight 800 and 700, orange dot indicators, lack of two-tone heading, circular border radius |
| **Section Layout Plate** | `components/landing/HowItWorks.tsx:173` | `<div className="bg-brand-surface p-2 rounded-[1.8rem]"><div className="grid grid-cols-1 lg:grid-cols-3 gap-3">...</div></div>` | Container: `bg-brand-surface` (`#E6E6E6`), `p-2 rounded-[1.8rem]`, gap-3 | Eyebrow: `font-bold text-xs uppercase`, Headline: `font-[850] text-4xl sm:text-6xl text-brand-black` | Uses `#E6E6E6` instead of oa-design quiet grey `#f6f6f6`, lacks continuous-curvature clip path, heavy font weights |

---

## 6. Exact Gap Analysis vs. oa-design Specifications

### 6.1 Rule 1 & Rule 2: Single Ink System & Plate Hierarchy
- **Current State**:
  - Neutrals are drawn from multiple unrelated palettes: hardcoded `#F2F2F0` (body), `#E6E6E6` (containers), `#F5F5F7` (pricing headers), `#f7f5f1` (canvas backgrounds), `#111111` (dark text/cards), `#1A1A1A` (borders), and standard Tailwind `gray-50` through `gray-900`.
  - Sections frequently mix borders, drop shadows, and horizontal rules (`border-b`, `border-t`, `border-gray-200`).
- **oa-design Standard**:
  - One single ink (`--ink: #292929` in light, `#ededed` in dark).
  - All dividers and hairlines are pure transparency mixes of that ink: `color-mix(in srgb, var(--ink) 12%, transparent)` for borders, `14%` for inputs, `5%` for hover wash.
  - Sections are **Plates**: self-contained panels (`bg-surface-2 plate-corners`, no border), white cards resting on grey plates (`bg-surface shadow-[var(--plate-shadow)]`). The page background between plates is the ONLY divider. No `<hr>` or `border-b`.

### 6.2 Rule 3 & 4: Squircles for Surfaces, Pills for Actions
- **Current State**:
  - Surfaces use arbitrary circular `border-radius`: `rounded-[1.5rem]` (24px), `rounded-[1.8rem]` (28.8px), `rounded-[2rem]` (32px).
  - Buttons use arbitrary shapes: `rounded-md` (shadcn), `rounded-lg` (login form), or oversized pill shapes with `hover:scale-105 active:scale-95` animations.
- **oa-design Standard**:
  - Cards get continuous-curvature corners via CSS `shape()` clip-path parameterized by `--card-clip-radius` and `--card-clip-handle` (with fallback to `corner-shape: squircle`).
  - Everything clickable that is not a card is a **pill** (`rounded-full`), physically pressed: `active:translate-y-px active:scale-[0.98]`.
  - Primary button is blue with an inset bevel and round white `ArrowChip`. Secondary button is flat `--secondary` with no border.

### 6.3 Rule 6: Font-Weight Ceiling <= 500
- **Current State**:
  - `app/globals.css` lines 174-184 enforces `h1`–`h6`, `.heading`, `.font-serif` to `font-weight: 700 !important;`.
  - Components across the entire app utilize `font-bold` (700), `font-semibold` (600), `font-[800]`, `font-[850]`, and `font-[900]`.
- **oa-design Standard**:
  - **The weight ceiling is the identity**: nothing renders heavier than **500** (`font-medium`).
  - Typographic hierarchy is achieved entirely through size, tone contrast (`text-foreground` vs `text-muted-foreground` or `text-ink` vs `text-ink-6`), and generous letter tracking (`tracking-tight`, `tracking-[-0.035em]`).
  - Headings are two-toned: statement in ink, aside in grey.

### 6.4 Rule 7: Single Accent (Blue), Spent in One Place
- **Current State**:
  - The codebase is dominated by orange (`#FF4D00` / `brand-orange`), found in 94+ files and hardcoded in 32+ files.
  - Secondary status accents are used aggressively as filled backgrounds: purple, pink, green, gold/amber, cyan, and indigo sparkles.
- **oa-design Standard**:
  - A single blue (`#305dde` Light / `#296FF0` Dark) for primary actions and the primary chart line.
  - Semantic indicators (success, warning, error) are text tints or 8px indicator dots, NEVER panel fills or loud backgrounds.

### 6.5 Motion & Springs
- **Current State**:
  - Relies on custom CSS `@keyframes` (`scroll-up`, `scan`, `shimmer`, `cursor-drop`, `scan-vertical`, `pulse-mesh`, `family-portrait-marquee-right`) and uncalibrated transitions.
  - Hover effects lift or scale elements (`hover:-translate-y-1`, `hover:scale-105`, `hover:scale-[1.01]`).
- **oa-design Standard**:
  - One spring family with 7 named springs: `PANEL (550/38)`, `LAYOUT (550/40)`, `POP (400/26)`, `POP_EXIT (380/28)`, `BANNER (400/30)`, `FLICK (900/50)`, `CHART (300/25-30)`.
  - Cards **never lift or scale** on hover; hover is color-only (plus at most a 2px arrow slide).
  - AnimatePresence for all unmounting chrome, with exit animations always faster than entrances.

---

## 7. Concrete Target Opportunities for Isolated Visual Previews

In direct response to the user's priority clarification ("how a modified section will look like, how u would approvch, how the dashboard will look, how a card will loook like , because I see oa-design has a premium crad layout"), here are the 5 targeted isolated visual preview components:

### Target 1: The OA Premium Card Layout (`PreviewPremiumCard`)
- **Source Baseline**: The Restore Photo bento card (`components/main-dashboard-client.tsx:45`) or Recent Media card (`components/my-media-client.tsx:442`).
- **Proposed OA Transformation**:
  ```
  outer squircle: bg-card, border border-border, p-1, resting shadow (0 1px 2px rgba(0,0,0,0.06))
  ├── header strip (pb-2 pl-3.5 pr-2 pt-1.5 flex items-center justify-between):
  │     left: 16px muted Sparkles icon + text-sm font-medium text-foreground/80 "Recent Restorations"
  │     center: optional chip "5 items" (rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium)
  │     right: "See all ›" (text-xs text-muted-foreground hover:text-foreground transition-transform group-hover:translate-x-0.5)
  └── inner squircle: bg #f6f6f6, border border-border/80, rounded-[22px] sm:rounded-[44px],
        FIXED height (h-44 = five 32px rows), overflow hidden, relative
        ├── full-bleed hover rows (32px h, px-3 flex items-center justify-between hover:bg-black/[0.04]):
        │     left: 8px emerald status dot + text-xs text-foreground/85 font-medium "family-reunion-1954.png"
        │     right: tabular-nums text-xs text-muted-foreground "1 Credit · 4K"
        └── bobbing chevron overflow indicator:
              24px rounded-full bg-card/90 shadow-xs border border-border/50 bottom-2 right-2
              bobbing y:[0, 2.5, 0] (1.4s easeInOut loop), fading out at scroll end
  ```
- **Why this answers the user**: Demonstrates the exact continuous-curvature corner, recessed grey inner container, fixed height, full-bleed hover rows, and bobbing chevron.

### Target 2: Modified Section Layout (`PreviewSectionPlate`)
- **Source Baseline**: The How It Works section (`components/landing/HowItWorks.tsx`) or Benefits section (`components/landing/Benefits.tsx`).
- **Proposed OA Transformation**:
  - Replace the heavy `#E6E6E6` container with a continuous **Plate**:
    ```
    Plate container: COLUMN max-w-[1200px] px-4 sm:px-6
      Section Plate: PLATE (plate-corners bg-surface-2 p-6 sm:p-8)
        Two-tone Heading:
          "Restore family photos. Keep the original character."
          (statement in text-ink, aside in text-ink-6, font-medium, weight <= 500, tracking-[-0.035em])
        Cards Grid (grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8):
          3 White squircle cards resting on the grey plate (RAISED)
          Clean 16px icons, tabular step indicators ("01", "02", "03"), weight 500.
        Action Pill Toolbar (mt-8 flex justify-end):
          PRIMARY blue pill with ArrowChip ("Start restoration ›") + SECONDARY pill ("View samples")
    ```
- **Why this answers the user**: Contrasts the existing loud orange / bold 850 section with a calm, high-end two-tone plate.

### Target 3: The Redesigned Dashboard Panel (`PreviewDashboardPanel`)
- **Source Baseline**: `components/main-dashboard-client.tsx` and `components/dashboard/app-sidebar.tsx`.
- **Proposed OA Transformation**:
  - Fixed header `h-14` with breadcrumb + user status pill.
  - App page anatomy:
    ```
    <main class="px-4 pb-36 pt-8 sm:px-6 bg-white max-w-6xl mx-auto">
      Title Row:
        h1 text-xl font-medium tracking-tight text-ink ("Workspace")
        Right Action: PRIMARY_SM blue pill with ArrowChip ("New restoration")
      Standing Notice Strip:
        rounded-2xl border border-border bg-card px-4 py-3 flex items-center justify-between
        <span class="font-medium text-foreground">24 credits available.</span>
        "Restore costs 1 credit; animate costs 10 credits."
        Action: SECONDARY_SM pill ("Add credits")
      Plates / Grid of OA Squircle Tool Cards:
        grid grid-cols-1 sm:grid-cols-3 gap-3
        Each tool in an outer squircle (p-1) + recessed grey visual frame (4:3) + tabular credit cost
    ```
- **Why this answers the user**: Shows the exact calm, functional, high-end app dashboard aesthetic under oa-design.

### Target 4: Restoration Workspace Comparison Preview (`PreviewComparisonWorkspace`)
- **Source Baseline**: `components/image-comparison.tsx` and `components/batch-comparison-workspace.tsx`.
- **Proposed OA Transformation**:
  - Replace the multi-colored sparkles, gradient overlays, and heavy buttons with:
    - Continuous squircle canvas (`clip-path: shape(...)`, resting shadow).
    - Hairline divider with subtle central grab pill.
    - Clean top labels (`text-xs font-medium text-muted-foreground bg-card/80 backdrop-blur px-2.5 py-1 rounded-full`).
    - Lower Action Bar with single blue `PRIMARY` pill ("Download image" + `ArrowChip`) and `SECONDARY` flat pill ("Restore another").

### Target 5: Redesigned Pricing Table (`PreviewPricingTable`)
- **Source Baseline**: `components/landing/Pricing.tsx`.
- **Proposed OA Transformation**:
  - 3 squircle cards resting on a quiet grey stage.
  - Uniform typography: font weight strictly `<= 500`.
  - Prices in `tabular-nums` (`$4.99`, `$9.99`, `$21.99`).
  - Recommended tier (Value Pack) highlighted by a crisp 1.5px accent border (`border-primary`) rather than an inverted black card or scale-up transform.
  - Primary blue pressed pill with `ArrowChip` on the recommended plan; flat grey `SECONDARY` pills on Starter and Family.

---

## 8. Summary of Migration Touch Points

The audit reveals that the codebase is robust and modular. The migration to the oa-design system can be carried out cleanly without breaking functionality by:
1. **Introducing Core Design Tokens & Primitives** in a standalone module (e.g. `lib/oa-design-tokens.ts` and `components/ui/squircle-card.tsx`, `components/ui/action-pill.tsx`, `components/ui/plates.tsx`).
2. **Eliminating the `font-weight: 700 !important` rule** from `app/globals.css` and replacing Google Fonts with self-hosted Inter Tight (weights 300 to 500) and Geist Mono.
3. **Migrating Color Tokens** to the Single Ink system (`--ink: #292929` / `--primary: #305dde`), eliminating hardcoded `#FF4D00` and fragmented background grays.
4. **Deploying Isolated Preview Components** to visually validate the new squircle cards, plates, dashboard panels, and comparison slider before executing sitewide replacement.
