# pane-equalize

A mod for the [Herdr](https://herdr.dev) desktop app. Double-click the boundary between two
side-by-side panes and every pane in that row becomes the same width.

![A double-click between two panes evens out a row of three](docs/demo.gif)

It is Herdr's own pane header with this one addition, so the header looks and works as before: the
program's icon, the name, the folder, the agent's status, and the split, zoom and close buttons.

## Install

Copy `mods/pane-equalize` into `~/.config/herdr-app/mods/` and check it:

```sh
herdr-app check ~/.config/herdr-app/mods/pane-equalize
```

Then point your layout's pane header at it. In your own layout (a clone of `main`, for example), find
the tab block's `pane.header` and set its mod:

```json
"header": { "content": { "mod": "pane-equalize" }, "height": 30, "position": "top", "reveal": "always" }
```

Herdr's shipped layouts are read-only; clone one first with
`herdr-app do layout.clone '{"name":"main","as":"my-layout"}'`.

## Use

Double-click in the gap between the headers of two panes that sit side by side. Every pane in that
row, left to right, gets an equal share of the row's width. Panes stacked above or below are left
alone.

## What it runs

Only Herdr's own `pane.resize` command. No programs, no files, no network.

## License

Apache License 2.0. `mods/pane-equalize` is a modified copy of the pane header that ships with
[herdr-app](https://github.com/herdrdev/herdr-app) (`mods/pane/`), under the same license; the
change is noted at the top of `main.js`.
