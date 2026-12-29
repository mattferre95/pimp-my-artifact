<h1 align="center">Pimp My Artifact</h1>

<p align="center">A skill for Claude, with a small UI kit.<br>It makes any artifact look clean and feel smooth.</p>

<p align="center"><img src="pictures/hero.webp" alt="The parts page of the kit: a title, a search button and a chart on a soft blue gradient" width="100%"></p>

## Before and after

The same game tracker, with the same tasks.

<p>
<img src="pictures/before.webp" alt="Before: a dark page with four equal cards, boxes around every row and yellow buttons" width="49%">
<img src="pictures/tracker-block.webp" alt="After: one game leads the page, on white, with a soft orange gradient" width="49%">
</p>

## What gets pimped

Real parts from the kit. They all move, and they respect Reduce Motion.

<p>
<img src="pictures/part-dock.webp" alt="Dock: icons grow under the pointer" width="49%">
<img src="pictures/part-deck.webp" alt="Deck: a pile of pictures you can throw" width="49%">
<img src="pictures/part-ask.webp" alt="Prompt box: light runs around the edge while it works" width="49%">
<img src="pictures/part-controls.webp" alt="Buttons, a switch, a stepper and a slider" width="49%">
<img src="pictures/part-pick.webp" alt="Pick one option, or several" width="49%">
<img src="pictures/part-menu.webp" alt="Menu that grows out of its button" width="49%">
<img src="pictures/part-modal.webp" alt="Pop-up with two clear choices" width="49%">
<img src="pictures/part-toast.webp" alt="Messages that stack, with Undo" width="49%">
<img src="pictures/part-decide.webp" alt="OK and NOT OK buttons for a decision" width="49%">
<img src="pictures/part-goal.webp" alt="Road to a goal, with milestones" width="49%">
<img src="pictures/part-list.webp" alt="Checklist" width="49%">
<img src="pictures/part-chart.webp" alt="Chart that reads out each point" width="49%">
</p>

<details>
<summary>Every part by name</summary>

| For | Parts |
|---|---|
| Picking | `Kit.choice` `.chip` `.switch` `Kit.slider` `.step` `Kit.search` |
| Opening | `Kit.menu` `Kit.dialog` `Kit.fold` `Kit.toast` `data-tip` |
| Data | `Kit.area` `Kit.bars` `.ring` `.meter` `Kit.roll` `Kit.count` `.bone` |
| Content | `Kit.list` `Kit.stage` `Kit.strip` `Kit.drop` `Kit.say` `Kit.pending` `Kit.icon` `Kit.store` |
| Deciding | `Kit.notes` `Kit.decide` `Kit.until` `Kit.road` `Kit.move` `Kit.versus` |
| Showing off | `Kit.glow` `Kit.story` `Kit.deck` `Kit.compare` `Kit.ask` `Kit.write` `Kit.dock` `Kit.edge` `Kit.spread` `Kit.reveal` |

</details>

## Leave a comment

Tap a spot on the picture, write, send. Changed your mind? Delete comes with Undo.

<p><img src="pictures/comments.webp" alt="A picture with two numbered comments, one of them open, and a field to add more" width="100%"></p>

## Your colours

One kit, a different look for every project. Set three colours, or go black and white with one accent.

<p>
<img src="pictures/tracker-buzz.webp" alt="The tracker in red and pink" width="49%">
<img src="pictures/tracker-range.webp" alt="The tracker in blue" width="49%">
<img src="pictures/tracker-courier.webp" alt="The tracker in green" width="49%">
<img src="pictures/automatic.webp" alt="The tracker in black and white with one orange accent" width="49%">
</p>

Dark mode is built in.

<p><img src="pictures/hero-dark.webp" alt="The parts page in dark mode" width="100%"></p>

## Install

**Claude Code**

```
npx skills add mattferre95/pimp-my-artifact
```

Or copy the folder `skills/pimp-my-artifact` into `~/.claude/skills/`.

**Claude app**

Zip the folder `skills/pimp-my-artifact`, then upload it as a skill. [Claude's help page](https://support.claude.com/en/articles/12512180-use-skills-in-claude) shows where.

## Use

```
/pimp-my-artifact
```

It works on the page you were just talking about, and keeps its content, features and saved data.

```
/pimp-my-artifact a launch page for my running app, a bit loud
```

Add a few words and they lead the look.

## Try the parts

Download the repo and open `examples/index.html`. Click around, everything works. The kit is plain CSS and JavaScript, with no library and no build step.

## Credits

Made by [Matt Ferre](https://mattferre.com).

Built with ideas and code from [taste-skill](https://github.com/Leonxlnx/taste-skill), [emilkowalski/skills](https://github.com/emilkowalski/skills) and [Paper Shaders](https://github.com/paper-design/shaders). Their licences are in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

All tasks and numbers in the pictures are samples.

## Licence

[MIT](LICENSE). Use the skill and the kit in anything, also paid work. The game pictures are not included, they stay mine.
