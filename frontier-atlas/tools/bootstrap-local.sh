#!/usr/bin/env bash
# 在你自己的电脑上运行（macOS / Linux）：
#   建私有仓库 frontier-atlas → 把 agentic-inbox 里 frontier-atlas/ 目录连同提交历史搬过去 → 装依赖 → 跑测试
# 运行（先 gh auth login 登录一次）：
#   gh api -H "Accept: application/vnd.github.raw" "repos/kingwonn/agentic-inbox/contents/frontier-atlas/tools/bootstrap-local.sh?ref=claude/knowledge-base-planning-7rvhhb" > /tmp/fa-bootstrap.sh
#   bash /tmp/fa-bootstrap.sh
# 可选环境变量：DEST（本地目录，默认 ~/frontier-atlas）、OWNER（默认当前 gh 账号）、SRC_REPO（测试用，本地源仓库路径）
set -euo pipefail

SRC_BRANCH="claude/knowledge-base-planning-7rvhhb"
DEST="${DEST:-$HOME/frontier-atlas}"
say() { printf '\n==> %s\n' "$*"; }
need() { command -v "$1" >/dev/null 2>&1 || { echo "缺少 $1。$2"; exit 1; }; }

need git "macOS 运行 xcode-select --install"
need node "安装 Node 22：brew install node@22（或 https://nodejs.org）"
need npm "随 Node 一起安装"
node -e 'process.exit(+process.versions.node.split(".")[0] >= 22 ? 0 : 1)' || { echo "Node 版本需要 ≥ 22，当前 $(node -v)"; exit 1; }
if [ -z "${SRC_REPO:-}" ]; then
  need gh "安装 GitHub CLI：brew install gh"
  gh auth status >/dev/null 2>&1 || gh auth login
  OWNER="${OWNER:-$(gh api user -q .login)}"
fi
[ -e "$DEST" ] && { echo "$DEST 已存在，换个目录：DEST=~/somewhere bash bootstrap-local.sh"; exit 1; }

TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
say "取 agentic-inbox 的 $SRC_BRANCH 分支"
if [ -n "${SRC_REPO:-}" ]; then
  git clone --quiet --single-branch --branch "$SRC_BRANCH" "$SRC_REPO" "$TMP/src"
else
  gh repo clone "$OWNER/agentic-inbox" "$TMP/src" -- --quiet --single-branch --branch "$SRC_BRANCH"
fi

say "拆出 frontier-atlas/ 目录（保留它的提交历史）"
if git -C "$TMP/src" subtree -h >/dev/null 2>&1 || [ $? -eq 129 ]; then
  git -C "$TMP/src" subtree split --quiet --prefix=frontier-atlas -b fa-main
  git clone --quiet --branch fa-main "$TMP/src" "$DEST"
  git -C "$DEST" branch -m fa-main main
  git -C "$DEST" remote remove origin
else
  echo "这个 git 没有 subtree，改为不带历史的拷贝"
  mkdir -p "$DEST" && git -C "$TMP/src" archive HEAD:frontier-atlas | tar -x -C "$DEST"
  git -C "$DEST" init --quiet -b main && git -C "$DEST" add -A && git -C "$DEST" commit --quiet -m "import from agentic-inbox ($SRC_BRANCH)"
fi

cd "$DEST"
say "装依赖、跑测试和校验"
npm ci --no-audit --no-fund --silent
npm test --silent >/dev/null && echo "测试通过"
node tools/validate.mjs | tail -1

if [ -z "${SRC_REPO:-}" ]; then
  say "在 GitHub 上建私有仓库并推送"
  gh auth setup-git
  if gh repo view "$OWNER/frontier-atlas" >/dev/null 2>&1; then
    git remote add origin "https://github.com/$OWNER/frontier-atlas.git"
    git push -u origin main
  else
    gh repo create "$OWNER/frontier-atlas" --private --source=. --remote=origin --push
  fi
  say "完成：https://github.com/$OWNER/frontier-atlas"
  echo "下一步：回到 Claude 说一声，我把这个仓库挂到会话上，之后直接在那里提交。"
  echo "如果想在本机跑 Claude Code：cd $DEST && claude"
else
  say "完成（测试模式，没有推送）：$DEST"
fi
