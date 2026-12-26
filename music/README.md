# Shiftline music library

Run `npm run music` to check the recordings, artwork and in-game files. Open `listen.html` to compare the public recordings. A failed check leaves the previous pages intact.

- `library.json` lists every track: who it is for, title, versions, length, where it came from, and its album status.
- `takes/` holds the best-quality files of the character themes (192 kbps MP3). Use these for a soundtrack.
- `../assets/themes/` and `../assets/cinder-rush.mp3` are the copies the game plays. The theme copies are smaller (96 kbps).
- `../alternates/` holds the other version of Cinder Rush.
- `themes.mjs` has the prompt for each theme. `npm run themes -- ash` makes a new take and bills Google Cloud.

## Choosing the soundtrack

Set `status` in `library.json` to `pick`, `maybe` or `no`, then run `npm run music` to rebuild the page.
After adding a new take, add it to `library.json` too.

## Private previews

Keep temporary recordings in `spawn-temp/`. To compare them with the public versions, list the extras in `library.local.json`, keyed by track ID. For example

```json
{
  "ash": [
    { "label": "Draft", "file": "music/spawn-temp/ash.mp3", "status": "maybe" }
  ]
}
```

Run `npm run music` and open `listen.local.html` for the combined page. Git ignores the local catalog, combined page and temporary recordings. Check the terms for each source before releasing an album.
