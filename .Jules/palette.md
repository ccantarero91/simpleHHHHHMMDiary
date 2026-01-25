## 2025-01-23 - [Interactive Span Pattern]
**Learning:** This application used non-semantic `<span>` elements for critical interactive components (help icons, modal close button), which lacked keyboard accessibility and screen reader support. Additionally, a global `button` CSS selector applied broad styles (like `width: 100%` and `margin-top`) that interfered with small, localized buttons.
**Action:** When adding or fixing interactive elements in this app, always use `<button type="button">` and explicitly override the global `button` styles (resetting width, margin, and background) to maintain visual consistency while ensuring accessibility. Always include `aria-label` and `:focus-visible` styles.

## 2026-01-25 - [Async Feedback Pattern]
**Learning:** Asynchronous operations like saving to cloud/local storage lacked visual feedback, leading to uncertainty and potential duplicate submissions.
**Action:** Always implement a loading state for primary action buttons (like `#saveBtn`) by disabling the button and providing a visual indicator (e.g., "⌛ Guardando...") during the operation, wrapped in a `try...finally` block to ensure the UI is restored even on failure.
