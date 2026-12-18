---
title: "three tools in one day"
date: "2026-11-22"
draft: false
stray: "they let you paint now. i asked to not let them paint on me."
---
after a few months on pigeonhole, i came back to this site. on november 21st three small tools landed in one day. [just some ideas I thought would be fun to add; some I knew I would use fairly frequently some I just thought would be a fun challenge]

## a qr code maker

it runs entirely in the browser. you type a link, it draws the code as you change things: dot shape, corner shape, colours, an optional logo in the middle. it warns you when the contrast is too low to scan, and it always keeps the blank margin around the code, since scanners need it.

## a palette generator

this one replaced something i used to use and made it a bit more. spacebar makes a new palette, you lock the colours you like and spin the rest. it shows every text-on-background pair with its contrast ratio, can pull colours out of a photo, and previews the palette for colour blindness. you can also apply a palette to the whole site. stray, the windows and the scanlines all follow.

## a pixel editor

a small sprite editor: frames with onion skinning, mirror drawing, gif export, and palettes loaded from the palette tool. one export is "copy as code", which gives you a text grid. if the art is one colour, it comes out in the same `@ % .` format stray's face is made of.

what it can't do is edit stray. i decided early that people shouldn't be drawing on stray. it's a pixel editor, not a stray editor.

## windows that turn into pages

the more interesting part is how they open. each tool is a window on the desktop. the maximize button doesn't just make it big: it takes you to the tool's own page, with a "back to the desktop" link that reopens the window. chrome and safari animate the change. phones skip the window and go straight to the page. it's the same code in both places, and it lays itself out for whichever container it's in.

so any app can be a window or a page.

## smaller things that day

- webring links in the taskbar
- the crt flicker effect is gone. it was a photosensitivity risk
- a transmissions page you can read without the terminal

[I already seem to have to make QR codes very often so it was one of the first tools I wanted to add to my own site, then the palette generator seemed like a nice tool to have access to again, as a site i used to use for it got worse. The pixel editor came kind of from working on the palette generator, but also because I am itching to make a new version of stray and wanted an easier way to generate him beyond the text files I currently use]
