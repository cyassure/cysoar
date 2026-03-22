#!/bin/bash
set -e

echo "==> Wiping ALL old cycentra containers, images and volumes..."
docker rm -f cycentra-node-red 2>/dev/null || true
docker rmi cycentra/node-red:latest 2>/dev/null || true
docker volume rm cycentra-nodered_cycentra-data cycentra-v2_cycentra-data cycentra-v3_cycentra-data 2>/dev/null || true
docker volume ls | grep cycentra | awk '{print $2}' | xargs docker volume rm 2>/dev/null || true
docker builder prune -f

echo "==> Building fresh..."
docker compose build --no-cache --progress=plain

echo "==> Starting..."
docker compose up -d

echo "==> Waiting 8s..."
sleep 8

echo "==> Checking /auth/login response (must contain image field)..."
curl -s http://localhost:1880/auth/login

echo ""
docker logs cycentra-node-red | tail -20

echo ""
echo "✅ Open http://localhost:1880"
echo "   Username: admin"
echo "   Password: cycentra2024"
