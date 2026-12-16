local data = vim.env.XDG_DATA_HOME
if not data or data == "" then
    data = vim.env.HOME .. "/.local/share"
end
local rex_themes = data .. "/rex-themes/nvim"
local theme = "catppuccin-mocha"

if vim.fn.filereadable(rex_themes .. "/lua/rex_themes/init.lua") == 1 then
    vim.opt.runtimepath:prepend(rex_themes)
    theme = require("rex_themes").selected()
end

if theme == "catppuccin-mocha" then
    require("catppuccin").setup({
        flavour = "mocha",
        background = { dark = "mocha" },
        transparent_background = true,
        term_colors = true,
    })
end

vim.cmd.colorscheme(theme)

require("lualine").setup({
    options = {
        theme = "auto",
        icons_enabled = true,
    },
})
