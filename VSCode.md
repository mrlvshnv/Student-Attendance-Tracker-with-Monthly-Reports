# Run Rollmark in VS Code

Install [Node.js](https://nodejs.org/) with npm. Node 24 matches the GitHub Actions build. Open the extracted project in VS Code with **File → Open Workspace from File** and select `Rollmark.code-workspace`. You can also open the folder containing `package.json` and `package-lock.json`.

## First run on Windows

Select **Terminal → New Terminal**. Run these two lines from the folder containing `package.json`.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the **Local** address printed by Vite, usually [http://localhost:5173/](http://localhost:5173/). If that port is busy, use the address in the terminal. Keep the terminal running. Press **Ctrl+C** to stop. For later sessions, run just `npm.cmd run dev`. Repeat `npm.cmd ci` after a dependency change.

On macOS or Linux use `npm ci` and `npm run dev`. The first install downloads the packages. The app runs locally with fictional student records and needs no database, account credentials or API keys.

## Try a correction

1. Start in the teacher view. Open a date from **Attendance trend**.
2. Change one student's mark, then select **Save attendance**.
3. Open **Reports**, select the same month and student, and check the dated entries. Choose **Export CSV** to download the selected report.
4. Use **Switch account** in the profile menu to try the student and admin views. Reloading restores the original demo data.

## Test and build

Run these in a second terminal or after stopping the development server.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

The build checks the TypeScript components and writes the production site to `Review-1/dist`. Preview serves that build at the address printed in the terminal. You can also choose **Terminal → Run Task** in the workspace to install, start, test or build.

If npm cannot find `package.json`, reopen the project root instead of the inner `Review-1` folder. If Windows cannot find `npm.cmd`, restart VS Code after installing Node and check `node --version` and `npm.cmd --version`.
