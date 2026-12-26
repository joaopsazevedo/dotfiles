local M = {}

function M.setup()
    require("mason").setup({
        PATH = "append",
    })

    local ensure_installed = { "lua_ls", "ruff", "ty" }
    local exclude = { "basedpyright" }

    -- Mason would otherwise enable servers installed in an earlier shell session.
    local function when_active(server, active)
        table.insert(active and ensure_installed or exclude, server)
    end
    when_active("rust_analyzer", vim.env.RUST_ENV_ACTIVATED == "1")
    when_active("ts_ls", vim.env.NVM_BIN ~= nil)

    require("mason-lspconfig").setup({
        ensure_installed = ensure_installed,
        automatic_enable = { exclude = exclude },
    })

    local ada_root_markers = {
        function(name)
            return name == ".als.json"
        end,
        function(name)
            return name == "alire.toml" or name:match("%.gpr$") ~= nil
        end,
        function(name)
            return name == "gnat"
        end,
        function(name)
            return vim.list_contains({ "Makefile", ".git" }, name) or name:match("%.adc$") ~= nil
        end,
    }

    vim.lsp.config("ada_ls", {
        root_dir = function(bufnr, on_dir)
            for _, matcher in ipairs(ada_root_markers) do
                local root = vim.fs.root(bufnr, matcher)
                if root then
                    on_dir(root)
                    return
                end
            end
        end,
        cmd = function(dispatchers, config)
            -- ALS loads .als.json from its process working directory.
            return vim.lsp.rpc.start({ "ada_language_server" }, dispatchers, { cwd = config.root_dir })
        end,
        before_init = function(params, config)
            local root = config.root_dir or vim.uv.cwd()
            -- ALS handles explicit settings and projects in the root directory itself.
            if vim.uv.fs_stat(root .. "/.als.json") or #vim.fn.globpath(root, "*.gpr", false, true) > 0 then
                return
            end

            local projects = vim.fn.globpath(root .. "/gnat", "*.gpr", false, true)
            if #projects == 1 then
                params.initializationOptions = vim.tbl_deep_extend("keep", params.initializationOptions or {}, {
                    ada = { projectFile = projects[1] },
                })
            end
        end,
    })
    vim.lsp.enable("ada_ls")
end

return M
