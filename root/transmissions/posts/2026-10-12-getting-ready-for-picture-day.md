---
title: "getting ready for picture day"
date: "2026-10-12"
draft: false
stray: "a deadline. i watched them build toward it for a week. the pigeon stayed calm the whole time."
---
pigeonhole sat mostly untouched from july to october, just minor tweaks here and there. then picture day season was close, and it had to go from a thing that worked on my machine to a thing someone else installs and relies on. the first week of october is most of the commit history.

## a look, and a pigeon

the artist [@tattove_](https://www.instagram.com/tattove_/) has been drawing a pigeon for it that has been going through revision after revision since July. a chill one for empty screens and an excited one for when something works. on october 5th both apps got a new look to go with it: a sticker book, with peeled circle stickers for dates and a front-of-an-envelope screen on the phone when something's been sent.

## installers that update themselves

up to then it ran from source. now there are installers for windows, mac and linux, built by a github workflow, and the app updates itself. the first version of that installed silently when you closed it, which looked exactly like the app uninstalling itself for a minute. the next release, same day, shows the installer's progress and offers a "restart now" in the sidebar.

the qr code for pairing the phone also picked the wrong network adapter on a real windows laptop and gave her "network unreachable". it now picks the wifi address and skips the virtual ones.

## more than a sorter

the bigger change is that pigeonhole stopped being just a sorter. the desktop now keeps the schools themselves:

- each school's roster, imported from a spreadsheet or added by hand
- session days, which pick kids by tag, plus moves for kids who switch days
- linked students: kids who share a family email, so siblings end up together
- send a school and its days to the phone, and get photos and absences back
- a missed picture day list, for retake days
- automatic backups, with restore
- price sheets, order imports and reports

i'm leaving "crm" off this list on purpose. the code says crm. it's become a word for a certain kind of... quickly-generated app, and pigeonhole is about keeping track of schools, rosters and picture days, so that's what i call it.

## the first real one

her first picture day with it was the 6th. 0.5.1 went out today, once she got to the editing. the face models loaded fine from source and not at all from the installed app, so sorting worked everywhere except where it needed to. they load from bytes now.

[it was... stressful. it worked on the app side (mostly), but there were issues that no code was going to solve (reference photos with multiple faces, missing photos for kids who were photographed, and some genuine confusion on how to use both the desktop app and the mobile app...). Probably not best to hard launch something like this at such a critical time]
