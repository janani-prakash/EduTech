# EduTech ReadMe

## What EduTech is

EduTech is a desktop web dashboard for instructors to see how their students are using AI on assignments. Students self-report their AI use, and EduTech turns those reports into a per-assignment summary, semester trends, and an AI assistant that helps the instructor make sense of it all.

- **Target users:** university instructors (and TAs) who want to understand student AI use without treating it as cheating
- **Platform:** desktop web app, built with Next.js + React + TypeScript, made for a laptop or desktop browser with mouse and keyboard
- **Data:** all courses, assignments, numbers and student feedback are hardcoded sample data (see Limitations)

## Quick links

| What | Link |
| --- | --- |
| Live prototype (no install needed) | [edu-tech-bice.vercel.app](https://edu-tech-bice.vercel.app/) |
| GitHub repo | [github.com/janani-prakash/EduTech](https://github.com/janani-prakash/EduTech) |
| Walkthrough video (under 2 min) | [DP4 walkthrough on YouTube](https://www.youtube.com/watch?v=n93Cm52Eiuo) |

## Requirements

The easiest way to use EduTech is the live URL above. All you need is a browser and the test login.

| Requirement | Details |
| --- | --- |
| Browser | Latest Chrome, Edge, Firefox or Safari |
| Screen | Desktop or laptop, 1280 px wide or more works best (not built for phones) |
| Test UTD email | `rivera@utdallas.edu` |
| Test password | `password123` |

Sign in with the UTD email and password form. Only the test account listed above works in this prototype; there is no Google, Microsoft or UT Dallas single sign-on.

## Running it locally

You only need this if you want to run the code yourself instead of using the live URL. You'll need [Node.js](https://nodejs.org) 20 or newer and [Git](https://git-scm.com/downloads). Check with `node -v` and `git --version`.

1. Clone the repo:

   ```bash
   git clone https://github.com/janani-prakash/EduTech.git
   ```
2. Go into the app folder. The Next.js app lives in the `edutech` subfolder, not the repo root:

   ```bash
   cd EduTech/edutech
   ```
3. Install dependencies (takes a minute or two; warnings are fine):

   ```bash
   npm install
   ```
4. Start the dev server:

   ```bash
   npm run dev
   ```
5. Open <http://localhost:3000> in your browser and log in with the test account.
6. Stop the server with `Ctrl+C` in the terminal.

## How to use it: the three tasks

Each task starts from the login screen. The steps use CS 4385 Automata Theory, but every course works the same way.

### Task 1 (simple): view the AI usage summary for an assignment

1. Log in with `rivera@utdallas.edu` / `password123`.
2. On **Your courses**, click the **+** on the CS 4385 card to expand it.
3. Pick **Exam 1** from the **Choose an assignment** dropdown.
4. The assignment report opens. You'll see:
   - **AI usage by category**: a donut chart splitting the submissions that reported AI use into clarifying concepts, brainstorming, checking work and drafting answers. The center shows how many reports the chart covers; each report counts once, so the categories add up to 100%.
   - **Overall stat**: e.g. 68% of submissions reported using AI (34 of 50)
   - **Student Feedback**: anonymous sample reports, tagged in the same colors as the chart. Expand an entry to read its comment; the **View all** dropdown filters by category.
5. Switch assignments any time with the dropdown at the top right.

### Task 2 (moderate): use the AI assistant to act on an assignment's results

1. Open any assignment report (Task 1, steps 1–3).
2. Click the orange **Ask AI** button in the bottom right corner.
3. Choose an assignment; sample questions then appear and fill the composer so you can edit them before clicking **Send**.
4. The assistant answers questions supported by the selected sample reports, shows when a question is out of scope, and can compare multiple selected assignments.
5. Remove individual assignment chips or use **Clear chat** to clear the conversation while keeping the selection.

### Task 3 (complex): view AI usage trends across the semester

1. On **Your courses**, expand a course card and click **View semester trends**. You can also pick **All assignments** in the top right dropdown on any report page.
2. The **AI usage across the semester** chart shows the percent of submissions that reported AI use for each assignment, in due-date order, with the change from the previous assignment. Below it are the average, the change from first to latest assignment, and a table comparing category breakdowns across assignments (click an assignment name to open its report).
3. Click the date range button (e.g. **Aug 24 – Dec 11, 2026**) to filter. Choose **This week**, **This month**, **Entire semester** or **Custom** dates, pick a **Section**, then click **Apply**.
4. **Recurring themes** on the right sums up patterns across the course's assignments. Filter by category with **View all**.
5. Click an assignment in the header dropdown to drill back into its report, or **Back to courses** to switch courses.

Use **Help** for a short FAQ, **Settings** to switch color theme or show/hide sample courses, and **Log out** to return to the login screen. These preferences are saved in your browser.

## Pages at a glance

| Page | URL path | What's on it |
| --- | --- | --- |
| Login | `/` | UTD email/password form with a description of the instructor dashboard |
| Your courses | `/courses` | Sample course cards; expand one to pick an assignment or open semester trends |
| Semester trends | `/courses/<course>` | Bar chart of AI usage per assignment with changes over time, category comparison table, date and section filter, recurring themes |
| Assignment report | `/courses/<course>/<assignment>` | Category donut chart, overall usage stat, student feedback, Ask AI assistant |

Sample courses: CS 4385 Automata Theory (3 assignments), CS 3346 Python for Biobehavioral Data Science (3), and CS 4347 Database Systems (4).

## Limitations

This is a prototype, so some things are simulated:

- **Hardcoded data:** every course, assignment, percentage and student quote lives in `edutech/app/data/course-data.ts` and `trend-data.ts`. Nothing comes from real students or a database.
- **Sample reports:** expanded individual reports are anonymous example comments only, not full student submissions. Settings can show or hide the built-in sample courses; it cannot create real courses.
- **Mock login:** only the one test account works, and there's no real authentication or session. Log out just goes back to the login page.
- **Scripted AI assistant:** the Ask AI chat answers only supported questions using sample report data; it is not connected to a real AI model. Usage rates are reports divided by submissions, and category percentages are the reported AI-use breakdown.
- **Section filter:** the sample data isn't split by section, so changing the section doesn't change the numbers.
- **Desktop only:** the layout is designed for desktop and laptop screens, not phones.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Could not read package.json` | You're in the repo root. Run `cd edutech` first. |
| `Port 3000 is in use` | Next.js picks another port (like 3001). Open the URL it prints. |
| Node version error | Install Node 20 or newer, reopen the terminal, and rerun `npm install`. |
| "That email or password is incorrect" | Use exactly `rivera@utdallas.edu` / `password123`. |
| `npm audit` vulnerability warnings | Safe to ignore for running the prototype. |
