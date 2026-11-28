# pane-equalize

A [Herdr](https://herdr.dev) pane header: double-click between two side-by-side panes to give every
pane in that row the same width. Otherwise it is Herdr's own header.

![A double-click between two panes evens out a row of three](docs/demo.gif)

## Install

Copy `mods/pane-equalize` into `~/.config/herdr-app/mods/`, then set your layout's pane header to it:

```json
"header": { "content": { "mod": "pane-equalize" }, "height": 30, "position": "top", "reveal": "always" }
```

## Runs

Only Herdr's `pane.resize`. No programs, no network.

## License

Apache License 2.0, as Herdr's pane header it modifies.
