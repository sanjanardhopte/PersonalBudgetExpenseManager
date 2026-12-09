# 💸 Personal Budget & Expense Manager

A browser-based app for tracking expenses against a monthly income. Create an account, set your income, log expenses by category, and watch your balance, budget usage and spending breakdown update instantly. Built with plain HTML, CSS and JavaScript, with no frameworks and no backend.

> Originally a second-year college group project, later reworked and extended into this version.

## Screenshots

### Create account
<img src="PersonalExpense/screenshots/register.png" alt="Create account screen" width="600">

### Dashboard
![Dashboard in light mode](PersonalExpense/screenshots/dashboard.png)

### Dark mode
![Dashboard in dark mode](PersonalExpense/screenshots/dashboard-dark.png)

### History and category summary
![Expense history and category summary](PersonalExpense/screenshots/history-categories.png)

### CSV export
![Exported CSV opened in Excel](PersonalExpense/screenshots/csv-export.png)

## Features

- **Register and login** with salted, SHA-256 hashed passwords and input validation
- **Per-user data**: each user has their own expenses and income, kept after logout
- **Editable monthly income** (default ₹5,00,000)
- **Summary cards** for income, expenses and balance
- **Budget alerts** at 85% and again when the budget is exceeded
- **Add, edit and delete expenses** with decimal amounts and five categories
- **Expense history** with date and time, newest first
- **Category summary** with each category's share of total spending
- **Indian number format** throughout (₹5,00,000)
- **Export to CSV**
- **Reset** and **dark mode** (the choice is remembered)
- **Responsive layout** for tablets and phones

## Tech Stack

HTML5 · CSS3 (variables, grid, flexbox, media queries) · Vanilla JavaScript (`localStorage`, `sessionStorage`, Web Crypto API)

## Project Structure

```
├── README.md
└── PersonalExpense/
    ├── index.html
    ├── style.css
    ├── script.js
    └── screenshots/
```

## Limitations

- Authentication is client-side only. Accounts and hashed passwords live in the browser's `localStorage`, so this is demo-grade, not production security.
- Data stays in one browser and does not sync across devices.
- There is no password recovery.

## Future Improvements

- Backend with a database and server-side authentication
- Custom categories
- Charts and monthly history

## Author

Sanjana Dhopte · [GitHub](https://github.com/sanjanardhopte)
