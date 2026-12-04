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

## Activity 06 — Git and GitHub Practical Implementation

This section was added as part of REVA Portfolio Building Activity 06 to demonstrate the Git and GitHub workflow:

- `git clone` — get a copy of the repository (here, the repository was opened and worked on in the GitHub web UI).
- `git status` — check which files have changed before staging.
- `git add` — stage the edited README for the next commit.
- `git commit -m "Update project"` — save the staged change with a clear message.
- `git push` — publish the commit to the feature branch on GitHub.
- `git pull` — fetch and merge the latest changes from the remote branch before continuing work.
- `git branch` — list and create branches, such as `feature/activity-06-git-demo`.
- `git switch` — move between `main` and the feature branch.
- `git merge` — merge the feature branch into `main` through a pull request.
- `git log` — review the commit history, including the branch and merge commits.
