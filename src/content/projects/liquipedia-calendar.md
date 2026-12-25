---
title: Liquipedia Calendar
order: 4
summary: esports matches
question: When does your favorite player play next?
fields: [Go, Google Cloud, Memcached]
github: https://github.com/Napolitain/liquipedia-calendar
---

I wanted the matches of my favorite players in my own calendar. You choose a game and players, get a link,
and subscribe to it from Google Calendar, Apple Calendar or Outlook.

The server reads the match pages of Liquipedia and turns them into calendar events. A cache keeps answers
fast and avoids sending Liquipedia too many requests. I first wrote it in Python, then again in Go.
