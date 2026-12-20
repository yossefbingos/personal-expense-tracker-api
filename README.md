# Personal Expense Tracker API

A REST API for tracking personal expenses. Each user has a monthly budget and can manage their own expenses and active login sessions. Built with Node.js, Express, MongoDB and Mongoose.

## Run locally

Start MongoDB on 127.0.0.1 port 27017. With Node.js 18 or later and npm installed, run these commands in the project folder.

```sh
npm install
npm run demo
```

Open http://127.0.0.1:3000/ to check the server. Demo mode uses the local expense_tracker_film database and generates a temporary JWT secret on startup. Restarting invalidates old demo tokens. The records persist.

For a persistent configuration, copy .env.example to .env, set a private JWT_SECRET and your MongoDB connection string, then run `npm start`. Keep .env out of version control.

## Test with Postman

Import the [Postman collection](postman/Personal-Expense-Tracker.postman_collection.json) into a private workspace. Select No Environment and run requests 01–28 in order against the local demo database. The collection creates two test accounts and stores their IDs and session tokens automatically. The optional requests 29–30 delete the second test account and check that its session stops working.

- Requests 10–13 check that another user receives 404 for read, update and delete while the owner still sees the original expense.
- Requests 19–21 check the old and new passwords after a password change.
- Requests 22–28 verify single-session and all-session logout.

## Endpoints

Registration and login are public. For all other routes below, send `Authorization: Bearer <token>`.

| Method | Path | Action |
| --- | --- | --- |
| POST | /users | Register and create a session |
| POST | /login | Log in |
| GET, PATCH, DELETE | /profile | View, update or delete the account |
| DELETE | /logout | Revoke the current session |
| DELETE | /logoutAll | Revoke all sessions for this account |
| POST, GET | /expenses | Create or list personal expenses |
| GET, PATCH, DELETE | /expenses/:id | View, change or remove one owned expense |

Passwords are hashed with bcryptjs. The API omits password hashes and stored session lists from user responses. Expense ownership comes from the authenticated session.
