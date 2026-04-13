# AI Study Coach — Theme & Color Reference

> Light mode theme. Use this as the source of truth for all UI styling decisions.

---

## Color Palette

| Role | Tailwind Class | Usage |
|------|---------------|-------|
| **Page background** | `bg-gray-50` | Body / full-page background |
| **Surface** | `bg-white` | Cards, modals, panels, nav |
| **Surface alt** | `bg-gray-100` | Table headers, hover states, subtle backgrounds |
| **Primary text** | `text-gray-900` | Headings, body text |
| **Secondary text** | `text-gray-600` | Subtitles, labels, descriptions |
| **Tertiary text** | `text-gray-400` | Timestamps, placeholders, empty states |
| **Border** | `border-gray-200` | Card borders, dividers, input borders |
| **Border hover** | `border-gray-300` | Hover states on bordered elements |
| **Input background** | `bg-gray-50` | Text inputs, textareas, selects |
| **Input focus border** | `focus:border-indigo-500` | Focused form elements |
| **Accent / Primary** | `bg-indigo-600` | Primary buttons, active states |
| **Accent hover** | `hover:bg-indigo-500` | Primary button hover |
| **Accent text** | `text-indigo-600` | Links, active nav indicator |
| **User message** | `bg-indigo-600 text-white` | Chat bubbles from the user |
| **Assistant message** | `bg-gray-100 text-gray-900` | Chat bubbles from the coach |
| **Modal overlay** | `bg-black/40` | Backdrop behind modals |
| **Insights: topics** | `text-emerald-600` | Topics Covered section header |
| **Insights: gaps** | `text-amber-600` | Knowledge Gaps section header |
| **Insights: next steps** | `text-blue-600` | Next Steps section header |
| **Badge background** | `bg-gray-100` | Action type badges in audit log |

## Typography

- Font: Geist Sans (variable `--font-geist-sans`), fallback to system sans-serif
- Monospace: Geist Mono (variable `--font-geist-mono`), used for metadata display

## General Rules

- No `dark` class on `<html>` — everything is light mode
- Prefer `bg-white` for elevated surfaces over the `bg-gray-50` page background
- Use `shadow-sm` on cards for subtle depth instead of heavy borders
- Keep `indigo-600` as the sole accent color for consistency
- Disabled states: `opacity-50` on buttons/inputs
