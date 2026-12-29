# Contributing to Rollmark

[Marla Vaishnav](https://github.com/mrlvshnv) published the initial version on [main](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/commits/main/). Each member should use their own account, sign commits with their own Git identity and submit work they can explain in the viva.

## Set up a local copy

```sh
git clone https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports.git
cd Student-Attendance-Tracker-with-Monthly-Reports
npm ci
npm test
npm run build
```

Confirm that the repository owner has invited you as a collaborator. Keep all raw survey exports and certificate files in the ignored `private/` directory.

## Individual work

Each member signs in on their own account and implements a meaningful change on a branch. The following are proposed tasks, not evidence of contributions.

| Person | Suggested branch | Contribution and acceptance check |
| --- | --- | --- |
| Marla Vaishnav | feature/register-review | Add an AttendanceForm review step before saving. Confirm a mistaken change can be cancelled. |
| Vasamsetti Sai Sushanth | feature/row-history | Add a StudentRow history filter for missed days. Verify it leaves the monthly denominator unchanged. |
| Mohammad Rehan Yusuf | feature/card-comparison | Add an optional previous-class comparison to SummaryCard. Explain how to handle an empty baseline. |

Start from current main, create a branch with `git switch -c BRANCH`, make and test the change, stage only relevant files, commit and push using `git push -u origin HEAD`. Open a pull request with a screenshot or test, have a teammate review it and merge after it passes. Add real links to the submission checklist. A bulk upload by one person cannot establish individual contribution. Never send passwords, tokens, or verification codes to a teammate or assistant.
