# pane-equalize

A pane header like Herdr's own: the program's icon, the pane's name and folder, the agent's status,
and split, zoom and close buttons on hover. Double-clicking the gap between the headers of two
side-by-side panes makes every pane in that row the same width.

![pane-equalize](preview.png)

## What you see

- Each pane's header, 30px tall on top of the pane, exactly as Herdr's shipped `pane` header draws it:
  program icon (14px), name (medium weight, up to 260px), folder in the theme's `dim` color, a
  spinner while the agent is working, a `Needs you` chip when blocked, a dot when done, and the
  split right, split down, zoom and close buttons while the pointer is on the header.
- Nothing else: the mod adds no visible control.

## How it behaves

- A double-click within 6px of the gap between two headers that sit side by side (same height, same
  tab) evens out every pane in that row: each gets the row's total header width divided by the
  number of panes.
- The panes move one boundary at a time, about 120ms apart, until every pane is within 1px of the
  even width, at most 12 moves.
- Panes in other rows, and the agent status display, are unaffected.
- Every other click does what Herdr's header does: a click focuses the pane, the buttons split, zoom
  and close it.

## Built from

- `mods/pane-equalize/`: a `mod.clone` of the shipped `pane` mod (`main.js`, `mod.json`, the icons
  `close.svg`, `split-down.svg`, `split-right.svg`, `zoom.svg`, `unzoom.svg`), with the icon paths
  pointing at `mods/pane-equalize/`.
- Used as a layout's pane header: the tab block's `pane.header.content.mod` set to `"pane-equalize"`.
- Added to the header's root `h_flex`:
  - `.on_window_mouse_up("left", (e, cx) => ...)`: every header records its own `e.bounds` (window
    px) in a module-level `Map` by pane id, so all copies see every header's box. On
    `e.click_count === 2`, the header whose right edge is within 6px left of the click, with the next
    header's left edge within 6px right of it, takes the row: this tab's panes (`panes()`) whose
    recorded boxes have the same `y` (within 2px), sorted by `x`.
  - `.on_size_change((size) => ...)`: each header's current width, in another module-level `Map`.
- Evening out: find the first pane, left to right, whose width is off the even width by more than
  1px; run `pane.resize {direction: "right", pane: <it>, px}` to widen it or
  `pane.resize {direction: "left", pane: <the next one>, px}` to narrow it, `px` divided by
  `settings().zoom`; then `cx.timer.after(120, ...)` and look again with the new widths.
- `herdr` functions: `panes`, `props`, `run`, `settings`, plus the shipped header's `theme`, `home`,
  `layout`.

## Watch out

- `pane.resize` moves a border as a drag does: when the panes on the far side of a boundary were split
  together, they all grow or shrink with it. Computing every move from the widths before the first one
  leaves the row uneven; move one boundary, wait for the new widths, then the next.
- The API gives no pane positions; only a header knows its own box, from mouse events. Every header
  hears every release in the window, so the first click of the double-click records them all.
- Event positions and `on_size_change` sizes are window px; `pane.resize` takes layout px. Divide by
  `settings().zoom`.
- Shipped mods are read-only: clone `pane` with `mod.clone` rather than editing it.

## Done when

- `herdr-app check mods/pane-equalize` passes.
- With the layout's header set to `pane-equalize`, the headers look and act as Herdr's shipped ones.
- Two panes split right and dragged to uneven widths become equal on one double-click in the gap
  between their headers.
- Three panes made by splitting the right one again, dragged uneven, become equal on one double-click
  on either boundary.
