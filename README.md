# 💸 Personal Budget & Expense Manager

A browser-based app for tracking expenses against a monthly income. Users create an account, set their own income, log expenses by category, and see their balance, budget usage and spending breakdown update instantly. Built with plain HTML, CSS and JavaScript, with no frameworks and no backend.

> Originally started as a second-year college group project, then reworked and extended into this version with real account registration, editable income, edit/delete, CSV export and a responsive layout.

## Screenshots

### Create account
<img src="screenshots/register.png" alt="Create account screen" width="600">

### Dashboard
Income is set by the user, and the cards, progress bar and history update on every change.

![Dashboard in light mode](screenshots/dashboard.png)

### Dark mode
The toggle in the top-right corner switches the theme, and the choice is remembered.

![Dashboard in dark mode](screenshots/dashboard-dark.png)

### Expense history and category summary
Each expense can be edited or deleted. Spending is grouped by category with its share of the total.

![Expense history and category summary](screenshots/history-categories.png)

### CSV export
Expenses can be exported and opened in Excel or Google Sheets.

![Exported CSV opened in Excel](screenshots/csv-export.png)

## Features

| Feature | What it does |
|---|---|
| Register and login | Create an account with a username and password; log in with the same credentials. Wrong passwords and unknown usernames are rejected with a clear message. |
| Hashed passwords | Passwords are salted and hashed with SHA-256 (Web Crypto API) before being stored. Plain passwords are never saved. |
| Input validation | Usernames must be 3-20 characters (letters, numbers, `.` `_` `-`), passwords at least 4 characters, and the confirm-password field must match. |
| Per-user data | Each user has their own expenses and income, kept after logout and login. |
| Editable income | Each user sets their own monthly income (default ₹5,00,000). |
| Summary cards | Monthly Income, Total Expenses and Balance, recalculated on every change. A negative balance turns red. |
| Spending overview | A progress bar and text showing the percentage of income spent. |
| Budget alerts | A warning at 85% or more, and a stronger alert showing the overspent amount at 100% or more. |
| Add expense | Title, amount (decimals allowed) and category: Food, Travel, Shopping, Bills, Other. |
| Edit and delete | Edit any expense in the form or delete it after a confirmation prompt. |
| Expense history | Newest first, with category, date and time. |
| Category summary | Total per category with percentage share, sorted from highest to lowest. |
| Indian number format | All amounts use Indian grouping (₹5,00,000 and ₹1,61,000). |
| Export CSV | Downloads the current user's expenses as a `.csv` file. |
| Reset | Clears the current user's expenses after a confirmation prompt. |
| Dark mode | A toggle with a saved preference. |
| Responsive layout | Media queries adapt the layout for tablets and phones. |
| Session handling | Refreshing the page keeps you logged in during the same browser tab session. Logout ends it. |

## Tech Stack

- **HTML5**: semantic structure, forms, and IDs used as JavaScript hooks
- **CSS3**: CSS variables for theming, grid and flexbox, media queries, Google Font (Poppins)
- **JavaScript (vanilla)**: DOM manipulation, event handling, `localStorage`, `sessionStorage`, Web Crypto API, `Intl.NumberFormat`, Blob downloads

## Project Structure

```
├── index.html     # Login/register screen and dashboard markup
├── style.css      # Styling, dark theme, responsive layout
├── script.js      # Auth, expense logic, rendering, storage, export
└── screenshots/   # Images used in this README
```

## How It Works

1. **Register:** the username is validated, a random salt is generated, the password is hashed with the salt, and `{ salt, hash }` is saved under the username.
2. **Login:** the entered password is hashed with the stored salt and compared with the saved hash. On a match, the dashboard opens and the user's data is loaded.
3. **Add or edit an expense:** the form builds `{ id, title, amount, category, date }`. Editing finds the expense by its `id` and updates it in place.
4. **Update the UI:** `updateUI()` recalculates the total, balance and percentage, adjusts the progress bar and warnings, and rebuilds the history and category summary.
5. **Save:** after every change, expenses and income are written to `localStorage` under the user's keys.
6. **Logout, reset and export:** logout clears the in-memory session only. Reset deletes the user's expenses. Export builds a CSV and downloads it.

### Data storage

Everything is stored in the browser:

| Key | Storage | Contents |
|---|---|---|
| `pbem_users` | localStorage | Registered users: `{ username: { salt, hash } }` |
| `expenses_<username>` | localStorage | JSON array of that user's expenses |
| `income_<username>` | localStorage | That user's monthly income |
| `darkMode` | localStorage | `true` or `false` (shared across users) |
| `pbem_current` | sessionStorage | Currently logged-in user for this tab |

These can be viewed in DevTools under **Application → Local Storage**.

## Run Locally

```bash
git clone https://github.com/sanjanardhopte/<repo-name>.git
cd <repo-name>
```

Open `index.html` in any modern browser, or use the VS Code **Live Server** extension. No installation or build step is needed.

## How to Test

1. Click **Create an account**, register, then log in.
2. Set your income, then add expenses, including decimals such as `250.50`.
3. Edit an expense, then delete one.
4. Push spending past 85%, then past 100%, to see both alerts.
5. Log out and log back in; your data should still be there. Try a wrong password.
6. Register a second user; their dashboard should start empty.
7. Click **Export CSV** and open the file.
8. Toggle dark mode, refresh, and resize the window to phone width.

## Limitations

- **Client-side authentication only.** Accounts and hashed passwords live in the browser's `localStorage`, so anyone with access to that browser's DevTools can view or clear them. This is demo-grade, not production security.
- **No password recovery.** If a password is forgotten, the account data can't be reset from within the app.
- **Data stays in one browser.** Clearing browser data deletes it, and it does not sync between devices.
- **Fixed categories.** The five categories can't be customised.
- **Reset keeps income.** Reset clears expenses but leaves the saved income unchanged.
- **CSV contains expenses only.** Income is not part of the export.

## Future Improvements

- Backend with a database and proper server-side authentication
- Custom categories
- Charts for category and monthly breakdowns (for example Chart.js)
- Monthly history and budgets per category
- Cloud sync across devices

## Author

Sanjana Dhopte · [GitHub](https://github.com/sanjanardhopte)
