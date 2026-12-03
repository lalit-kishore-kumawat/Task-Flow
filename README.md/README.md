# Task Flow

A to-do and task management app built with React 19, TypeScript, and Vite.

## No login, no account, no server

There is no sign-in and no backend. Tasks live only in the visitor's browser, stored in `localStorage` under the key `taskflow:tasks`. Opening the app takes you straight to the dashboard — there is no login or signup page.

Because tasks are stored locally, they are only available in the browser (and browser profile) where they were created. Clearing the browser's site data removes them.

## Features

- Add, edit, complete, and delete tasks
- Priorities, categories, due dates, subtasks, and recurring tasks
- Search and filter tasks
- Drag to reorder tasks
- Dark / light theme
- Due-date notifications (when supported and enabled)

## Run locally

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (by default http://localhost:3000).

Other commands:

```bash
npm run build    # production build
npm run preview  # preview the production build
npm run lint     # type-check with tsc --noEmit
```

## Deploy

The app is deployed on Vercel from the `main` branch. No environment variables are needed — there is no backend or third-party service to configure.
