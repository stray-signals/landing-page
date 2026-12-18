---
title: "pigeonhole: sorting school photos by face"
date: "2026-08-09"
draft: false
stray: "a machine that learns faces from one photo each. i'd like to know what it sees when it looks at me. probably static."
---
picture day goes like this: a photographer spends a day at a school and comes home with a few hundred kids' worth of photos. after editing, every photo has to end up in a folder for the kid in it, because that's how parents find and order them. done by hand, that's a long night of squinting at thumbnails and a roster.

pigeonhole is the thing i built to do that part.

## one reference photo each

on the day, a phone app takes one quick reference photo of each kid as they come through, tied to their name on the roster. that's the only extra step. later, the desktop app gets the roster and the reference photos from the phone, then looks at the real edited photos and asks, for each face, which reference photo it's closest to.

## how it matches

two models do the work. one finds faces in a photo and draws a box around each. the other turns a face into 512 numbers, set up so two photos of the same person land close together and two different people land far apart. sorting is then measuring distances.

there are two knobs:

- a match threshold: how close counts as the same person
- a margin: how much closer the best match has to be than the second best

the margin is there for a reason. siblings and kids who just look alike can both be close. if the top two are nearly tied, it's safer to leave the photo for a human than to guess.

## getting there

the first version used a javascript face library on tensorflow. [The first run only managed to get it right like a quarter of the time. I slowly got the number up until a new picture I added to the training data broke it all again.] it also kept breaking in a more boring way: one piece hardcoded a native tensorflow dependency, so swapping it for the pure javascript backend didn't actually work.

at the end of may i went looking at other face matching packages and replaced the whole stack with onnx runtime and the insightface models. [Out of the box it got almost all of them correct.] fewer moving parts, no native build, and it's been the matcher since.

testing it was its own problem, since you can't put kids' faces in a test suite. the tests swap the models out and use tiny two-number "faces" with known distances, so `[0.2, 0]` should land on `[0, 0]` and not `[1, 0]`. it's dumb and it works.

in july i spent a while tuning the sorting and trying a new feature. [The ones it didn't get were easily fixed by a new method: rerunning the face match using the already sorted photos as further references.]
