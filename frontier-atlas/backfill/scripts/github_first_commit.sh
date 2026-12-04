#!/usr/bin/env bash
# L0 backfill: earliest root-commit date for a list of GitHub repos.
# api.github.com and github.com HTML are not reachable from this environment (proxy 403),
# but git-protocol reads of public repos are. So we take a treeless bare clone (commits only)
# and report the earliest root commit. NOTE: this is "first commit in public history",
# NOT GitHub's created_at / public-release date, and no star counts are available.
# usage: github_first_commit.sh <repos.txt> <out.jsonl> <tmpdir>
set -u
LIST="$1"; OUT="$2"; TMP="$3"
mkdir -p "$TMP"; : > "$OUT"
while read -r repo; do
  [ -z "$repo" ] && continue
  case "$repo" in \#*) continue;; esac
  d="$TMP/$(echo "$repo" | tr '/' '__').git"
  rm -rf "$d"
  if timeout 300 git clone --quiet --bare --filter=tree:0 "https://github.com/$repo" "$d" 2>"$TMP/err.txt"; then
    line=$(git -C "$d" log --all --max-parents=0 --format='%cI %H' 2>/dev/null | sort | head -1)
    n=$(git -C "$d" rev-list --all --count 2>/dev/null)
    head=$(git -C "$d" log -1 --format='%cI' 2>/dev/null)
    printf '{"repo":"%s","ok":true,"first_commit_date":"%s","first_commit_sha":"%s","commit_count":%s,"head_date":"%s","url":"https://github.com/%s"}\n' \
      "$repo" "${line%% *}" "${line##* }" "${n:-0}" "$head" "$repo" >> "$OUT"
  else
    err=$(tr -d '"\\' < "$TMP/err.txt" | tr '\n' ' ' | cut -c1-160)
    printf '{"repo":"%s","ok":false,"error":"%s"}\n' "$repo" "$err" >> "$OUT"
  fi
  rm -rf "$d"
done < "$LIST"
