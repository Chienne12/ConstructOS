# ConstructOS Sidebar Design Specification

This document records the visual identity, color scheme, typography, and layout dimensions of the redesigned ConstructOS Sidebar. The updates were implemented to optimize readability for users aged 20 to 60 (middle-aged demographic) while introducing a premium, high-end industrial look.

---

## 🎨 Color Palette & Contrast System

The sidebar uses a dark forest/emerald theme with golden yellow accents. This combination ensures high visibility under varying lighting conditions while matching the construction-domain aesthetic.

### 1. Background Gradient
A vertical linear gradient that transitions from a dark emerald to a near-black green, providing depth:
* **Start Color:** `#064e3b` (Emerald 900) - Represents safety and growth.
* **Mid Color:** `#022c22` (Emerald 950) - Adds depth.
* **End Color:** `#011c16` (Deep Forest) - Grounds the sidebar layout.

### 2. Accent Colors
* **Primary Accent (Amber Gold):** `#fbbf24` (Amber 400). Used for:
  * Brand logo background.
  * Active item navigation icons.
  * Notification & item count badges.
* **Secondary Accent (Active Overlay):** `white/10` (`rgba(255, 255, 255, 0.1)`). Used as a semi-transparent layer for selected menu items, creating a modern, sleek glassmorphic effect.

### 3. Typography & Text Contrast
All text uses off-white and light-emerald shades to maintain accessibility and eliminate eye strain:
* **Active Text:** `#ffffff` (Pure White).
* **Inactive Menu Text:** `rgba(209, 250, 229, 0.75)` (Emerald 100 with 75% opacity).
* **Group Headers:** `rgba(110, 231, 183, 0.4)` (Emerald 300 with 40% opacity).
* **User Role Subtitle:** `rgba(110, 231, 183, 0.6)` (Emerald 300 with 60% opacity).

---

## 📏 Layout & Dimensions

To support larger font sizes without text clipping, the layout boundaries were widened:

| Element | Expanded State | Collapsed State | Change Notes |
| :--- | :--- | :--- | :--- |
| **Sidebar Width** | `280px` | `64px` | Increased width to prevent Vietnamese text clipping (e.g., "Thanh toán & Nghiệm thu"). |
| **Brand Header Height** | `56px` (`h-14`) | `56px` (`h-14`) | Balanced height matching the topbar header. |
| **Brand Logo Container**| `32px x 32px` (`w-8 h-8`) | *Hidden* | Rounded corners (`rounded-lg`) and soft shadow (`shadow-md`). |
| **Brand Icon** | `20px x 20px` (`w-5 h-5`) | *Hidden* | Centered within the brand logo. |
| **Toggle Button** | `32px x 32px` (`w-8 h-8`) | `40px x 40px` (`w-10 h-10`)| Centered when collapsed, making it extremely easy to click. |
| **User Avatar** | `36px x 36px` | `36px x 36px` | Larger initials avatar for visual presence. |

---

## ✍️ Typography & Icon Sizes

| Element | Font Size | Icon Size | Tailwind Classes |
| :--- | :--- | :--- | :--- |
| **Brand Name** | `16px` | `20px` (`w-5 h-5`) | `text-base font-bold text-white` |
| **Search Button** | `14px` | `18px` (`w-[18px] h-[18px]`) | `text-sm text-emerald-200/60` |
| **Nav Group Labels** | `12px` | *N/A* | `text-xs font-semibold uppercase tracking-wider` |
| **Nav Item Link** | `14px` | `18px` (`w-[18px] h-[18px]`) | `text-sm font-medium` |
| **Nav Item Badge** | `12px` | *N/A* | `text-xs font-bold px-2 py-0.5 rounded-full` |
| **Footer Items** | `14px` | `18px` (`w-[18px] h-[18px]`) | `text-sm` |
| **User Profile Name**| `14px` | *N/A* | `text-sm font-semibold text-white` |
| **User Profile Role**| `12px` | *N/A* | `text-xs` |
| **Breadcrumbs** | `14px` | *N/A* | `text-sm` |

---

## ✨ Interactive States & Micro-interactions

> [!TIP]
> Micro-interactions make the sidebar feel alive and responsive, encouraging user engagement.

* **Hover Feedbacks:** Inactive navigation links, search, settings, and profile buttons transition smoothly using `hover:bg-white/5` with a duration of `150ms`.
* **Selected Feedbacks:** Active menu items use a combination of `bg-white/10`, a subtle white border ring `ring-1 ring-white/10`, and a gold icon `text-amber-400`.
* **Collapsing Transition:** Animated using `transition-[width] duration-200 ease-out` on the `<aside>` element to provide a fluid, premium feel when toggling states.
