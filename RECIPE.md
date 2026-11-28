# pane-equalize

Herdr's pane header, plus: double-click the gap between two side-by-side headers to give every pane
in that row the same width.

![pane-equalize](preview.png)

## What you see

- The same 30px header as Herdr's shipped `pane` mod: icon, name, folder, agent status, and split,
  zoom and close buttons on hover. No new controls.

## How it behaves

- Double-click within 6px of the gap between two headers at the same height in the same tab: every
  pane in that row gets the row's total width divided by the pane count.
- Moves one boundary at a time, 120ms apart, until each pane is within 1px, at most 12 moves.
- Other rows are unchanged. Other clicks act as in Herdr's header.

## Built from

- `mods/pane-equalize/`: `mod.clone` of the shipped `pane` mod (`main.js`, `mod.json`, its SVG
  icons), icon paths changed to `mods/pane-equalize/`.
- Layout: the tab block's `pane.header.content.mod` set to `"pane-equalize"`.
- On the header's root `h_flex`:
  - `.on_window_mouse_up("left", ...)`: each header stores its `e.bounds` in a module-level `Map` by
    pane id. On `e.click_count === 2`, the header whose right edge is within 6px left of the click,
    with the next header's left edge within 6px right of it, takes the row: this tab's `panes()`
    whose stored `y` is within 2px, sorted by `x`.
  - `.on_size_change(...)`: stores each header's width in another `Map`.
- Each step: take the first pane off the even width by more than 1px; widen it with
  `pane.resize {direction: "right", pane, px}` or narrow it with `pane.resize {direction: "left",
  pane: <next>, px}`, `px` divided by `settings().zoom`; then `cx.timer.after(120, ...)` and repeat.

## Watch out

- `pane.resize` acts as a drag: panes split together beyond a boundary all resize with it. Move one
  boundary, read the new widths, then the next.
- The API has no pane positions; headers learn their boxes from mouse events. Every header gets every
  mouse-up, so the first click of the double-click records them all.
- Event and `on_size_change` sizes are window px; `pane.resize` takes layout px.
- Shipped mods are read-only: use `mod.clone`.

## Done when

- `herdr-app check mods/pane-equalize` passes.
- The headers look and act as Herdr's shipped ones.
- Two uneven panes split right become equal on one double-click on their gap.
- Three panes (the right one split again) become equal on one double-click on either gap.
