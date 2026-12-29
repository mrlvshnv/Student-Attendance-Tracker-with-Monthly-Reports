# PS-42 student survey

[Open the published questionnaire](https://docs.google.com/forms/d/e/1FAIpQLSdWUwKhbi7UDgpHYYEdKLGLcuvJKyBQyJU2pp4zWt8OKcc9Ng/viewform?usp=header). All seven questions are required. The form accepts responses without asking for names or email addresses. The team lead's linked Google Sheet is the response source. Keep that sheet restricted.

[Printable invitation with survey QR code](invitation.png)

## Collection

Invite willing students aged 18+ studying in Andhra Pradesh. A practical recruitment goal is around 20 students at KL University and 180 across several other AP campuses. These are targets only. Share through approved groups, include the invitation below, and ask people to respond only once. Log dates, channels and approximate reach privately. Do not screen out answers to reach a particular result. Stop after at least 200 genuine, usable submissions and record the actual mix.

> How do you check your attendance? We’re building an attendance tracker for PS-42. If you’re 18 or older and studying at a college in Andhra Pradesh, please consider taking this voluntary two-minute survey once. We’ll report totals and a de-identified example in a class review and LinkedIn article. We don’t ask for names, roll numbers or emails. https://docs.google.com/forms/d/e/1FAIpQLSdWUwKhbi7UDgpHYYEdKLGLcuvJKyBQyJU2pp4zWt8OKcc9Ng/viewform?usp=header

## Analysis workflow

1. Download the linked responses tab from Google Sheets as CSV. Keep the English Timestamp column and all seven original headings. Save it at `private/forms.csv` in the repository root. That folder is ignored by Git.
2. Run `npm run survey` from the root. Read `private/analysis.md` for counts, percentages, common difficulty, empathy map, first complete response persona and limitations. The script also prepares `private/article-for-review.md`. It never posts online.
3. Check dates, coverage, missing answers, accidental duplicates, apparent spam, ties and small groups. Similar selections can come from different people. The form cannot establish uniqueness. Document any exclusions separately. Suppress details that could identify someone. Review what the results actually support and revise the requirements and article before publication.
4. Treat the open link as a convenience sample. Ask teachers and administrators about their needs separately. Limit access to raw data and remove it when the review no longer needs it.

## Submission dates and privacy

This form opened on 29 December 2026. It has no responses from 21–28 December. Use the original dates as recorded by Google. Keep the response sheet and raw exports private. The public form remains anonymous.

The optional date filter includes both endpoints and reads the calendar day in the sheet’s displayed timezone. It accepts timestamps in YYYY-MM-DD HH:mm:ss or slash format with a time. For slash dates specify DMY for day first or MDY for month first. For example, to inspect the period after the form opened, run

```sh
npm run survey -- private/forms.csv 2026-12-29 2027-01-31 DMY
```

Use `npm run survey` without date arguments for all available dates in a day-first export. Check the sheet’s locale before running. Invalid timestamps are excluded and the script stops when there are no usable responses. The script reads the CSV without changing the source. If an authorized export includes an Email Address column after Timestamp, the tool counts repeats for private review and discards addresses from its output. The article excludes individual timestamps.

## Local test data

`npm run sample` rebuilds 200 fictional records (20 KL and 180 other AP categories) and a labelled demonstration summary. No one submitted them. Never upload them to the form, combine them with real data, or use them as survey evidence. The simulation has distinct headers and no submission timestamps.
