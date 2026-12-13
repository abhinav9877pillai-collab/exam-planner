# Exam Planner

A study planner for the December 2026 exams: calendar, session ticks, module ticks, notes, focus timer, reminders, and export/import.

## Run it

1. Open the `exam-planner` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

## Edit the plan

- `schedule.js` holds the exams, sessions, module names, and video links.
- `styles.css` holds the colours. Change the `--c-...` variables to recolour subjects.
- `app.js` holds the behaviour. You shouldn't need to edit it for content changes.

## Data

Progress is saved in your browser under `exam-planner-v1`. Use **Export** to save a copy and **Import** on another device.

## Reminders

Click **Reminders** and allow notifications. Reminders fire at 8:00, 14:00 and 19:00 while the page is open.