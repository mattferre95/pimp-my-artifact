---
name: "pimp-my-artifact"
description: "Use when someone types /pimp-my-artifact, with or without a rough summary, or when making or restyling any artifact page, calendar, board, dashboard, tracker or tool. Makes it look clean and feel smooth."
---

# Pimp My Artifact

Makes any artifact look clean and feel smooth: a set of ready parts, motion and taste rules.

## The point: it looks clean
Whatever the page is for, a calendar, a review board, a launch page or a tool, it has to look clean. This rule beats every other one here. A part, an effect or a number that makes the page busier stays out.

Before showing any page, look at it at phone and desktop size and check:
1. One thing leads the first screen. Everything else is smaller and quieter.
2. Lots of empty space, the same gaps everywhere, everything on shared lines.
3. One font, about four text sizes, one accent colour.
4. No box inside a box, and no border where space already separates.
5. Few words. Every label, icon and line that nobody would miss is gone.
6. Extra detail is one tap away, not on the page.
7. Full is as clean as empty: test it with long names and lots of items.

If one fails, take something away before you add anything.

## Two ways in
Someone types `/pimp-my-artifact`, with or without a rough summary after it. Don't answer with questions: pick the likeliest reading, build it, then say in one line what you chose.

**With a summary** ("/pimp-my-artifact a launch page for my running app, a bit loud"). The summary wins over every default here. Fill the gaps from the conversation and the project's files. If it says nothing about colour, use the project's own colours as a gradient, or one of the four below.

**Nothing after it: automatic.**
1. What to work on: the artifact this conversation was last about. Improve it in place, at the same link, and keep all its content, features and saved data. If there is none, make the page the conversation most needs.
2. Look: black and white, minimal, one small accent. With the kit: `data-look="plain"` on `<html>` and `--accent` in `:root`.
3. Accent: one colour taken from what you already know, such as the project's logo, its main picture or its subject. It must stand out on white (contrast 3:1 or more), so darken yellows and pale tones. Nothing to go on? Use #2f6bff.
4. The accent appears only in progress, ticks, switches, charts and focus rings. Headings, text and buttons stay black or white. No gradients, no glow.

A page that already has its own brand (logo, colours, fonts) keeps all three, also in automatic mode. Clean up its order, spacing and motion instead. A playable game keeps its own look on its screens and only gets the feel: motion, spacing, buttons that respond.

What the person likes, from memory, their files or this conversation, wins over the defaults here.

## Changing a page that is already in use
- Read the whole page first, its data and its buttons too. List what must survive and check it again at the end.
- Keep the link, the saved data, its field names and every working button. Buttons that send, post or approve must do exactly what they did before.
- Find out what else writes the page, such as a script that refreshes it. Change that source too, or the next refresh undoes the work.

## Get the kit
It is in the `kit/` folder next to this file:
- `kit.css` and `kit.js`: the parts every page can use.
- `board.css` and `board.js`: extra parts for pages with something to decide or follow.
- `show.css` and `show.js`: showpieces, optional.
- `parts.txt`: how every part is used. `board.txt`: an example dashboard.

The folder is missing? Don't stop and don't mention it at length. Build by hand with "Without the kit" below.

## Steps
1. Read the project's brand notes and pictures. Settle the look as above.
2. Put `kit.css` and `kit.js` in the page: inline, or as the artifact's own files with a relative link. Never link to them on another site, artifact pages block that.
3. Set the look in `:root`: `--accent` for plain, or the gradient `--g1` strong, `--g2` middle, `--g3` light. Then font and ground.
4. Add `board.css` and `board.js` for a page with something to decide or follow. Add `show.css` and `show.js` only if the page uses a showpiece. Pick one or two that serve the page, never the whole set.
5. Build with the parts. `kit/parts.txt` shows every one at work.
   - Pick: `Kit.choice` (.seg), `.chip`, `.switch`, `Kit.slider`, `.step`, `Kit.search`
   - Open: `Kit.menu`, `Kit.dialog` (.modal, .sheet), `Kit.fold`, `Kit.toast`, `data-tip`
   - Data: `Kit.area`, `Kit.bars`, `.ring`, `.meter`, `Kit.roll` and `Kit.count`, `.bone` while loading
   - Content: `Kit.list` (.row), `Kit.stage`, `Kit.strip`, `Kit.drop`, `Kit.say`, `Kit.pending`, `Kit.icon`, `Kit.store`
   - Board: `Kit.notes` (comments on a picture: tap a spot, write, send), `Kit.decide` (OK / NOT OK), `Kit.until` (countdown), `Kit.road` (goal with milestones), `Kit.move` (glide between lists), `Kit.versus` (compare), `.wide` and `.tall` previews
   - Showpieces: `Kit.glow` (living gradient, one per page), `Kit.story` (picture that opens), `Kit.deck` (throw pictures), `Kit.compare`, `Kit.ask` + `Kit.write` (prompt box), `Kit.dock`, `Kit.edge` (light on panel edges), `Kit.spread` (dark mode), `Kit.reveal` (title)
6. Check at 390 px and 1280 px wide, with fast repeated clicks and with Reduce Motion on. Then reply with the link and one line on the look and accent you chose.

## Without the kit
Start from these values:
- Ground #fff, panels #f5f5f5, text #0a0a0a, quiet text #5f5f5f. Dark: #0a0a0a, #161616, #f5f5f5, #a3a3a3.
- Font: Geist from Google Fonts, then system-ui. Titles weight 600, letter-spacing -0.04em, line-height 1.08.
- Corners: 12px on controls, 24px on large panels. Controls at least 44px high, text fields 16px.
- Motion: `cubic-bezier(.23,1,.32,1)`. Press 140ms, small changes 220ms, moves 380ms, big scenes 650ms. A pressed button shrinks to 0.97.
- The mark behind a selected option slides to the new one. Items that stay in a list glide to their new place, new ones fade in, removed ones fade out.

## Gradients
For pages that want colour. Default: Tide.

| Name | `--g1` | `--g2` | `--g3` | Fits |
|---|---|---|---|---|
| Tide | #2f7bff | #3fd0e0 | #dcf58a | tools, data, anything general |
| Bloom | #ff5a4f | #ff8fb8 | #ffd9a8 | social, launch pages, people |
| Mint | #0fa77b | #7fe3a4 | #f3f5a6 | health, money, nature |
| Mono | #3a3f4b | #9aa1ae | #e2e5ea | documents, serious topics |

The gradient shows only in the light behind one moment, in progress, in switches and in charts. Text never sits in gradient colour.

## Taste rules
Look:
- White ground, near-black buttons and text, unless the project has its own look.
- One big picture carries the page, everything around it stays quiet. Real pictures beat things drawn by code.
- Use space and hairlines before cards and borders.
- Fades are soft and wide, never a hard edge.

Feel:
- Nothing snaps: selecting, switching, adding and removing all move smoothly. Respect Reduce Motion.
- A button that can't do anything yet is grey and disabled, then wakes up.
- Deleting is instant and comes with Undo, never a confirm question.
- Teach inside the thing. Don't open on a list of controls.

Words and content:
- The point and the next step are clear within three seconds.
- Tools open mid-task with a working example, and controls sit next to their result.
- Plain words. No badges, numbered eyebrows, routine arrows or slogans. Label sample data, never invent claims.

Some of these come from taste-skill (https://github.com/Leonxlnx/taste-skill, MIT) and emilkowalski/skills (https://github.com/emilkowalski/skills, MIT).

## Pages with something to decide or follow
- Order: what needs a decision now, what comes next, today's number and the goal, then deeper numbers folded away.
- Things glide to their new place when their state changes.
- A double tap never decides the next item too. If OK sends something out for real, wait until Undo has gone.
- A missing number shows as missing, never as 0.