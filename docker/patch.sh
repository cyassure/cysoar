#!/bin/sh
# patch.sh — runs during Docker build to patch Node-RED editor source
# Finds the exact paths at build time so we don't hardcode version-specific paths

set -e

echo "=== Starting CyAssure patch ==="

# ── Find Node-RED editor paths ─────────────────────────────────────────────────
EDITOR_ROOT=$(find /usr/src/node-red/node_modules -name "editor-client" -type d 2>/dev/null | head -1)
if [ -z "$EDITOR_ROOT" ]; then
  EDITOR_ROOT=$(find / -path "*/node_modules/@node-red/editor-client" -type d 2>/dev/null | head -1)
fi
echo "Editor root: $EDITOR_ROOT"

PUBLIC="$EDITOR_ROOT/public"
IMAGES="$PUBLIC/red/images"
TEMPLATES=$(find /usr/src/node-red/node_modules -name "*.mustache" 2>/dev/null | head -5)

echo "Public dir: $PUBLIC"
echo "Images dir: $IMAGES"
ls "$IMAGES" | grep -i "node-red\|logo" || true

# ── 1. Replace login logo ──────────────────────────────────────────────────────
# Find the exact login image Node-RED uses
LOGIN_IMG=$(find "$IMAGES" -name "node-red.png" 2>/dev/null | head -1)
if [ -n "$LOGIN_IMG" ]; then
  echo "Replacing login logo: $LOGIN_IMG"
  cp /patches/logo-login.png "$LOGIN_IMG"
else
  echo "WARNING: Could not find node-red.png login image"
  # Try alternate locations
  find "$PUBLIC" -name "*.png" | head -20
fi

# ── 2. Replace header/editor logo ─────────────────────────────────────────────
LOGO_256=$(find "$IMAGES" -name "node-red-256.png" 2>/dev/null | head -1)
if [ -n "$LOGO_256" ]; then
  echo "Replacing 256 logo: $LOGO_256"
  cp /patches/logo.png "$LOGO_256"
fi

LOGO_ICON=$(find "$IMAGES" -name "node-red-icon.png" 2>/dev/null | head -1)
if [ -n "$LOGO_ICON" ]; then
  echo "Replacing icon logo: $LOGO_ICON"
  cp /patches/logo.png "$LOGO_ICON"
fi

# ── 3. Replace favicon ────────────────────────────────────────────────────────
FAVICON=$(find "$PUBLIC" -name "favicon.ico" -o -name "favicon.png" 2>/dev/null | head -1)
if [ -n "$FAVICON" ]; then
  echo "Replacing favicon: $FAVICON"
  cp /patches/favicon.png "$FAVICON"
fi

# ── 4. Patch all HTML/mustache templates — replace Node-RED text with CyAssure ─
find /usr/src/node-red/node_modules/@node-red -name "*.html" -o -name "*.mustache" 2>/dev/null | \
  xargs grep -l "Node-RED" 2>/dev/null | while read f; do
    echo "Patching text in: $f"
    sed -i 's/Node-RED/CyAssure/g' "$f"
  done

# ── 5. List all images so we can see what's there ─────────────────────────────
echo "=== All images in editor ==="
find "$IMAGES" -type f | sort

echo "=== Patch complete ==="
