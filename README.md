# Interactive Personal Expense Tracker

A clean, responsive, zero-dependency frontend web application for tracking daily personal expenses in **₹ (INR)** directly in the browser. Built with **Semantic HTML5**, **Plain CSS3**, and **Vanilla JavaScript** with persistent `localStorage`.

## Features

- **Top KPI Summary Bar:** Live calculation of **Total Spent (₹)**, **Total Transactions**, and **Top Spending Category** using JavaScript `.reduce()`.
- **Add Expense Form:** Validates title and positive amount (`min="1"`), defaults the date picker to today, and prevents page reloads via `event.preventDefault()`.
- **Live Search & Category Filter:** Filter transactions instantaneously by title keyword and category (`All`, `Food`, `Travel`, `Shopping`, `Bills`, `Education`, `Other`), with a clean empty state when no matches are found.
- **Category-Wise Spending Breakdown:** Pure CSS progress bars dynamically sized in JavaScript to visualize each category's share of total spending.
- **Browser Persistence (`localStorage`):** Automatically saves and loads expenses under the `"personal_expenses"` key using `JSON.stringify()` and `JSON.parse()`.
- **Pre-Seeded Demo Data & Clear All:** Loads 5 realistic daily expenses on first visit and includes a **Clear All** button with a `confirm()` safeguard.
- **Responsive Design:** Flexbox-based two-column desktop layout that stacks cleanly into a single column below `768px`.

## Tech Stack

- **HTML5:** Semantic structure (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`) and accessible form attributes (`<label for>`, `required`, `min`).
- **CSS3:** Box Model (`box-sizing: border-box`), Flexbox (`display: flex`, `justify-content`, `align-items`, `flex-wrap`), relative units (`%`, `rem`), and `@media (max-width: 768px)` responsiveness.
- **JavaScript (ES6+):** `const`/`let`, arrow functions, DOM manipulation (`getElementById`, `querySelector`, `createElement`), `addEventListener()`, array methods (`.filter()`, `.reduce()`, `.forEach()`), and `localStorage`.

## Project Structure

```text
personal-expense-tracker/
├── index.html      # Semantic HTML5 layout & form
├── style.css       # Plain CSS3 (Box Model, Flexbox, Media Queries)
├── script.js       # Vanilla JS (DOM, addEventListener, array methods, localStorage)
└── README.md       # Project overview, tech stack, and features
```

## How to Run

No build tools, package managers, or backend servers required:

1. Download or clone this repository.
2. Open `personal-expense-tracker/index.html` directly in any modern web browser.
