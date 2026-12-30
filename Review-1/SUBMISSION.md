# PS-42 · Review 1 submission record

26SC1204E · Full Stack Development – Front End Frameworks  
Student Attendance Tracker with Monthly Reports

| Name | Proposed responsibility |
| --- | --- |
| Marla Vaishnav, team lead | Integration, routing and AttendanceForm |
| Vasamsetti Sai Sushanth | StudentRow, roster and accessibility |
| Mohammad Rehan Yusuf | SummaryCard, report calculations and export |

These assignments are suggestions. Replace them with actual work and links to authored commits before assessment.

| Criterion | Evidence available | Still needed |
| --- | --- | --- |
| Article and interactive UI | [Figma prototype](https://www.figma.com/proto/PB1O0TmElo4jG0Yo7A3FDL/Rollmark?page-id=0%3A1&node-id=3-1423&scaling=scale-down&starting-point-node-id=3%3A1423) · [Design](https://www.figma.com/design/PB1O0TmElo4jG0Yo7A3FDL?node-id=3-1423) · [LinkedIn kit](LinkedIn/README.md) · [Live form](https://docs.google.com/forms/d/e/1FAIpQLSdWUwKhbi7UDgpHYYEdKLGLcuvJKyBQyJU2pp4zWt8OKcc9Ng/viewform?usp=header) | Signed-out walkthrough verified. Collect genuine responses, review the DTI findings and publish the article. |
| Component design and data flow | [StudentRow](src/components/StudentRow.tsx), [AttendanceForm](src/components/AttendanceForm.tsx), [SummaryCard](src/components/SummaryCard.tsx), [calculations](src/attendance.js) | Demonstrate an edit and explain which state changed. |
| Routing | [Nested pages and dynamic student IDs](src/App.jsx) | Show direct navigation, account switch and missing page. |
| JSX and TypeScript | [JSX pages](src/Pages.jsx), [model](src/model.ts) and three typed components | Each student needs to contribute to a TSX component and explain it. |
| GitHub and teamwork | [Team workflow](../CONTRIBUTING.md) | [Initial commits](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/commits/main/) published by the lead. Add individual TSX contributions and pull requests. |
| MOOCs | Both MOOCs are complete, as confirmed by the team. | Keep certificates under `private/certificates/` and submit them through the course channel. |

## Evidence to complete

- [Live Review 1 demo](https://mrlvshnv.github.io/Student-Attendance-Tracker-with-Monthly-Reports/) · [GitHub Actions runs](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/actions/workflows/pages.yml) · [Workflow source](../.github/workflows/pages.yml)
- GitHub repository — [mrlvshnv / Student Attendance Tracker with Monthly Reports](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports) · Public.
- Published LinkedIn article — pending.
- Survey — published 29 December 2026. Collection is open. Report actual response dates and institution counts after collection.
- Contributions — [Vaishnav’s initial commits](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports/commits/main/?author=mrlvshnv). Add reviewed contributions by Sushanth and Yusuf.
- Certificate 1 — course complete, evidence to be added privately.
- Certificate 2 — course complete, evidence to be added privately.

Keep private certificate files, personal contact details and raw survey submissions out of public Git history. Confirm any individual certificate submission instructions with the faculty.

## Demo and viva

1. Start with CSE-A. Read the daily total, hover over a chart group and open a previous date.
2. Change a single status and save. Compare the daily group, student history and monthly percentage. Change classes to check isolation.
3. Use the warning list to open the filtered report. Choose a student, inspect the dated entries and export the CSV. Explain the 14/20 to 15/20 example.
4. Switch to Student through the account menu. Check the personal history, then switch to Admin and inspect Classes. Explain the limits of the simulated roles.
5. In Figma, start on the dashboard. Choose Mark attendance, select Present for Aadhya, then save. From the dashboard try View all, Aditya Kumar, Reports and Export CSV. Select the profile to open the other roles. Figma demonstrates selected paths and sample states. The React app performs the calculations and file download.
6. Explain why the draft belongs to the form, the saved register belongs to the workspace, and the percentage is derived. Describe the different meanings of an unmarked day, an absence and leave.

The rubric awards six criteria of ten marks each and verifies individual understanding in a viva. The team should present only the work and evidence it can substantiate.
