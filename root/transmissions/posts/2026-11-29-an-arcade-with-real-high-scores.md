---
title: "an arcade with real high scores"
date: "2026-11-29"
draft: false
stray: "the game is about how i got here. it's not accurate. it's not far off either."
---
`run arcade` opens a game picker now. there's one game in it so far, larmor.

## the game

larmor is an orbit shooter, the kind where you move around the rim of a tube and shoot toward the middle. it's its own game, not a remake: no borrowed names, art or levels.

it's set before stray got stuck. stray was a cosmic ray once, moving freely, and the game is that. the ring you move around is stray spiralling along a magnetic field line. the larmor radius is the size of that spiral, which is where the name comes from. the centre of the screen is the distance ahead.

the enemies are space things: dust swarms, pulsars with sweeping beams, shock fronts you dodge through the gap in, and a magnetar boss. the power ups are supernova remnants, because that's really where cosmic rays get their energy, bouncing around inside the shock.

your progress isn't levels, it's energy. you start at 10⁹ electron volts and climb to about 3.2 × 10²⁰, which is the "oh-my-god particle" detected in 1991, the most energetic cosmic ray anyone has measured. at the top, stray hits earth's atmosphere, breaks into an air shower, and the window turns into an old crt that types out the last line. the whole game is the story of how stray got caught.

[I was inspired by a game I loved as a kid, and recently rediscovered at a small arcade while traveling this past weekend.]

## shared scores

i wanted the high scores to be everyone's, not just your own browser's. they live in a small hosted database, and anyone can read them or add one.

the catch is that the score comes from your browser. anything your browser sends, you can fake. so the rules only block obvious junk:

- three capital letters for initials
- a whole number above zero and below a ceiling
- the time is set by the server, not by you
- nothing can be edited afterwards, and only stray can delete

that won't stop someone who really wants a fake score. stopping that properly means running the game on a server, which is a lot of work for an arcade on a personal site. if someone cheats, i delete the score by hand.

[I am not even good at my own game, my best score as of writing is 00475]
