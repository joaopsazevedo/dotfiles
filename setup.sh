#!/bin/sh
set -e

cd "$(dirname "$0")"
stow --restow --target="$HOME" apps git neovim tmux zsh starship
stow --restow --no-folding --target="$HOME" herdr-app
