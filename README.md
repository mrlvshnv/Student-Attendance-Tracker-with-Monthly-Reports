# Rollmark

[Open the live app](https://mrlvshnv.github.io/Student-Attendance-Tracker-with-Monthly-Reports/) · [Deployment history](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/actions/workflows/pages.yml) · [![Test and deploy Rollmark](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/actions/workflows/pages.yml)

**PS-42 · Student Attendance Tracker with Monthly Reports**  
26SC1204E · Full Stack Development – Front End Frameworks · Review 1

A React classroom register for teachers and class representatives. Mark a class, correct a previous day and trace the effect of that change in a student’s monthly report.

[Interactive prototype](https://www.figma.com/proto/PB1O0TmElo4jG0Yo7A3FDL/Rollmark?page-id=0%3A1&node-id=3-1423&scaling=scale-down&starting-point-node-id=3%3A1423) · [Run in VS Code](VSCode.md) · [Review checklist](Review-1/SUBMISSION.md) · [Article kit](Review-1/LinkedIn/README.md)

![How data moves through Rollmark](Review-1/LinkedIn/architecture.png)

## Run locally

Use Node.js 22.12+ or a compatible newer release and npm. Open [Rollmark.code-workspace](Rollmark.code-workspace) in VS Code or open the folder containing `package.json`. Run these commands in the terminal at the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. In Windows PowerShell you can use `npm.cmd` in place of `npm`. The default session is a fictional teacher. Choose the avatar and **Switch account** for the mock teacher, student or admin sign-in. No password is needed. Run `npm test` for the attendance and CSV tests, `npm run build` for TypeScript checks and a production bundle, and `npm run preview` to preview that bundle.

## GitHub Actions and Pages

The [workflow](.github/workflows/pages.yml) installs from the lockfile, runs the tests, checks TypeScript and builds the app on pull requests and pushes to `main`. A successful push to `main` publishes the contents of `Review-1/dist` to GitHub Pages. You can also run the workflow manually on `main`. In the repository’s Pages settings, keep **GitHub Actions** selected as the publishing source.

The deployed app uses hash routes so [monthly reports](https://mrlvshnv.github.io/Student-Attendance-Tracker-with-Monthly-Reports/#/reports) and [the attendance form](https://mrlvshnv.github.io/Student-Attendance-Tracker-with-Monthly-Reports/#/mark-attendance) open directly and survive page reloads. Local development keeps the paths shown below. Refreshing loads the original demo records again.

## Review 1 scope

| View | Try it |
| --- | --- |
| Dashboard · `/` | Switch classes, inspect the most recent 7 or 14 recorded dates, search the register, and follow a warning. |
| Mark attendance · `/mark-attendance` | Pick a date, mark everyone present and change exceptions, then save. Reset restores the saved marks. Switching dates, classes or pages discards unsaved edits. |
| Reports · `/reports` | Pick a month or a custom inclusive period, filter by student or below 75%, expand a row and export the filtered CSV. |
| Students · `/students/:studentId` | Inspect a student’s monthly totals and history. The student profile sees only its own report. Admin previews class rosters. |

The demo includes 64 fictional students across two sections. It creates 55 sample registers relative to the local date when opened. Changes are kept in memory until refresh. Use only fictional records. Role selection and route checks demonstrate the UI and do not secure real data.

**Calculation.** Attendance is 100 × present / (present + absent). The project brief does not specify the leave policy, so this demo excludes leave and unmarked days. A zero denominator shows a dash. A warning appears only below 75% using the unrounded value. Daily card percentages show each status as a share of the entire roster. These differ from the monthly attendance formula.

**Data flow.** [App.jsx](Review-1/src/App.jsx) owns the student list and saved registers. [AttendanceForm](Review-1/src/components/AttendanceForm.tsx) controls drafts, [StudentRow](Review-1/src/components/StudentRow.tsx) passes a typed choice up, and an immutable date update preserves other classes. [SummaryCard](Review-1/src/components/SummaryCard.tsx) receives derived values. [Pages.jsx](Review-1/src/Pages.jsx) uses the same filtered rows for the report and CSV.

## Review 1 demonstration

Use the [review handout](Review-1/output/pdf/PS-42-Review-1.pdf) to walk through one correction. Start with the student's dated history, save a corrected mark as the teacher and check the new percentage in the report. The [LinkedIn article](Review-1/LinkedIn/article.md) explains the example and the design choices behind it.

| Name | Proposed responsibility |
| --- | --- |
| Marla Vaishnav, team lead | Integration, routing and AttendanceForm |
| Vasamsetti Sai Sushanth | StudentRow, roster and accessibility |
| Mohammad Rehan Yusuf | SummaryCard, report calculations and export |

[Publishing and collaboration](CONTRIBUTING.md) describes how each member can contribute and link reviewed changes.

## Roadmap

Only Review 1 is included. Future review folders are reserved locally and remain empty until their reviews begin. Continue on the same repository and tag each accepted milestone.

| Stage | Planned additions |
| --- | --- |
| Review 2 | Load mock JSON with fetch, save via Axios, add request feedback and richer interactive charts. |
| Review 3 | Persistent class and student CRUD, validated forms and expanded role controls. |
| Review 4 | Reachable API, deployment checks, accessibility and performance review, live demo and final tests. |
