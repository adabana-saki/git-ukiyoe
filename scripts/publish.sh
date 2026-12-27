#!/usr/bin/env bash
# Pushes the print, and nothing else, to a branch of their own.
set -euo pipefail
case "$BRANCH" in
  main|master|gh-pages|"${DEFAULT_BRANCH:-main}")
    echo "::error::git-ukiyoe replaces the whole branch it pushes to, so it will not use \"$BRANCH\". Pick another name, such as ukiyoe."; exit 1 ;;
esac
work="$(mktemp -d)"
cp "$OUT"/*.svg "$work"/
cd "$work"
git init -q -b "$BRANCH"
git add .
git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -q -m 'Print the year'
auth="$(printf 'x-access-token:%s' "$TOKEN" | base64 -w0)"
echo "::add-mask::$auth"
git -c http.extraheader="AUTHORIZATION: basic $auth" push -q --force "$GITHUB_SERVER_URL/$GITHUB_REPOSITORY.git" "$BRANCH"
echo "The print is on the \"$BRANCH\" branch."
