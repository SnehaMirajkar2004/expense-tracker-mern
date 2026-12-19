# Expense Tracker

A full-stack MERN application for recording expenses, filtering them by category and month, and seeing where your money goes.

> **Before submitting:** every `TODO` in this file is something only you can fill in (screenshots, your name, and your real Code0 log). Delete this note once done.

## Problem it solves
People lose track of small, everyday spending. This app gives a single place to log expenses and view totals per category and per month.

## Features
- Add, view, edit and delete expenses (full CRUD)
- Fields: title, amount, category, date, optional note
- Filter by category and by month
- Summary: total spent and spending per category (MongoDB aggregation)
- Pagination on the list endpoint
- Validation on the client (instant feedback) and on the server (Mongoose + request checks)
- Loading, empty and error states in the UI
- Consistent JSON responses and a central error handler

## Technologies
MongoDB, Mongoose, Express.js, Node.js, React 18 (Vite), Jest, Supertest, mongodb-memory-server

## Architecture
```
React (client)  --fetch /api-->  Express routes  -->  Controllers  -->  Mongoose model  -->  MongoDB
                                      |                                                  
                                 errorHandler (one JSON error shape for all failures)
```
```
expense-tracker/
├── server/
│   ├── server.js                  # starts the app after connecting to MongoDB
│   ├── src/
│   │   ├── app.js                 # Express setup (CORS, JSON, routes, error handling)
│   │   ├── config/db.js           # Mongo connection
│   │   ├── models/Expense.js      # schema + validation rules
│   │   ├── controllers/           # request logic (filters, pagination, aggregation)
│   │   ├── routes/                # URL -> controller mapping
│   │   ├── middleware/errorHandler.js
│   │   └── utils/AppError.js
│   └── tests/expense.test.js      # API tests
└── client/
    └── src/
        ├── App.jsx                # state, data loading, create/update/delete flow
        ├── services/api.js        # all HTTP calls
        └── components/            # ExpenseForm, ExpenseList, Filters, Summary
```

### API
| Method | Route | Purpose |
|---|---|---|
| POST | `/api/expenses` | Create |
| GET | `/api/expenses?category=&month=YYYY-MM&page=&limit=` | List with filters and pagination |
| GET | `/api/expenses/summary?month=YYYY-MM` | Totals by category |
| GET | `/api/expenses/:id` | Get one |
| PUT | `/api/expenses/:id` | Update |
| DELETE | `/api/expenses/:id` | Delete |

Success: `{ "success": true, "data": ..., "message": "..." }`
Error: `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`

## Setup and installation
Requirements: Node.js 18+ and a MongoDB instance (local, or a free MongoDB Atlas cluster).

```bash
git clone <your-repo-url>
cd expense-tracker

# backend
cd server
npm install
cp .env.example .env        # edit MONGO_URI if needed

# frontend
cd ../client
npm install
```

## Running the application
Use two terminals.
```bash
# Terminal 1 - API on http://localhost:5000
cd server && npm run dev

# Terminal 2 - UI on http://localhost:5173
cd client && npm run dev
```
Open http://localhost:5173.

## Running the tests
```bash
cd server && npm test
```
The tests start an in-memory MongoDB (downloaded on first run), so your real data is never touched. They cover: creating, listing, filtering by category and month, pagination, update, delete, summary totals, invalid input (negative amount, missing title, bad category, malformed JSON, bad month, invalid id) and unknown routes.

Manual workflow checks performed: TODO (e.g. add an expense, edit it, filter by month, delete the last item on page 2, stop the API and confirm the UI shows an error).

## Screenshots / demo
TODO: add screenshots in `docs/` and link them here, or add a short demo video link.

## Known limitations
- No user accounts: all expenses are shared in one list.
- Single currency (₹).
- Dates are stored in UTC, so an expense near midnight may appear on the adjacent day in other time zones.
- No client-side tests; the UI was checked manually.

## AI development experience (Code0)
TODO: write this in your own words, from what you actually did. Suggested structure for each task:

| # | Task | Prompt you gave Code0 | What it produced | What you verified / changed yourself | Outcome |
|---|------|----------------------|------------------|--------------------------------------|---------|
| 1 | TODO | | | | |
| 2 | TODO | | | | |
| 3 | TODO | | | | |

Then add a short paragraph on how Code0 helped overall and where it was wrong or needed correction.
