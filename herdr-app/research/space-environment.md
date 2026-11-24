# Herdr space environment variables

Herdr app 0.1.12 has no native per-space environment configuration. Its space,
tab, and split commands accept a working directory or program arguments, but
no environment map. The space model stores a name, folder, machine, tabs, and
selection; it has no environment field. [Commands](https://github.com/herdrdev/herdr-app/blob/9a6e0310fecd86d069ae77e5505f2828fd825ff2/src/commands.rs#L32-L43),
[space model](https://github.com/herdrdev/herdr-app/blob/9a6e0310fecd86d069ae77e5505f2828fd825ff2/src/model.rs#L27-L40).

## What new terminals inherit

New spaces, tabs, and splits each create a separate terminal through the same
app function. They reuse the relevant folder and machine and attach
`herdr.space` and `herdr.tab` labels. They do not copy the source shell's
environment. The app sends only terminal identity overrides (`TERM`,
`COLORTERM`, and `TERM_PROGRAM`) in its core request. Consequently, exporting
a variable in the first pane, or starting that pane with `env NAME=value ...`,
does not establish defaults for later native tabs and splits. [Terminal creation](https://github.com/herdrdev/herdr-app/blob/9a6e0310fecd86d069ae77e5505f2828fd825ff2/src/window.rs#L2336-L2450),
[app core request](https://github.com/herdrdev/herdr-app/blob/9a6e0310fecd86d069ae77e5505f2828fd825ff2/src/hc.rs#L393-L408).

The core's `terminal.run` API accepts an `env` map and combines it with the
core process's environment. Parent-terminal relationships do not provide
environment inheritance. The `hc run` CLI forwards only terminal identity
variables from its caller, so prefixing the client invocation with
`NAME=value` is insufficient for an already-running core. Explicitly running
`hc run env NAME=value program` affects that one program instead.
[Core API](https://github.com/herdrdev/herdr-core/blob/bb08e28befc52d41ce920771d00fb9c2ba6815f2/crates/herdr-core/src/api/types.rs#L199-L237),
[environment construction](https://github.com/herdrdev/herdr-core/blob/bb08e28befc52d41ce920771d00fb9c2ba6815f2/crates/herdr-core/src/api/run.rs#L105-L132),
[CLI forwarding](https://github.com/herdrdev/herdr-core/blob/bb08e28befc52d41ce920771d00fb9c2ba6815f2/crates/herdr-core/src/cli.rs#L321-L324).

## Available approaches

- **Project environments:** direnv loads variables according to the current
  directory, with a shell hook before each prompt. This is useful when a
  space corresponds to a project folder. It follows directories, rather than
  space identity; a directly launched agent may start before the prompt hook,
  so an explicit `direnv exec` wrapper may be needed. [direnv](https://direnv.net/).
- **Explicit launch wrappers:** a custom creation command can supply
  `env NAME=value ...` through `argv`, or call the core API with `env`.
  Every relevant launch path must use that command; existing native tab,
  split, and agent-menu actions do not automatically inherit its policy.
  [App launch paths](https://github.com/herdrdev/herdr-app/blob/9a6e0310fecd86d069ae77e5505f2828fd825ff2/src/window.rs#L2336-L2450).
- **A space-aware shell hook:** possible as customization. The shell can
  identify its terminal with `HC_TERMINAL_ID`, read its `herdr.space` label
  through terminal metadata, and load a corresponding environment file.
  There is no automatically injected space-ID environment variable. This
  approach needs coverage for shell startup, agent launches, direct programs,
  and recovery; it is not a native guarantee for every terminal.
  [Runtime variables](https://github.com/herdrdev/herdr-core/blob/bb08e28befc52d41ce920771d00fb9c2ba6815f2/crates/herdr-core/src/api/run.rs#L211-L224),
  [terminal labels](https://github.com/herdrdev/herdr-core/blob/bb08e28befc52d41ce920771d00fb9c2ba6815f2/crates/herdr-core/src/terminals.rs#L13-L19).

For strict per-space defaults across every native creation path, Herdr would
need a stored space environment map merged into its common terminal creation
request. That is a proposed application feature, rather than an existing
configuration option.
