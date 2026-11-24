-- Herdr shortcuts: press Ctrl+A, release it, then press the next key.
rex.bind("ctrl+a>w", "session.switch")
rex.bind("ctrl+a>shift+c", "session.new")
rex.bind("ctrl+a>.", "session.rename")

rex.bind("ctrl+a>c", "client.tab.new")
rex.bind("ctrl+a>,", "client.tab.rename")
rex.bind("ctrl+a>p", "client.tab.previous")
rex.bind("ctrl+a>n", "client.tab.next")

rex.bind("ctrl+a>s", "pane.split.right")
rex.bind("ctrl+a>i", "pane.split.down")
rex.bind("ctrl+a>x", "pane.close")

rex.bind("ctrl+a>h", "pane.focus.left")
rex.bind("ctrl+a>j", "pane.focus.down")
rex.bind("ctrl+a>k", "pane.focus.up")
rex.bind("ctrl+a>l", "pane.focus.right")

-- Press Ctrl+A twice to send a literal Ctrl+A to the terminal.
rex.bind("ctrl+a>ctrl+a", "pane.send_key", { key = "ctrl+a" })
