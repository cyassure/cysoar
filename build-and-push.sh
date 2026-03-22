#!/bin/bash
# ─────────────────────────────────────────────────────────────────────────────
# build-and-push.sh — Build and push CySOAR to ghcr.io/cycentra/cysoar
#
# Usage:
#   ./build-and-push.sh           # builds v0.1 (default)
#   ./build-and-push.sh v0.2      # builds specific version
#
# Prerequisites:
#   export GITHUB_TOKEN=ghp_xxxxxxxxxxxx   (needs write:packages scope)
#   export GITHUB_USER=your-github-username
# ─────────────────────────────────────────────────────────────────────────────
set -e

cd "$(dirname "$0")"

IMAGE_NAME="ghcr.io/cycentra/cysoar"
VERSION="${1:-v0.1}"
# Strip leading 'v' for the numeric version label
VERSION_NUM="${VERSION#v}"
BUILD_DATE=$(date -u +'%Y-%m-%dT%H:%M:%SZ')
BUILD_REF=$(git rev-parse --short HEAD 2>/dev/null || echo "local")

echo "========================================"
echo "  Building CySOAR $VERSION"
echo "========================================"
echo "  Image : $IMAGE_NAME:$VERSION_NUM"
echo "  Also  : $IMAGE_NAME:latest"
echo "  Date  : $BUILD_DATE"
echo "  Ref   : $BUILD_REF"
echo "========================================"
echo ""

# ── Validate env ──────────────────────────────────────────────────────────────
if [ -z "$GITHUB_TOKEN" ]; then
  echo "❌  GITHUB_TOKEN not set."
  echo "    Create a PAT: https://github.com/settings/tokens (write:packages)"
  echo "    Then: export GITHUB_TOKEN=ghp_xxxx"
  exit 1
fi
if [ -z "$GITHUB_USER" ]; then
  echo "❌  GITHUB_USER not set."
  echo "    export GITHUB_USER=your-github-username"
  exit 1
fi

# ── Login ─────────────────────────────────────────────────────────────────────
echo "🔐 Logging in to ghcr.io..."
echo "$GITHUB_TOKEN" | docker login ghcr.io -u "$GITHUB_USER" --password-stdin

# ── Buildx setup ──────────────────────────────────────────────────────────────
docker buildx create --name cysoar-builder --use 2>/dev/null || \
  docker buildx use cysoar-builder 2>/dev/null || true

# ── Build & push ──────────────────────────────────────────────────────────────
echo ""
echo "🔨 Building multi-arch (linux/amd64, linux/arm64)..."
echo ""

docker buildx build \
  --platform linux/amd64,linux/arm64 \
  --file docker/Dockerfile \
  --tag "$IMAGE_NAME:$VERSION_NUM" \
  --tag "$IMAGE_NAME:latest" \
  --build-arg BUILD_DATE="$BUILD_DATE" \
  --build-arg BUILD_VERSION="$VERSION_NUM" \
  --build-arg BUILD_REF="$BUILD_REF" \
  --push \
  .

echo ""
echo "========================================"
echo "✅ Build and Push Complete!"
echo "========================================"
echo ""
echo "📋 Published:"
echo "   $IMAGE_NAME:$VERSION_NUM"
echo "   $IMAGE_NAME:latest"
echo ""
echo "🔍 Verify:"
echo "   docker pull $IMAGE_NAME:$VERSION_NUM"
echo ""
echo "🚀 To use on server:"
echo "   docker pull $IMAGE_NAME:latest"
echo "   docker run -d -p 1880:1880 $IMAGE_NAME:latest"
