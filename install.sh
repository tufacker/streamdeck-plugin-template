#!/usr/bin/env zsh
# Installs the built plugin into the Stream Deck app and restarts the app (macOS).
#   npm run verify && ./install.sh
# The installed copy is backed up to archive/ first. Restarting the app
# interrupts anything running on your decks.
set -euo pipefail

script_dir=${0:A:h}
uuid=$(node -p 'require(process.argv[1]).streamDeck.uuid' "$script_dir/package.json")
if [[ ! "$uuid" =~ '^[a-z0-9]+(\.[a-z0-9][a-z0-9-]*)+$' ]]; then
  echo "package.json streamDeck.uuid isn't a valid plugin ID: '$uuid'"; exit 1
fi
plugin_name="$uuid.sdPlugin"
plugin_src="$script_dir/$plugin_name"
plugins_dir="$HOME/Library/Application Support/com.elgato.StreamDeck/Plugins"
plugin_dst="$plugins_dir/$plugin_name"

if [[ ! -f "$plugin_src/manifest.json" || ! -f "$plugin_src/bin/plugin.js" ]]; then
  echo "Build first: npm run verify (missing $plugin_name/manifest.json or bin/plugin.js)"; exit 1
fi
if [[ -L "$plugin_dst" ]]; then
  echo "The installed plugin is linked to a project (npx streamdeck link). Restart it with"
  echo "  npx streamdeck restart $uuid"
  echo "or unlink it first: npx streamdeck unlink $uuid"; exit 1
fi

if [[ -d "$plugin_dst" ]]; then
  backup="$script_dir/archive/installed-$(date +%Y%m%d-%H%M%S)/$plugin_name"
  mkdir -p "${backup:h}"
  ditto "$plugin_dst" "$backup"
  echo "Backed up the installed copy to ${backup#"$script_dir"/}"
fi

# --delete only inside this plugin's own folder (both paths end in $plugin_name/).
mkdir -p "$plugin_dst"
rsync -a --delete --exclude '.DS_Store' --exclude 'logs' "$plugin_src/" "$plugin_dst/"

osascript -e 'tell application id "com.elgato.StreamDeck" to quit' >/dev/null 2>&1 || true
for _ in {1..20}; do pgrep -xq "Stream Deck" || break; sleep 0.5; done
open -b com.elgato.StreamDeck || { sleep 2; open -b com.elgato.StreamDeck; }

echo "Installed $plugin_name"
