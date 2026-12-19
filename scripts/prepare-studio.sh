#!/usr/bin/env bash
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
ID="$1"
cd "$REPO"
read -r VERSION SOURCE LOCK RUST BUILD BINDGEN FONTS I18N < <(node scripts/studio-source.mjs meta "$ID")
OUTPUT="$REPO/.studio-cache/$ID-local-$VERSION"
if [[ "$ID" == filmcraft ]]; then
  bash scripts/prepare-filmcraft.sh
  exit
fi
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$REPO/.studio-cache"
rm -rf "$OUTPUT"
export CARGO_HOME="$WORK/cargo" CARGO_TARGET_DIR="$WORK/target" CARGO_NET_GIT_FETCH_WITH_CLI=true
export RUSTUP_TOOLCHAIN="$RUST"
export PATH="$CARGO_HOME/bin:$PATH"
rustup toolchain install "$RUST" --profile minimal --target wasm32-unknown-unknown
checkout() {
  local repo="$1" rev="$2" dir="$3"
  git init -q "$dir"
  git -C "$dir" remote add origin "https://github.com/storytold/$repo.git"
  git -C "$dir" fetch --depth 1 origin "$rev"
  git -C "$dir" checkout --detach FETCH_HEAD
  test "$(git -C "$dir" rev-parse HEAD)" = "$rev"
}
checkout "$ID" "$SOURCE" "$WORK/source"
if [[ "$FONTS" != - ]]; then
  checkout craft-fonts "$FONTS" "$WORK/fonts"
  export CRAFT_FONTS_DIR="$WORK/fonts" CRAFT_FONTS_REQUIRED=1
fi
if [[ "$I18N" != - ]]; then
  checkout craft-i18n "$I18N" "$WORK/i18n"
  export CRAFT_I18N_DIR="$WORK/i18n" CRAFT_I18N_REQUIRED=1
fi
cd "$WORK/source"
test "$(git hash-object Cargo.lock)" = "$LOCK"
node "$REPO/scripts/studio-source.mjs" patch "$ID" "$WORK/source"
cargo fetch --locked
cargo install wasm-bindgen-cli --version "$BINDGEN" --locked
if [[ "$BUILD" == trunk ]]; then
  cargo install trunk --version 0.21.14 --locked
  # Trunk may acquire its pinned Binaryen tool, and PDF packaging fetches SHA-verified OCR models.
  # Network use here is build-time only, never user content.
  export PHOTOCRAFT_WEB_WASM_OPT_CONVERGE=0
  DIST="$WORK/release" bash packaging/web/package.sh
else
  export CARGO_NET_OFFLINE=true
  cargo run --locked --quiet --package xtask -- web
  DIST="$WORK/release" bash packaging/web/package.sh --skip-build
fi
test "$(git hash-object Cargo.lock)" = "$LOCK"
PACKAGE="$CARGO_TARGET_DIR/web-package/$ID-web-$VERSION"
node "$REPO/scripts/studio-source.mjs" record "$ID" "$PACKAGE" "$WORK/source"
node "$REPO/scripts/studio-source.mjs" verify "$ID" "$PACKAGE"
mv "$PACKAGE" "$OUTPUT"
