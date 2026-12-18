# MoneyWise

## Money insights

- Switch between light and dark themes; the app follows your system preference
  until you choose a theme, then remembers your choice in this browser.
- Recent transactions show five entries at a time, with an option to reveal
  five more.
- Set one monthly spending budget and track actual spending against it.
- Track a no-spend streak from recorded expense dates.
- Earn persistent overall-savings badges at ₹100, ₹500, ₹1,000, ₹2,500,
  ₹5,000, and ₹10,000, independent of individual goals.
- Get practical money-coach tips based on your budget, transactions, and goals.

The coach is rule-based and runs in your browser; it does not send financial
data to an AI provider. Budgets, transactions, and earned savings milestones are
stored in browser `localStorage`. Overall savings use the current unspent
balance (income minus spending), and badges remain earned if that balance later
drops. Future-dated transactions stay in the transaction list but do not count
toward current totals or goal progress until their date.
