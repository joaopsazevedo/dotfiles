import { View, div } from "gpui-kit";
import { h_flex, v_flex } from "gpui-base";
import {
  closeOverlay, focused, hc, nextCommand, notify, panes, props, run, spaces, theme,
} from "herdr";

// Keep the old Herdr prefix without taking plain letters from the terminal.
// Native Command shortcuts in keys.json continue to work alongside these.
export const ACTIONS = {
  "shift-s": ["app.settings", {}, "Settings"],
  d: ["window.close", {}, "Detach (close the window)"],
  "shift-c": ["space.new", {}, "New space"],
  ".": ["space.rename", {}, "Rename space"],
  "shift-x": ["space.close", {}, "Close space"],
  c: ["tab.new", {}, "New tab"],
  ",": ["tab.rename", {}, "Rename tab"],
  s: ["pane.split", { direction: "right" }, "Split vertically"],
  i: ["pane.split", { direction: "down" }, "Split horizontally"],
  x: ["pane.close", {}, "Close pane"],
  b: ["layout.toggle", { id: "sidebar" }, "Toggle sidebar"],
  p: ["tab.prev", {}, "Previous tab"],
  n: ["tab.next", {}, "Next tab"],
  h: ["pane.go", { direction: "left" }, "Focus left"],
  j: ["pane.go", { direction: "down" }, "Focus down"],
  k: ["pane.go", { direction: "up" }, "Focus up"],
  l: ["pane.go", { direction: "right" }, "Focus right"],
  z: ["pane.zoom", {}, "Zoom pane"],
  "?": ["app.help", {}, "All native shortcuts"],
};

export function shortcut(event) {
  let key = event.key.toLowerCase();
  if (key === "esc") key = "escape";
  if (event.key_char === "?" || (key === "/" && event.modifiers.shift)) key = "?";
  const modifiers = [];
  if (event.modifiers.platform) modifiers.push("cmd");
  if (event.modifiers.control) modifiers.push("ctrl");
  if (event.modifiers.alt) modifiers.push("alt");
  if (event.modifiers.shift && (/^[a-z]$/.test(key) || key === "tab")) modifiers.push("shift");
  return [...modifiers, key].join("-");
}

const DIRECTIONS = { h: "left", j: "down", k: "up", l: "right", left: "left", down: "down", up: "up", right: "right" };

export default class LegacyKeys extends View {
  init(_props, cx) {
    this.mode = "prefix";
    this.handle = cx.focus_handle();
    this.handle.focus();
    cx.timer.after(1, () => this.handle.focus());
    cx.spawn(async (cx) => {
      for (;;) {
        const command = await nextCommand();
        if (command === "literal-prefix") this.literalPrefix(cx);
      }
    });
  }

  dismiss() {
    closeOverlay(props().overlay);
  }

  execute(action) {
    this.dismiss();
    run(action[0], action[1]);
  }

  literalPrefix(cx) {
    const terminal = focused()?.terminal;
    this.dismiss();
    if (!terminal) return;
    cx.spawn(async () => {
      try {
        const result = await hc(["keys", terminal, "ctrl+a"]);
        if (result.code !== 0) throw new Error(result.stderr || "Could not send Ctrl+A");
      } catch (error) {
        notify({ title: "Could not send Ctrl+A", body: String(error), level: "error" });
      }
    });
  }

  navigate(command, args, cx) {
    run(command, args);
    // Pane/space commands focus a terminal; keep navigation mode on the keyboard.
    cx.timer.after(1, () => this.handle.focus());
    cx.notify();
  }

  cyclePane(backward) {
    const current = focused();
    const list = panes().filter((pane) => pane.tab === current?.tab);
    if (!list.length) return;
    const index = list.findIndex((pane) => pane.pane === current?.pane);
    const next = (index + (backward ? -1 : 1) + list.length) % list.length;
    this.execute(["pane.focus", { pane: list[next].pane }]);
  }

  key(event, cx) {
    const key = shortcut(event);
    cx.stop_propagation();
    if (key === "escape" || key === "enter") return this.dismiss();
    if (key === "ctrl-a") return this.literalPrefix(cx);

    if (this.mode !== "prefix") {
      if (key === "ctrl-k" || key === "ctrl-j") {
        return this.navigate(key === "ctrl-k" ? "space.prev" : "space.next", {}, cx);
      }
      if (this.mode === "spaces" && (key === "up" || key === "down")) {
        return this.navigate(key === "up" ? "space.prev" : "space.next", {}, cx);
      }
      if (this.mode === "navigate" && DIRECTIONS[key]) {
        return this.navigate("pane.go", { direction: DIRECTIONS[key] }, cx);
      }
      if (/^[1-9]$/.test(key)) {
        const space = spaces()[Number(key) - 1];
        if (space) this.execute(["space.select", { id: space.id }]);
      }
      return;
    }

    if (ACTIONS[key]) return this.execute(ACTIONS[key]);
    if (/^[1-9]$/.test(key)) return this.execute(["tab.select", { index: Number(key) }]);
    if (key === "tab" || key === "shift-tab") return this.cyclePane(key === "shift-tab");
    if (key === "a" || key === "w") {
      this.mode = key === "a" ? "navigate" : "spaces";
      cx.notify();
      return;
    }
    if (key === "shift-r" || key === "r") {
      this.dismiss();
      notify({
        title: key === "r" ? "Resize panes" : "Settings reload automatically",
        body: key === "r"
          ? "Drag a divider between panes. This Herdr version has no keyboard pane-resize command."
          : "Changes to keys, settings, layouts and mods apply as soon as you save.",
      });
      return;
    }
    this.dismiss();
  }

  render() {
    const t = theme();
    const row = (id, key, label, action = () => {}) => h_flex().id(id).h(28).px(8).gap(12)
      .items_center().rounded(5).hover((style) => style.bg(t.hover))
      .on_click(action)
      .child(div().w(120).text_color(t.accent).child(key))
      .child(div().flex_1().truncate().text_color(t.foreground).child(label));
    const prefix = this.mode === "prefix";
    return v_flex().id("legacy-keys").track_focus(this.handle)
      .on_key_down((event, cx) => this.key(event, cx))
      .w_full().h(460).min_h(0).p(16).gap(8).bg(t.popover).text_size(12)
      .child(h_flex().items_center().justify_between()
        .child(div().text_size(15).font_semibold().text_color(t.foreground)
          .child(prefix ? "Ctrl+A" : this.mode === "navigate" ? "Navigate" : "Spaces"))
        .child(div().text_color(t.dim).child("Esc / Enter to return")))
      .child(div().text_color(t.muted).child(prefix
        ? "Press a shortcut · Ctrl+A again sends Ctrl+A to the terminal"
        : this.mode === "navigate"
          ? "h j k l / arrows: panes · Ctrl+K / Ctrl+J: spaces"
          : "↑ / ↓ or Ctrl+K / Ctrl+J: spaces · 1–9: select"))
      .child(v_flex().flex_1().min_h(0).overflow_y_scrollbar().gap(2).children(prefix
        ? [
          row("navigate", "a", "Navigate panes and spaces", (_e, cx) => { this.mode = "navigate"; cx.notify(); }),
          row("spaces", "w", "Pick a space", (_e, cx) => { this.mode = "spaces"; cx.notify(); }),
          ...Object.entries(ACTIONS).map(([key, action]) => row(`key-${key}`, key, action[2], () => this.execute(action))),
          row("tabs", "1–9", "Select tab by number"),
          row("cycle", "Tab / Shift+Tab", "Next / previous pane"),
          row("resize", "r", "Pane resize information", (_e, cx) => this.key({ key: "r", modifiers: {} }, cx)),
          row("reload", "Shift+r", "Settings reload automatically", (_e, cx) => this.key({ key: "r", modifiers: { shift: true } }, cx)),
        ]
        : spaces().map((space, index) => row(`space-${space.id}`, `${space.active ? "● " : ""}${index + 1}`,
          `${space.name}${space.machine ? ` (${space.machine})` : ""}`, () => this.execute(["space.select", { id: space.id }])))));
  }
}
