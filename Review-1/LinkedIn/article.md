# One corrected absence can change a month. Can a student see why?

**Rollmark · PS-42 · Student Attendance Tracker with Monthly Reports**  
**26SC1204E · Full Stack Development – Front End Frameworks**

By Marla Vaishnav (team lead), Vasamsetti Sai Sushanth and Mohammad Rehan Yusuf.

Imagine a student with 14 days present, six absent and two on leave. The register shows 70%. Then the teacher finds one day that was marked absent by mistake. The student was in class. After the correction, the percentage reaches exactly 75% and the warning disappears.

Where should that change happen? In our React prototype, the teacher edits one mark on one date. The dashboard, student history and monthly report all read the same register. That choice is the most important part of our first review.

## What the register needs to explain

A class representative needs to finish roll call without losing track of the last few students. A teacher needs to correct an older record without overwriting another section. A student needs to see which dates contributed to the percentage. An administrator needs a clear way to distinguish classes.

We turned the project brief into four checks for our first prototype.

- Every student has one of three marks on a saved date. An unfinished register must stay unfinished until the missing choices are made.
- A teacher can reopen a date and correct just that class.
- A student can trace a warning to dated entries and see the rule for leave.
- A filtered monthly report and its CSV must contain the same students and dates.

## Survey status

We published a seven-question Google Form for college students aged 18 or older in Andhra Pradesh. We are seeking at least 200 responses, including students at KL University and other institutions across the state. The questions cover how often students check, how they check, their biggest difficulty, how they felt, what they do when a mark looks wrong and which change would help them most.

The common problem we want to investigate is whether students can explain changes to their totals in time to correct mistakes. That is a hypothesis from the project brief. We have no verified survey finding to report yet.

### Empathy map and persona

We will map the reported difficulty to what students say, checking habits and first actions to what they do, and selected feelings to how they feel. We will label our interpretation of the preferred change as an inference about what matters to them. One complete response will supply a de-identified persona. We will leave out the campus and timestamp.

[Take the two-minute survey](https://docs.google.com/forms/d/e/1FAIpQLSdWUwKhbi7UDgpHYYEdKLGLcuvJKyBQyJU2pp4zWt8OKcc9Ng/viewform?usp=header).

## From a warning to a checked record

Our proposed customer journey starts with the student opening the current month. A warning puts the percentage beside the number of days counted. The student opens the daily history, finds the date in question and checks it with the teacher. The teacher verifies the record, changes the status and saves. The student checks the corrected date and the new total.

The conversation still happens outside the app. The prototype does not send a correction request or automatically excuse an absence.

## How one edit travels through React

We use React Router for the dashboard, attendance form, student pages and reports. A mock account context supplies the role. The teacher and student views read a shared register keyed by date and student ID. For Review 1, the roster comes from a local JSON fixture and edits last for the current session.

Three TypeScript components carry much of the interaction. **StudentRow** sends the selected status to a parent callback. **AttendanceForm** keeps a draft until the teacher saves it. **SummaryCard** displays the derived totals and explains what each number means. The report view calculates the filtered rows once and reuses them for CSV export.

Our prototype counts leave separately. The percentage is 100 × present ÷ (present + absent). The example at the start therefore moves from 14/20 to 15/20. We compare the original fraction with 75% before rounding. If every mark is leave, we show a dash because there are no counted days.

This leave rule is a design assumption for the prototype. We need to confirm it with teaching staff before applying it to real records.

## What we want to learn next

Can a student explain the warning without a teacher’s help? Can a class representative correct one date without accidentally editing another class? Those are the two tasks we want to watch people try before adding a shared API.

[Browse the React source on GitHub](https://github.com/mrlvshnv/Student-Attendance-Tracker-with-Monthly-Reports) · [Explore the interactive prototype](https://www.figma.com/proto/PB1O0TmElo4jG0Yo7A3FDL/Rollmark?page-id=0%3A1&node-id=3-1423&scaling=scale-down&starting-point-node-id=3%3A1423).

#ReactJS #TypeScript #DesignThinking #StudentProjects #EducationTechnology
