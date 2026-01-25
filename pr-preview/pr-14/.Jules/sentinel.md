# Sentinel's Journal

## 2025-05-19 - XSS in History Table Rendering
**Vulnerability:** DOM-based XSS in `updateHistoryTable` function.
**Learning:** The application was using template strings with `innerHTML` to render the history table, injecting data directly from `localStorage` or Supabase without sanitization. This allowed any script tag or event handler in the data to execute.
**Prevention:** Always use `textContent` and `createElement` when rendering user-controllable data in vanilla JavaScript. Avoid `innerHTML` for dynamic content unless the content is explicitly sanitized by a trusted library.
