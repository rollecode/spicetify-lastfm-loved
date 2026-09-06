# ❤️ Last.fm play counts and loved tracks for Spotify

[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Spotify](https://img.shields.io/badge/Spotify-1ED760?style=for-the-badge&logo=spotify&logoColor=white)](https://spicetify.app/)
[![Last.fm](https://img.shields.io/badge/Last.fm-D51007?style=for-the-badge&logo=last.fm&logoColor=white)](https://last.fm/) ![Version](https://img.shields.io/badge/version-2.1.0-blue?style=for-the-badge)

A [Spicetify](https://github.com/spicetify) extension that shows your Last.fm play count and loved status on every track row in Spotify, with clickable hearts.

![image](https://github.com/user-attachments/assets/f8e4182c-4f5f-47de-b280-5aa0327cfe3e)

## Features

- Real **Loved** and **Your plays** columns in track lists, with headers
- A loved heart next to the plus button in the now playing bar
- Click any heart to love or unlove the track on Last.fm
- Unloved rows stay bare until you hover them, like Spotify's own add button
- Your whole library is synced into a local cache, so rendering makes no network calls
- New scrobbles are picked up once a minute, loves every five minutes
- No custom columns, so it does not fight other extensions such as sort-play

## How it works

The extension syncs `user.getTopTracks` and `user.getLovedTracks` into IndexedDB once, then keeps that cache warm with `user.getRecentTracks`. Drawing a row is a local map lookup. Only loving and unloving hits the network at click time.

Rows are found through role and aria attributes rather than Spotify's obfuscated class names, so a Spotify update does not silently kill the hearts. The two columns are added by extending Spotify's own `--grid-template-columns` custom property, so widths stay responsive and no other extension's layout is rewritten.

## Setup

### 1. Create a Last.fm API account

Go to [last.fm/api/account/create](https://www.last.fm/api/account/create) and fill in any name and description. Note the **API key** and **shared secret**.

### 2. Install the extension

```bash
cd $HOME/.config/spicetify/Extensions
git clone https://github.com/rollecode/spicetify-lastfm-loved.git
ln -s $(pwd)/spicetify-lastfm-loved/lastfmLoved.js .
spicetify config extensions lastfmLoved.js
spicetify apply
```

On Windows the extensions directory is `%APPDATA%\spicetify\Extensions`.

### 3. Connect

1. Open the Spicetify menu in Spotify and pick **Last.fm loved**
2. Paste the API key and shared secret
3. Press **Connect**, approve the extension in the browser tab that opens

The extension fetches the session key itself and starts the first sync. A full sync of a large library takes a few minutes and runs in the background.

### 4. Optional: survive profile resets

Spotify occasionally resets its own profile, which clears local storage and with it your credentials. To make that harmless, drop the same values in a file the extension reads when local storage is empty:

```json
{
  "apiKey": "...",
  "sharedSecret": "...",
  "username": "...",
  "sessionKey": "..."
}
```

Save it as `extensions/lastfm-loved-config.json` inside the patched Spotify bundle, mode 600. Keep a copy outside the bundle, since `spicetify apply` rewrites that directory.

## Usage

- Subdued heart: not loved on Last.fm
- Green heart: loved on Last.fm
- Number next to the heart: your play count
- Click the heart to toggle

**Full resync** in the config modal rebuilds the cache from scratch.

## Troubleshooting

### Nothing renders

Open the config modal. If it says not connected, the credentials are missing. If it shows a track count of zero, press Full resync and watch for a notification.

### Counts look stale

The cache refreshes fully once a day and follows new scrobbles every minute. Full resync forces it.

### Hearts vanished after a Spotify update

Re-run `spicetify apply`. A Spotify update replaces the client and removes the patch.

## Privacy

Credentials live in the client's local storage and the cache in IndexedDB, both on your machine. The only outbound traffic is to the Last.fm API.

## Development

```bash
ln -s $(pwd)/lastfmLoved.js ~/.config/spicetify/Extensions/
spicetify config extensions lastfmLoved.js
spicetify apply
```

`Spicetify.lastfmLoved` exposes `plays`, `loved`, `lookup`, `readRow`, `pageArtist`, `fullSync` and `repaint` in the console for debugging.

For a fast iteration loop, run `spicetify enable-devtools`, then copy the file straight into the patched bundle and reload the renderer instead of re-applying:

```bash
cp lastfmLoved.js <spotify-install>/Apps/xpui/extensions/lastfmLoved.js
```
