# How one corrected absence took attendance from 70% to 75%

**Rollmark · PS-42 · Student Attendance Tracker with Monthly Reports**

**26SC1204E · Full Stack Development – Front End Frameworks**

By Marla Vaishnav (team lead), Vasamsetti Sai Sushanth and Mohammad Rehan Yusuf.

Imagine opening your attendance report on Friday and seeing a red warning. You remember attending every class that week. Which date should you ask your teacher to check?

That question shaped our first version of Rollmark. We wanted a student to be able to trace a percentage back to a particular day, and a teacher to be able to fix that day without disturbing the rest of the register.

## What a student needs to see

Consider Kavya, a fictional student in our design exercise. Her report shows 14 days present, six absent and two on leave. She is worried about falling below 75%. She also wonders whether those two days of approved leave have counted against her.

We used three questions to decide what belonged on the screen.

- **Which days count?** Show the number of days present, absent and on leave alongside the monthly percentage.
- **Which date looks wrong?** Let the student open the dated history, so she can compare it with her own notes before speaking to the teacher.
- **How will I know it was fixed?** Show the revised mark in the history and recalculate the warning from the same register.

## From a warning to a checked record

Kavya finds a Wednesday marked absent. Her notes show a lab exercise from that day. She asks the teacher to check the class record. The teacher verifies that she attended, opens the correct section and date, changes one mark to Present and saves.

Our prototype counts present and absent days in the denominator. It displays leave separately. The two days of leave therefore stay outside the calculation.

**Before the correction**, 14 of 20 counted days gives 70%. **After the correction**, 15 of 20 gives 75%. The number of counted days stays the same. One day moved from absent to present.

We flag attendance strictly below 75% and compare the unrounded value. At exactly 75%, the warning clears. If a month contains only leave, we show a dash because there are no counted days yet. The leave rule is a prototype assumption that a college would need to confirm.

## How one edit travels through React

There is a small but important moment between clicking a status and saving the register. A teacher might still be checking the last row. We keep those choices in a draft so that the monthly report stays unchanged until the teacher saves.

**StudentRow** sends the selected mark to **AttendanceForm**. The form checks that each student has a mark, then updates the shared register for that section and date. **SummaryCard** displays the new totals. The student history and monthly report calculate their percentages from the same records. The CSV export uses the rows currently visible under the report filters.

React Router connects the views. A mock account switch lets us try the teacher, student and admin perspectives. This Review 1 demo uses fictional records and resets when the page reloads. Students still speak to the teacher outside the app to request a correction.

## Try it with your class in mind

[Open Rollmark](https://mrlvshnv.github.io/Student-Attendance-Tracker-with-Monthly-Reports/), choose a date on the dashboard and correct a mark. Then open Reports and find the same student. Can you explain the new percentage from the dates you see?

How does your college handle approved leave, and what would you want to see beside a low-attendance warning?

[Explore the Figma prototype](https://www.figma.com/proto/PB1O0TmElo4jG0Yo7A3FDL/Rollmark?page-id=0%3A1&node-id=3-1423&scaling=scale-down&starting-point-node-id=3%3A1423) · [Browse the React source](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports)

#ReactJS #TypeScript #DesignThinking #StudentProjects #EducationTechnology
