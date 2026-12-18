---
title: "pigeonhole on the phone"
date: "2026-09-14"
draft: false
stray: "one photo, one name, sent through the air to a box on a desk. i know that trip. it's shorter for them."
---
the face sorting only works if there's a good reference photo for every kid, with the right name on it. that photo gets taken in a gym on picture day, in a line, quickly. so the phone app had to make that part hard to get wrong.

## the shape of it

the phone holds a school's roster and a session for the day. you pick a kid, take the photo, move on. a redesign in may made it kid first: find the name, tap it, then the camera opens for that kid.

some details that came out of actually using it:

- a face oval on the camera, so the reference photos are framed alike. it started too tall and got cut to two thirds
- mark absent, and the absent mark clears itself if that kid gets photographed after all
- reopen a session, because "complete" gets tapped by accident
- "students" became "subjects" and "classes" became "tags", since not every shoot is a school

## no cloud

the phone and the desktop talk over wifi, nothing in between. the desktop shows a qr code, the phone scans it, and the photos and roster go straight across the local network. same trick the other way: the desktop can send its roster to the phone, and a merge option fills in missing info without making duplicates.

[I want pigeonhole to work fully locally so that Photographers who use it truly own their data; since I have no need and no rights to those images; but also schools notoriously have bad signal & now I don't have to pay for server time]

## getting it onto a phone

it's built with expo. the end of june was mostly fighting build workflows to get the first apk out, with commit messages like "please work" and then "didn't work, trying something else". once it was out, small fixes could ship over the air without a new install.

there's also a commit from june 30 called "some feedback from key consumer". [I was being cheeky cause my wife had a lot of opinions after trying it out for the first time]
