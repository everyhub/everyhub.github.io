#!/usr/bin/env bash
# Build-only network access. User media is never involved in this script.
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO"
SOURCE=b2853f13f27f3bafdaf96666f9c5f121bf98f7df
LIBS=a4db799563c9ccd7217e1731ec34c58f6ba57248
OUTPUT="$REPO/.studio-cache/filmcraft-local-0.21.1"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$REPO/.studio-cache"
# Never reuse a stale or unpatched artifact after a failed source build.
rm -rf "$OUTPUT"
export CARGO_HOME="$WORK/cargo"
export CARGO_TARGET_DIR="$WORK/target"
export CARGO_NET_GIT_FETCH_WITH_CLI=true
export RUSTUP_TOOLCHAIN=1.95.0
export PATH="$CARGO_HOME/bin:$PATH"
rustup toolchain install "$RUSTUP_TOOLCHAIN" --profile minimal --target wasm32-unknown-unknown
rustc --version
cargo install wasm-bindgen-cli --version 0.2.129 --locked
git init -q "$WORK/source"
git -C "$WORK/source" remote add origin https://github.com/storytold/filmcraft.git
git -C "$WORK/source" fetch --depth 1 origin "$SOURCE"
git -C "$WORK/source" checkout --detach FETCH_HEAD
test "$(git -C "$WORK/source" rev-parse HEAD)" = "$SOURCE"
cd "$WORK/source"
test "$(git hash-object Cargo.lock)" = e9a8a1ef2305abe0cc92d8840fbea121b4ab1992
node "$REPO/scripts/studio-source.mjs" patch filmcraft "$WORK/source"
cargo fetch --locked
# The dependency checkout belongs exclusively to this build's Cargo home.
# Verify the complete dependency revision and exact source blob before applying our patch.
ENCODER=""
while IFS= read -r -d '' candidate; do
  if [[ "$(git -C "$(dirname "$candidate")" rev-parse HEAD)" == "$LIBS" ]]; then
    [[ -z "$ENCODER" ]] || { echo "Ambiguous pinned encoder" >&2; exit 1; }
    ENCODER="$candidate"
  fi
done < <(find "$CARGO_HOME/git/checkouts" -type f -path '*/crates/video/src/h264/encode/mod.rs' -print0)
[[ -n "$ENCODER" ]]
node "$REPO/scripts/filmcraft-local.mjs" patch "$ENCODER"
# No network after dependency acquisition. Cargo's normal wasm target is single-threaded.
export CARGO_NET_OFFLINE=true
cargo run --locked --quiet --package xtask -- web
test "$(git hash-object Cargo.lock)" = e9a8a1ef2305abe0cc92d8840fbea121b4ab1992
DIST="$WORK/release" bash packaging/web/package.sh --skip-build
PACKAGE="$CARGO_TARGET_DIR/web-package/filmcraft-web-0.21.1"
node "$REPO/scripts/filmcraft-local.mjs" record "$PACKAGE" "$ENCODER" "$WORK/source/Cargo.lock"
node "$REPO/scripts/filmcraft-local.mjs" verify "$PACKAGE"
node "$REPO/scripts/studio-source.mjs" record filmcraft "$PACKAGE" "$WORK/source"
node "$REPO/scripts/studio-source.mjs" verify filmcraft "$PACKAGE"
# Publish only the freshly built, inventoried directory into the site builder's private cache.
mv "$PACKAGE" "$OUTPUT"
echo "FilmCraft patched WASM package prepared: $OUTPUT"
