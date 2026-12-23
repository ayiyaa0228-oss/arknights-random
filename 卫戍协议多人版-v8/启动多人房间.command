#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! node -e 'require("node:sqlite")' 2>/dev/null; then
 echo "需要安装 Node.js 24 后重新打开。"
 exit 1
fi
exec node server.mjs --open
