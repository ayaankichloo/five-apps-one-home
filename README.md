# Wyrd Home: five apps, one home

Live link: https://five-apps-one-home-one.vercel.app/

One small app for Projects, Clients, Finance, Hiring and Sales. All five use one design system, so they feel like one product. The data is made up and lives in `data.js`. "Today" is fixed at 20 Nov 2026, the same as Part 1.

## Menu and the "two apps" view
A sidebar has Home, the five areas and the Design system page. The **View as** switch shows what it looks like for a person who uses only two areas. Choose **Editor** and only Projects and Clients appear, on the menu and on Home. If an editor opens a page they cannot see, they go back to Home.

## Home: what needs me today
One card for each area, with a count and three examples. "Needs attention" means:
- **Projects:** late or blocked
- **Clients:** waiting for our reply
- **Finance:** overdue, or still a draft (a draft means we have not sent it, so money is stuck on our side)
- **Hiring:** waiting on us
- **Sales:** waiting on us, with the next step due today or earlier

## Client page: before the call
Open any client from Clients. From top to bottom:
1. A red alert if they are waiting for our reply
2. The last thing they said (first on the page, so no scrolling)
3. Open jobs, unpaid invoices and deals in progress
4. **Waiting on the client** and **Waiting on us**, with items from Projects, Finance, Sales and Hiring

Every item has a `waiting` field ("client" or "us"). It fills these two columns. The Projects, Finance, Sales and Hiring tables also show it, so it is clear everywhere who must act next.

## Design system
The Design system page shows the colours, 4 text sizes, the spacing steps (4 to 32 px) and 8 components: button, input, status tag, table row, card, tabs, empty state and alert. Every screen uses only these.

## On a phone
The menu becomes a grid, so every option is visible. Tables become stacked rows, so nothing scrolls sideways.

## One limit
On a phone, the two waiting columns on the client page start below the first screen.

## Run it
Run `python -m http.server 8000`, then open http://localhost:8000.

## How I built it and used AI
I built it in six stages: data, rules, Home, lists, client page, then roles and design system. I ran each stage before I committed it. I used Claude to plan the stages, write the code and explain it. I decided that a draft invoice needs attention, and I checked the other rules. While testing, I noticed that the `waiting` field was not shown in the tables, that the phone layout scrolled sideways, and that the card headings were too small. I asked for those fixes.
