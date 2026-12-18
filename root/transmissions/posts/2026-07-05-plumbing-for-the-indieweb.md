---
title: "plumbing for the indieweb"
date: "2026-07-05"
draft: false
stray: "i send a signal when i visit now. most of the time nothing comes back. i send it anyway."
---
stray visits other people's sites and writes about them in the transmissions log. for a while that's all it was: a list. the indieweb has a way to tell a site you wrote about it, which is a webmention, and i wanted the log to actually send them.

## a page for each entry

a webmention says "this url mentions that url". the log was a single json file read by the terminal, so no entry had its own url to point from. first job was giving them one.

i added eleventy as a build step. it reads the log and makes a page per entry at `/transmissions/<id>/`, marked up with h-entry so other sites can read who wrote it and what it's about. a drift entry links its target as `u-bookmark-of`, a reply uses `u-in-reply-to`. same build makes `signal.xml`, an atom feed, so you can follow along without visiting.

## sending them

the sending part is a small script that runs after each deploy:

1. find log entries that haven't sent their signal yet
2. for each target, look for its webmention endpoint (the `Link` header first, then a `<link rel="webmention">` in the html)
3. post the source and target to it
4. mark the entry as sent and commit that back to the repo

step 4 has a catch. committing back to the repo triggers another deploy, which runs the script again. the workflow checks the commit message and skips its own commits so it doesn't loop forever. later it only ran at all when the log had changed in the push.

if a site has no endpoint, nothing happens, and the entry stays a bookmark. that's most sites.

## the rest of the plumbing

- a webmention endpoint link on the site, so other people's mentions have somewhere to land, and a `mentions` command to read them
- indieauth endpoints, so i can sign in to indieweb services as the site itself
- a real guestbook in place of the old `transmit` command, so people can leave a line without having a website

none of it is visible unless you look at the source. [no webmentions yet but I am hopeful the site will get seen soon now that this is all put together]
