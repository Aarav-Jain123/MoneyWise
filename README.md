# MoneyWise

MoneyWise is a playful, browser-based personal finance tracker for managing
pocket money. It brings transactions, budgets, savings goals, and spending
insights together in a responsive dashboard. Your financial data stays in your
browser; the app has no server or account system.

## Screenshots

Screenshots below use fictional demo data.

### Dashboard

![MoneyWise dashboard showing balances, budget, charts, savings goals, and insights](./screenshots/dashboard.png)

### Recent transactions

![MoneyWise recent transactions list with search and transaction actions](./screenshots/recent-transactions.png)

## Features

- **Money overview:** See available balance, total income, and total spending.
- **Spending insights:** View income and spending over the last seven days, plus
  spending totals by category.
- **Monthly budget:** Set or clear a monthly spending limit and track progress
  against this month's expenses.
- **Savings goals:** Add, edit, and remove dated goals, with daily saving
  guidance and progress bars based on your current unspent balance.
- **Savings milestones:** Unlock persistent badges as your overall balance
  reaches ₹100, ₹500, ₹1,000, ₹2,500, ₹5,000, and ₹10,000.
- **No-spend streak:** Track consecutive days without a recorded expense.
- **Money coach:** Get up to three rule-based suggestions using your spending,
  budget, goals, and streak. Suggestions are generated in the browser and are
  not sent to an AI service.
- **Transaction history:** Add, edit, delete, and search transactions. The
  newest five appear first with their short notes; choose **Show 5 more
  transactions** to reveal five older entries at a time.
- **Light and dark themes:** Choose a theme or follow your device's color
  preference. Your choice is remembered in the browser.
- **Last-visit indicator:** See how long ago you last opened the app.

## Run locally

No dependency installation or build step is required. Serve the project
directory over HTTP so the browser can load its JavaScript modules:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

You could also use liver server in VS code, github pages etc.

## Tools and libraries

### App technologies

- **HTML5** for page structure and accessible form controls.
- **CSS3** for responsive layouts, themes, progress bars, and the category
  donut chart (`conic-gradient`).
- **Vanilla JavaScript (ES modules)** for app behavior and dashboard rendering.
- **Google Fonts:** DM Sans and Nunito, loaded from Google Fonts in
  [styles.css](./styles.css), with system font fallbacks.

There are no third-party JavaScript libraries or frameworks, package
dependencies, or build tools.

Google Fonts is the only external asset source; if it is unavailable, the
stylesheet uses system font fallbacks. Financial records remain in browser
storage and are not sent to Google Fonts.

### Browser APIs and built-ins

- **`localStorage`** for transactions, goals, budgets, theme preferences,
  milestones, and the last-visit timestamp.
- **DOM APIs**, **`CustomEvent`**, and **`MutationObserver`** for forms, UI
  updates, and communication between app modules.
- **`Intl.NumberFormat`** and **`Date`** for INR formatting and date-based
  summaries.
- **`matchMedia`** for detecting the system color-scheme preference.
- **Inline SVG** and CSS gradients for charts; no charting package is used.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Dashboard and form markup; loads the app scripts and stylesheet. |
| `styles.css` | Responsive visual design, themes, and chart styling. |
| `dashboard.js` | Balances, budgets, charts, goals, streaks, milestones, and coach tips. |
| `transactionFormHandler.js` | Add and edit transactions. |
| `transactionList.js` | Search, sort, display, and delete transactions. |
| `goalFormHandler.js` | Create, edit, validate, and remove savings goals. |
| `theme.js` | Apply and persist the light/dark theme. |
| `inactivityTracker.js` | Track and display the previous visit time. |
