# IncluWork

**Jednake prilike. Rad bez barijera.**

IncluWork is a student web application for CS412 Web Application Development (Fall 2026). It connects people with disabilities and employers interested in inclusive employment in Bosnia and Herzegovina. The interface is in Bosnian.

## Problem and solution

Finding work involves more than finding a suitable profession: candidates may also need information about workplace accessibility and accommodations. IncluWork lets candidates describe their professional qualifications and privately select their accommodation needs. Employers can publish the accommodations they report offering. Candidates can search the community and compare their needs with those offers.

Matching is a comparison of workplace conditions, not a rating of a candidate's ability. Employer-reported accommodations are not independently verified.

## Features

- Candidate and employer registration, login and logout.
- Guest access to the public community feed.
- Editable professional profiles and profile pictures.
- Search by name, company and professional information; filters by role and city.
- Private candidate needs and public employer accommodations.
- Accommodation matching and filtering for candidates.
- Employment availability status and public employer email and phone contact.
- Account deletion confirmed by password.
- Server-side checks of email, phone number and password length.
- Responsive layouts, labelled controls and visible keyboard focus.
- About, FAQ/support and not-found pages.

## Technology stack

React, TypeScript, React Router, Vite and CSS for the frontend; Node.js, Express and SQLite (`node:sqlite`) for the backend. The Vite development proxy forwards `/api` requests to Express on port 3001.

## Run locally

Use Node.js 24 and npm. The project was developed with Node.js 24.23.0. Clone the repository and enter its root directory.

Terminal 1 — frontend:

```bash
npm ci
npm run dev
```

Terminal 2 — backend, from the project root:

```bash
cd backend
npm ci
npm run dev
```

Open http://localhost:5173 in your browser. If Vite chooses another port, use the address printed in its terminal. The backend listens on http://localhost:3001. Keep both terminals running.

The backend creates `backend/incluwork.db` and its tables automatically when started from the backend directory. A fresh clone begins with an empty database. Register fictional demo accounts through the application or use the optional demo seed described below. Do not commit the generated database or use real personal data for the demo.

## Checks

From the project root:

```bash
npm run build
npm run lint
npm --prefix backend test
```

The backend test suite uses an isolated temporary SQLite database. It checks password hashing and verification, new database initialization, profile data persistence, duplicate emails, and separation of public and private fields. These tests do not replace browser or HTTP integration testing.

## Project structure

```text
src/
  Homepage/         Registration and login
  FeedPage/         Community feed, search, filters and user cards
  Profile/          Profile editing, avatar and account deletion components
  InfoPages.tsx     About, FAQ and not-found pages
  App.tsx           Client-side routes
backend/
  src/server.js     Express server
  src/routes.js     User API
  src/database.js   SQLite schema and data access
  src/password.js   Password hashing and verification
  src/avatar.js     Avatar endpoints
  src/middleware.js Logging and error handling
  tests/            Isolated database and password tests
```

## Main API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/users` | Public community data |
| POST | `/api/register` | Create an account |
| POST | `/api/login` | Verify credentials and return user data |
| PUT | `/api/users/:id` | Update profile with current password |
| DELETE | `/api/users/:id` | Delete account and avatar with password |
| GET | `/api/users/:id/avatar` | Read public avatar |
| PUT | `/api/users/:id/avatar` | Update avatar with current password |

## Privacy, accessibility and limitations

Passwords are salted and hashed using Node.js scrypt. Candidate needs, candidate email and phone numbers, and password hashes are excluded from the public user feed. Employer email and phone number are public, and the registration form says so. Profile updates and account deletion require password verification. Professional details, public avatars and descriptions are visible to visitors.

This is a local educational prototype, not a production-ready employment service. The frontend stores user information in localStorage; full server-managed sessions, HTTPS deployment, rate limiting, stronger validation, moderation, formal accessibility auditing and real-world employer verification are future work. No job application workflow or internal messaging service is implemented. Accessibility features are a starting point, not a claim of complete WCAG compliance.

Use fictional data only. Do not publish SQLite files, database backups or secrets.
## Optional local demo data

With the backend stopped, run from the project root:

```bash
npm --prefix backend run seed
```

This creates eight fictional candidate accounts and six fictional employer accounts if they do not already exist. Existing accounts are skipped, never overwritten or deleted. The demo accounts use reserved `.example` email addresses and fictional contact details. The initial password for newly seeded accounts is `IncluWork`. For example, sign in as `candidate1@incluwork.example` or `employer1@incluwork.example`. These public demo credentials are for a local educational demonstration only; never seed a deployed or real-user database. No demo contact address is a real mailbox.

## Additional accessibility features

The accessibility panel offers adjustable text size, high contrast, saved display preferences and optional spoken reading of selected public page content. Speech synthesis requires a compatible browser and installed or available voices; Firefox on Ubuntu was tested for reading. Voice availability and playback behavior can differ by platform. Spoken reading is not a replacement for a screen reader. The application has not undergone a complete formal accessibility audit.
