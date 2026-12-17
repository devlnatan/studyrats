# StudyRats
#### Video Demo: https://youtu.be/o8fbF7J1sSg
#### Live demo: https://devlnatan.github.io/studyrats/
#### Description:

StudyRats is a social network for students that works the way workout apps such as Hevy and Gymrats work for people who go to the gym. Instead of logging sets and reps, students log study sessions. Every session is timed with a Pomodoro timer, posted to a feed, and counted in rankings, streaks and group goals. The idea came from a simple observation: it is much easier to keep going to the gym when your friends can see that you went, and I wanted that same social pressure, in a friendly way, for studying. The interface is in Brazilian Portuguese, because my first users are classmates in Feira de Santana, Brazil, while all of the code is written in English.

The project is a web application built with Python and Flask on the back end, SQLite as the database, and plain JavaScript, HTML and CSS on the front end. There are no front-end frameworks and no build step. You run it with `flask run` and open the page in a browser.

## Features

- **Accounts.** Anyone can create an account with a username and password. Passwords are never stored in plain text: they are hashed with Werkzeug's `generate_password_hash`, and the login is kept in Flask's signed session cookie. After choosing a password, the new user builds a pixel-art avatar (skin, hair, hair color, shirt and accessory). Users can later edit their name, course, bio and avatar, change their password, and make their profile private, so that only followers can see their sessions.
- **Study room and Pomodoro.** The heart of the app is the study room: a pixel-art library drawn on a `<canvas>`, where every student who is studying right now sits at a desk as their avatar. A student picks a subject, the focus length, the break length and the number of cycles, and starts the timer. While the timer runs, the browser sends a "heartbeat" to the server every 20 seconds with the current status (focus or break). The server keeps this in a `presence` table, and anyone who has sent a heartbeat in the last 90 seconds is drawn in the room. When the cycles end, the student rates their focus from one to five stars, writes a short note, and the session is saved and published. A "presentation mode" runs the clock 60 times faster for demos.
- **Feed.** The feed shows the sessions of people you follow, or everyone in the Discover tab. Sessions can be liked and commented on, and authors can delete their own sessions and comments. A search box finds people by name, username or course.
- **Rankings.** Students are ranked by hours of focus today, this week, this month or this year, either against everyone, against the people they follow, or inside one of their groups.
- **Groups.** Anyone can create a study group with a weekly goal in hours. Each group page shows progress toward the goal, an internal ranking and the members' recent sessions.
- **Profiles.** A profile shows the current streak of consecutive study days, the hours of the week, month and total, a bar chart of the last seven days, a six-month heatmap similar to GitHub's contribution graph, and a level that grows with total hours.
- **Notifications.** Users are notified when someone follows them, likes their session or comments on it.
- **Pro plan (simulated).** A paid plan is simulated, with no real payment, to show how the product could make money. Pro unlocks a detailed analysis (time per subject and the best hour of the day to study), a mind map editor whose nodes can be dragged around and which is saved to the database, and a generator that draws a 1080 × 1920 PNG summary of a day, week, month or year, ready to post on Instagram stories.
- **Moderation and admin.** Any user can report a session. The administrator account has a dashboard with platform metrics (users, Pro subscribers, simulated monthly revenue, sessions today and a chart of hours studied over 14 days). From there, it can give or remove Pro, suspend or reactivate users, and remove or dismiss reported posts. Suspended users cannot log in and disappear from the feed and rankings.

## Files

- `app.py` holds the whole back end. It creates the database schema the first time it runs and seeds it with an admin account, a regular demo account, five demo students with a year of generated study history, groups, comments and one pending report, so that the app feels alive from the start. It then exposes a small JSON API: `/api/register`, `/api/login` and `/api/logout` for accounts, `/api/state` which returns everything the logged-in user is allowed to see, and one route for each action (follow, like, comment, save or delete a session, report, presence, profile, password, groups, Pro, mind map, notifications and the admin actions). Every route that changes data validates its input on the server and checks that the user is allowed to do it.
- `templates/index.html` is the single page that loads the stylesheet and the script.
- `static/app.js` is the front end. It fetches `/api/state`, keeps it in memory, and renders each screen (login, feed, study room, ranking, groups, notifications, profile, tools and admin) from that state. It also draws the pixel avatars and the study room on canvas, runs the Pomodoro timer, the mind map and the PNG generator.
- `static/styles.css` holds every style, including light and dark themes through the CSS `light-dark()` function, and a mobile layout where the sidebar becomes a bottom navigation bar.
- The Outfit, Inter and Silkscreen fonts are loaded from Google Fonts.
- `requirements.txt` lists Flask, the only dependency.
- `index.html` and `static/mock.js` power the GitHub Pages demo. GitHub Pages cannot run Python, so in that version `mock.js` answers the same API calls inside the browser and keeps the data in `localStorage`. The front end is exactly the same file, `static/app.js`, which simply talks to the mock instead of Flask.

## Design choices

I first built StudyRats as a single HTML file that kept everything in the browser's localStorage. It worked as a prototype, but each person only saw their own data, so it was not really a social network. Moving to Flask and SQLite made the data shared: one person's session shows up in their friends' feeds and in the same rankings.

I debated rendering every page on the server with Jinja templates, as in CS50 Finance, or sending JSON to a JavaScript front end. I chose JSON because the study room and the timer need to keep running while the student moves between screens, and a full page reload would stop the timer. To keep the front end simple, a single `/api/state` request returns everything the screens need, and every action reloads it. For the number of users a study group has, this is fast and avoids a lot of code that would keep many small pieces of state in sync.

Presence uses short polling instead of WebSockets. Studying is slow, so a 20-second update is more than enough, and polling works on any host without extra infrastructure.

The rankings, streaks and charts are calculated in the browser from the list of sessions, while privacy rules are enforced on the server: private sessions of people you do not follow are never sent.

## Running

```
pip install -r requirements.txt
flask run
```

The database `studyrats.db` is created on the first run. Demo accounts: `luciano` / `studyrats123` and the administrator `admin` / `admin123`. Deleting `studyrats.db` resets everything.

Parts of this project were built with help from Claude (Anthropic), as allowed by the CS50 final project policy, and this is cited at the top of each code file.
