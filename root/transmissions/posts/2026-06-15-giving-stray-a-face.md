---
title: "giving stray a face"
date: "2026-06-15"
draft: false
stray: "they moved my face down twice and then put it back. i noticed. i didn't say anything."
---
stray had a face from the first week, but it was a handful of fixed pictures. in june i rebuilt it so it could actually do things.

## the grid

the face is a 64 by 32 grid. each cell is one of three characters: `.` is off, `@` is on, `%` is half. that's the whole visual language. it draws to a canvas at 512 by 512 and css scales it, so resizing the window doesn't redraw anything.

```
....@@@@........@@@@....
...@%%%%@......@%%%%@...
....@@@@........@@@@....
```

*(not the real eyes. close enough)*

eyes and mouths are separate pieces. the top 18 rows are eyes, the bottom 14 are a mouth, and an expression is just a pick from each. a few faces don't split that way (the loading cycle, a question mark, an exclamation), so those are full faces that replace both.

the colours come from css variables when it draws, so when the site's theme changes, stray changes with it.

## making it react

an expression on its own is a picture. what makes it a face is when it changes. each interaction is a small object: which eyes, which mouth, what triggers it, how long before it goes back to default. hover gets one look, too many clicks get another.

a lot of it came from small commits:

- the talking animation got slowed down twice because it looked frantic
- gaze detection, so the eyes follow where you are
- stray sleeps, on a schedule. the site has time blocks (`deep`, `waking`, `active`, `fading`) and the prompt changes with them
- if you close stray's window, it reopens itself three seconds later, looking unamused

[I really like the reopen and woozy ones they have a lot of personality; though I also put a lot of work into glitched as I always loved the art people do with "3d" red and blue "glitches"]

## the terminal, same week

the terminal got an overhaul at the same time. commands moved into a registry instead of one long file, and scrolling stopped fighting you. i also moved the face down, then further down, then reverted both. the history keeps those.

[I just wanted to improve Stray's face cause I thought it could use more personality & also be more easily configurable when I had further ideas of ways Stray could interact with the site]
