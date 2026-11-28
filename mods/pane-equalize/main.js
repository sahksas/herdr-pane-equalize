// A pane's header, for layouts that frame their panes:
//   { "tab": "active", "pane": { "header": { "content": { "mod": "pane-equalize" } } } }
// Modified from Herdr's shipped mods/pane/main.js (herdr-app, Apache License 2.0): a double-click on
// the boundary between two side-by-side panes makes the panes of that row equally wide.
// Shows the program's icon (the app's program table), the agent's name or
// the terminal's title, the folder, and the agent's status; buttons split, zoom and close
// this pane. Props from the app: { pane, terminal }. Click: focus the pane.

import { View, div, svg, image } from "gpui-kit";
import { h_flex } from "gpui-base";
import { panes, props, run, theme, home, layout, settings } from "herdr";

// Every header copy shares this module, so each one's latest box (window px) is seen by all.
const boxes = new Map();
// How far, in window px, a double-click may land from the gap between two headers.
const SLOP = 6;
// Each header's width now (window px), as it last reported it.
const widths = new Map();
// The most boundary moves one double-click makes before it gives up.
const MAX_MOVES = 12;

// Match the first visible tab frame, including the active child of a stack.
function paneFrame(node) {
  if (!node || node.hidden) return null;
  if (node.content?.tab && node.content.pane) return node.content.pane;
  let children = node.children ?? [];
  if (node.type === "stack") {
    const visible = children.filter(child => !child.hidden);
    children = [visible.find(child => child.id === node.active) ?? visible[0]];
  }
  for (const child of children) {
    const frame = paneFrame(child);
    if (frame) return frame;
  }
  return null;
}

function icon(p, size, color) {
  if (!p?.icon) return null;
  return p.tint ? svg(p.icon).size(size).flex_none().text_color(color) : image(p.icon).w(size).h(size).flex_none();
}

function folder(cwd) {
  if (!cwd) return "";
  const h = home();
  return cwd === h ? "~" : cwd.startsWith(h + "/") ? "~" + cwd.slice(h.length) : cwd;
}

export default class Pane extends View {
  init() { this.hovered = false; }

  me() {
    return panes().find((p) => p.pane === props()?.pane);
  }

  button(t, id, icon, command, args) {
    return div()
      .id(id)
      .p(3)
      .rounded(4)
      .text_color(t.dim)
      .hover((s) => s.bg(t.hover).text_color(t.foreground))
      .on_click((_e, cx) => {
        cx.stop_propagation();
        run(command, args);
      })
      .child(svg(`mods/pane-equalize/${icon}.svg`).size(14));
  }

  render(cx) {
    const t = theme();
    const p = this.me();
    if (!p) return div();
    const name = p.name || ((p.program?.agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell";
    const pic = icon(p.program, 14, t.dim);
    const st = p.status;
    const pane = p.pane;
    const bottom = paneFrame(layout())?.header?.position === "bottom";
    return h_flex()
      .id(`pane-head-${pane}`)
      .size_full()
      .px(10)
      .gap(8)
      .items_center()
      .bg(t.background)
      .when(bottom, el => el.border_t(1))
      .when(!bottom, el => el.border_b(1))
      .border_color(t.border)
      .text_size(12)
      .on_hover((hovered, cx) => { this.hovered = hovered; cx.notify(); })
      .on_click(() => run("pane.focus", { pane }))
      .on_window_mouse_up("left", (e, cx) => this.released(e, cx))
      .on_size_change((size) => widths.set(pane, size.width))
      .when(Boolean(pic), (el) => el.child(pic))
      .child(div().flex_none().truncate().max_w(260).font_medium().text_color(t.foreground).child(name))
      .child(div().flex_1().truncate().text_color(t.dim).child(folder(p.cwd)))
      .when(st === "working", el => el.child(svg("mods/workspace-chrome/spinner.svg").size(12).flex_none().text_color(t.working).spin(900)))
      .when(st === "blocked", el => el.child(div().flex_none().px(6).h(18).flex().items_center().rounded(5).bg(t.blocked + "26").text_size(10.5).font_semibold().text_color(t.blocked).child("Needs you")))
      .when(st === "done", el => el.child(div().size(7).flex_none().rounded(4).bg(t.done)))
      .when(this.hovered, el => el
        .child(this.button(t, `ph-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
        .child(this.button(t, `ph-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
        .child(this.button(t, `ph-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
        .child(this.button(t, `ph-x-${pane}`, "close", "pane.close", { pane })));
  }

  // Every release in the window passes here: it records this header's box, and on a double-click
  // in the gap right of this header, evens out the row this header is in.
  released(e, cx) {
    const pane = props()?.pane;
    if (!pane || !e.bounds) return;
    boxes.set(pane, e.bounds);
    if (e.click_count !== 2) return;

    // The row: this tab's panes whose headers sit at this header's height, left to right.
    const tab = panes().find((p) => p.pane === pane)?.tab;
    const row = panes()
      .filter((p) => p.tab === tab && boxes.has(p.pane) && Math.abs(boxes.get(p.pane).y - e.bounds.y) < 2)
      .map((p) => ({ pane: p.pane, left: boxes.get(p.pane).x, right: boxes.get(p.pane).x + boxes.get(p.pane).width }))
      .sort((a, b) => a.left - b.left);
    const at = row.findIndex((p) => p.pane === pane);
    const next = row[at + 1];
    // Only the pane left of the boundary acts, so the row is evened once.
    if (!next || e.position.y < e.bounds.y || e.position.x < row[at].right - SLOP || e.position.x > next.left + SLOP) return;

    this.even(row.map((p) => p.pane), 0, cx);
  }

  // Moves the first boundary of the row whose left pane is off the even width, then, once the panes
  // have been laid out again, the next. One at a time because a move works as a drag does: when the
  // panes right of a boundary were split together, they all grow or shrink with it.
  even(row, moves, cx) {
    const now = row.map((p) => widths.get(p));
    if (moves >= MAX_MOVES || now.some((w) => w === undefined)) return;
    const width = now.reduce((a, b) => a + b, 0) / row.length;
    const i = now.findIndex((w, i) => i < row.length - 1 && Math.abs(w - width) > 1);
    if (i < 0) return;
    const px = Math.round((width - now[i]) / (Number(settings().zoom) || 1));
    if (px > 0) run("pane.resize", { direction: "right", pane: row[i], px });
    if (px < 0) run("pane.resize", { direction: "left", pane: row[i + 1], px: -px });
    cx.timer.after(120, (later) => this.even(row, moves + 1, later));
  }
}
