# Herdr desktop

This Stow package contains `keys.json`, `settings.json`, the Catppuccin theme,
the `borderless` layout and preview, the four `borderless-*` mods, and the
`legacy-keys` mod. The original `herdr/.config/herdr/config.toml` is still
used by the older `herdr` command.

From the repository root, install this package with:

```sh
stow --restow --no-folding --target="$HOME" herdr-app
```

`setup.sh` includes this command. `--no-folding` keeps live directories real
and links individual config and asset files into this package. Herdr can
therefore write generated mod types and editor configuration in the live
directories without adding them to the repository. Stow excludes those files
and this package's documentation and research notes.

On a new machine, install and open Herdr, then select the custom layout:

```sh
herdr-app do layout.switch --name borderless
```

The layout provides pane borders, a border on the active tab, selection borders
in the sidebar, bordered notifications, and hidden sidebar footer and bottom
status bar. Each space expands into indented agent rows, with child agents
nested further. Click the chevrons to fold branches; selecting an agent through
navigation reveals its branch. Pinned agents sort first within their space. Herdr supplies the built-in mods and icons it references.

Shipped layouts and mods, generated guides and type definitions, window state,
space and agent state, and `layouts/.state` stay in `~/.config/herdr-app`.
The selected layout is runtime state, so the selection command above is needed
on a fresh installation. Keep those generated files out of this package.

The theme uses Catppuccin Mocha, dark appearance is fixed, and sounds are off.
Existing desktop Command shortcuts remain available.

Press `Ctrl+A`, release it, then press a shortcut:

| Key | Action |
| --- | --- |
| `Shift+S` | Settings |
| `d` | Close the window, leaving terminals running |
| `w` | Pick a space |
| `a` | Navigate panes with `h/j/k/l` or arrows; spaces with `Ctrl+K/J` |
| `Shift+C`, `.`, `Shift+X` | Create, rename, close a space |
| `c`, `,` | Create, rename a tab |
| `s`, `i` | Split right, down |
| `x` | Close a pane |
| `b` | Toggle the sidebar |
| `p`, `n`, `1–9` | Previous, next, numbered tab |
| `h/j/k/l`, `Tab`, `Shift+Tab`, `z` | Focus, cycle, zoom panes |
| `Ctrl+A` again | Send literal `Ctrl+A` to the terminal |

`Esc` or `Enter` exits navigation. Prefix mode shows its shortcuts.
`F2` without the prefix renames the current tab.

Keyboard pane resizing has no desktop command equivalent: `Ctrl+A r` explains
how to drag dividers. Settings reload automatically; `Ctrl+A Shift+R` shows a
reminder. The desktop app does not expose the old update-channel/manifest-check,
clipboard-toast, status-symbol-style, or persisted-pane-history flags. Its pane
headers already show agent names and status, notifications are in-app, and
macOS core shells already start as login shells. Welcome setup was already
finished. These defaults and application state were left alone.
