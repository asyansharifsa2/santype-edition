#!/bin/bash
# ============================================================================
#   SANTYPE EDITION - 1-Click Installer (macOS)
#   Adobe After Effects & Adobe Premiere Pro CEP Extension
# ============================================================================

set -e

# 1. Ensure script runs from its own directory
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "============================================================================"
echo "  SANTYPE EDITION - 1-Click Installer (macOS)"
echo "  Adobe After Effects & Adobe Premiere Pro CEP Extension"
echo "============================================================================"
echo ""

# Resolve source directory
SRC_DIR="$SCRIPT_DIR"
if [ -f "$SRC_DIR/TextAnimator/CSXS/manifest.xml" ]; then
    SRC_DIR="$SRC_DIR/TextAnimator"
fi

echo "[1/5] Verifying package files..."
if [ ! -f "$SRC_DIR/CSXS/manifest.xml" ] || [ ! -f "$SRC_DIR/index.html" ] || [ ! -f "$SRC_DIR/host/host.jsx" ]; then
    echo "[ERROR] Required files (CSXS/manifest.xml or host/host.jsx) not found in: $SRC_DIR"
    echo "Please make sure the entire ZIP archive has been extracted before running."
    read -n 1 -s -r -p "Press any key to exit... "
    echo ""
    exit 1
fi
echo "      Package verified: $SRC_DIR"

# 2. Target CEP directory on macOS (user-level, no sudo required)
CEP_ROOT="$HOME/Library/Application Support/Adobe/CEP/extensions"
TARGET_DIR="$CEP_ROOT/TextAnimator"
STAGING_DIR="$CEP_ROOT/TextAnimator_staging"
BACKUP_DIR="$CEP_ROOT/TextAnimator_backup"

mkdir -p "$CEP_ROOT"

echo "[2/5] Staging extension files..."
rm -rf "$STAGING_DIR"
mkdir -p "$STAGING_DIR"

# Copy files to staging
if command -v rsync >/dev/null 2>&1; then
    rsync -a --exclude='.git' --exclude='node_modules' --exclude='.DS_Store' --exclude='*.zip' "$SRC_DIR/" "$STAGING_DIR/"
else
    cp -R "$SRC_DIR/"* "$STAGING_DIR/" 2>/dev/null || true
    cp -R "$SRC_DIR/".[!.]* "$STAGING_DIR/" 2>/dev/null || true
fi

if [ ! -f "$STAGING_DIR/CSXS/manifest.xml" ]; then
    echo "[ERROR] Staging verification failed. Installation aborted."
    rm -rf "$STAGING_DIR"
    read -n 1 -s -r -p "Press any key to exit... "
    echo ""
    exit 2
fi

echo "[3/5] Installing extension..."
# Backup previous installation if present
rm -rf "$BACKUP_DIR"
if [ -d "$TARGET_DIR" ]; then
    mv "$TARGET_DIR" "$BACKUP_DIR"
fi

# Activate staged installation
mv "$STAGING_DIR" "$TARGET_DIR"

if [ -f "$TARGET_DIR/CSXS/manifest.xml" ]; then
    rm -rf "$BACKUP_DIR"
else
    echo "[ERROR] Post-install verification failed. Restoring previous version..."
    [ -d "$BACKUP_DIR" ] && mv "$BACKUP_DIR" "$TARGET_DIR"
    read -n 1 -s -r -p "Press any key to exit... "
    echo ""
    exit 3
fi

echo "[4/5] Configuring Adobe CEP preferences (PlayerDebugMode=1)..."
# Enable PlayerDebugMode=1 for Adobe CSXS.7 through CSXS.18
for v in 7 8 9 10 11 12 13 14 15 16 17 18; do
    defaults write com.adobe.CSXS.$v PlayerDebugMode 1 2>/dev/null || true
done
echo "      CSXS PlayerDebugMode=1 enabled!"

echo "[5/5] Setting file permissions & removing macOS Gatekeeper quarantine..."
# Remove macOS quarantine attribute from installed extension
xattr -dr com.apple.quarantine "$TARGET_DIR" 2>/dev/null || true
chmod -R u+rwX "$TARGET_DIR" 2>/dev/null || true

# Ensure bundled binaries are executable
if [ -d "$TARGET_DIR/bin" ]; then
    find "$TARGET_DIR/bin" -type f -exec chmod +x {} + 2>/dev/null || true
fi

echo ""
echo "============================================================================"
echo "  SUCCESS: SANTYPE EDITION HAS BEEN INSTALLED!"
echo "  Location: $TARGET_DIR"
echo ""
echo "  Next Steps:"
echo "  1. Launch (or restart) Adobe After Effects / Premiere Pro."
echo "  2. Open: Window > Extensions > SANTYPE."
echo "============================================================================"
echo ""
read -n 1 -s -r -p "Press any key to close this window... "
echo ""
exit 0
