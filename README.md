# Expense Tracker

A full-stack MERN application for recording expenses, filtering and sorting them, and seeing where your money goes.

> **Before submitting:** search this file for `TODO` and replace each one with your own details (screenshots, what you verified, manual testing). Then delete this note.

## Problem it solves

People lose track of small, everyday spending. This app gives one place to log expenses and shows totals per category and per month, so it is easy to see where money is going.

## Features

- Add, view, edit and delete expenses (full CRUD)
- Each expense has a title, amount, category, date and optional note
- Filter by category and by month
- Sort the list by date or amount, ascending or descending
- Pagination on the list
- Summary of total spent and spending per category (MongoDB aggregation)
- Validation in the browser (instant feedback) and on the server (Mongoose rules and request checks)
- Loading, empty and error states in the UI
- One consistent JSON response format, with a central error handler

## Technologies

| Layer | Tools |
|---|---|
| Database | MongoDB (Atlas), Mongoose |
| Backend | Node.js, Express.js |
| Frontend | React 18, Vite, plain CSS |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI assistance | Code0 (CodeZero) VS Code extension |

## Application architecture

Request flow:

```
React form -> services/api.js -> Express route -> controller -> Mongoose model -> MongoDB
                                                      |
                                        errorHandler (one JSON error shape)
```

Project structure:

```
expense-tracker/
├── server/
│   ├── server.js                  # connects to MongoDB, then starts the app
│   ├── .env.example               # template for environment variables
│   ├── src/
│   │   ├── app.js                 # Express setup: CORS, JSON, routes, error handling
│   │   ├── config/db.js           # MongoDB connection
│   │   ├── models/Expense.js      # schema and validation rules
│   │   ├── controllers/           # request logic: filters, sorting, pagination, summary
│   │   ├── routes/                # URL to controller mapping
│   │   ├── middleware/errorHandler.js
│   │   └── utils/AppError.js
│   └── tests/expense.test.js      # API tests
└── client/
    └── src/
        ├── App.jsx                # state, data loading, create/update/delete flow
        ├── services/api.js        # all HTTP calls
        └── components/            # ExpenseForm, ExpenseList, Filters, Summary,
                                   # validateExpenseForm.js (form validation helper)
```

### API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/expenses` | Create an expense |
| GET | `/api/expenses` | List with filters, sorting and pagination |
| GET | `/api/expenses/summary` | Total spent and totals per category |
| GET | `/api/expenses/:id` | Get one expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |
| GET | `/api/health` | Health check |

Query parameters for `GET /api/expenses`:

| Parameter | Meaning |
|---|---|
| `category` | Exact category match (Food, Travel, Bills, Shopping, Other) |
| `month` | `YYYY-MM`; returns 400 if the format is wrong |
| `sortBy` | `date` or `amount`; invalid values return 400 |
| `order` | `asc` or `desc`; invalid values return 400. Default is newest date first |
| `page`, `limit` | Defaults 1 and 10; limit is capped at 100 |

Responses:

- Success: `{ "success": true, "data": ..., "message": "..." }`
- Error: `{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }`

## Setup and installation

Requirements: Node.js 18 or newer, Git, and a MongoDB database (a free MongoDB Atlas cluster works).

```bash
git clone <your-repository-url>
cd <repository-folder>

# Backend
cd server
npm install
copy .env.example .env        # Windows (use "cp .env.example .env" on Mac/Linux)

# Frontend
cd ../client
npm install
```

Open `server/.env` and set your values:

```
PORT=5000
MONGO_URI=<your MongoDB connection string, ending with /expense-tracker>
CLIENT_ORIGIN=http://localhost:5173
```

Never commit the `.env` file. It is listed in `.gitignore`.

## Running the application

Use two terminals.

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173. The backend terminal should show `MongoDB connected`.

### Running the tests

```bash
cd server
npm test
```

The tests start an in-memory MongoDB, so your real data is not touched. The first run downloads it and needs an internet connection.

## Screenshots

> TODO: save screenshots in a `docs/` folder and update these links.

![Main page](docs/main.png)
![Validation errors](docs/validation.png)
![Filters and summary](docs/filters.png)
![Empty state](docs/empty.png)

## Testing and debugging

**Automated:** Jest and Supertest tests cover creating, listing, filtering by category and month, pagination, update, delete, summary totals, invalid input (negative amount, missing title, bad category, malformed JSON, bad month format, invalid id), unknown routes, and the additional cases listed under Task 3 below.

**Manual workflows checked:**

> TODO: list what you actually tried, for example: added, edited and deleted an expense; used each filter and the sort dropdown; checked pagination with more than 8 expenses; stopped the backend and confirmed the UI shows an error; checked the saved records in MongoDB Atlas.

**Bugs found and fixed:**

> TODO: list any real bugs you hit and how you fixed them (for example, the Date input overflowing the form card, if you fixed it).

## AI development experience (Code0)

### Disclosure

The initial project scaffold (the Express server, React client and first set of tests) was generated with Claude. I then ran it, read through it, and used Code0 (the CodeZero VS Code extension, running with the Copilot provider) for the tasks below.

> TODO: add 2 to 3 sentences in your own words on how Code0 helped overall and where it needed checking or correcting.

### Setup note

CodeZero needed the GitHub Copilot CLI installed and signed in. The first install was interrupted and left locked files, so I removed the folder and reinstalled. CodeZero also reported that the folder was not a Git repository until I ran `git init`, committed, and reloaded the window.

### Tasks where I used Code0

| # | Task | What I asked | What Code0 did | What I verified or changed |
|---|---|---|---|---|
| 1 | Explain the code | Explain `getExpenses`, including pagination and the month filter, and point out anything unexpected | Explained the controller line by line and listed edge cases: `parseInt` accepts prefixes like `page=2abc`; very high page numbers make `skip` inefficient; the result query and count run at the same time so totals can briefly disagree; years 0000 to 0099 are mapped to 1900 to 1999 by `Date.UTC` | TODO: for example, which claims you checked against the code and how you tested the month filter |
| 2 | Add sorting | Add `sortBy` and `order` query parameters with a 400 for invalid values, plus a sort dropdown in the React list | Added sorting to the list endpoint and a sort option in the UI | TODO: for example, requests you sent for each sort option and the invalid case |
| 3 | Add tests | Add tests for the limit cap, a page beyond the last page, the last day of a month, and sorting | Added three tests to `server/tests/expense.test.js` | TODO: for example, that you ran `npm test` and whether a test failed when you broke the code on purpose |
| 4 | Review for bugs | Review `monthRange` and date handling for time zone problems, and check an `amount` such as `"abc"` | Reviewed the code and, after my approval, made minimal changes | TODO: which issues you reproduced, which fixes you accepted, and whether any claim was not a real problem |
| 5 | Refactor | Move the form validation into a helper file without changing behavior | Moved the validation into `client/src/components/validateExpenseForm.js` | TODO: for example, that you re-tested empty submit, a negative amount, add and edit |

> TODO: add one example where Code0 was wrong, incomplete, or needed a correction from you, and what you did about it.

## Known limitations

- No user accounts: all expenses are in one shared list.
- Single currency (₹).
- Dates are stored in UTC, so an expense near midnight may show on the adjacent day in other time zones.
- No automated tests for the React UI; it was checked manually.
- `npm audit` reports vulnerabilities in the client's development dependencies. They were not changed, to avoid breaking updates.
- TODO: add anything else you noticed.

## Author

Sneha Mirajkar