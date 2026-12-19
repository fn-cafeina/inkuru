<img src="assets/icon.png" alt="Inkuru" width="120" />

# Inkuru

Manga for Android, nothing in the way.

[![Download APK](https://img.shields.io/github/v/release/fn-cafeina/inkuru?label=Download%20APK&style=for-the-badge&labelColor=0d1117&color=2ea44f)](https://github.com/fn-cafeina/inkuru/releases/latest)
[![License](https://img.shields.io/github/license/fn-cafeina/inkuru?style=for-the-badge&labelColor=0d1117)](LICENSE)

Inkuru is a small manga reader for a phone. There is a catalog to look through,
a list of what you are reading, and a reader that remembers the page you
stopped on. Nothing to sign in to.

<div align="center">

<img src="docs/screenshots/01-explorar.jpg" width="30%" alt="Explorar: el catálogo, con buscador y filtros" />
<img src="docs/screenshots/02-detalle.jpg" width="30%" alt="Detalle: sinopsis, géneros, progreso y relacionados" />
<img src="docs/screenshots/03-biblioteca.jpg" width="30%" alt="Biblioteca: lo que guardaste" />

</div>

> [!WARNING]
> Inkuru hosts nothing. It reads from one site, so if that site is not reachable
> from your network, chapters will not load.

## Download

[Grab the latest APK](https://github.com/fn-cafeina/inkuru/releases/latest), let your
browser install it when Android asks, and open the file. Builds cover both 32-
and 64-bit ARM phones.

After that the app updates itself: Settings checks for a new version and
installs it.

## Features

- **Library first.** Inkuru starts on the series you saved. Tap the bookmark on
  a series page and it lands there.
- **Something to browse.** The discover tab loads the catalog page by page.
  Type and it searches; genre, demographic, type and status filter the grid.
- **It remembers.** The series page shows how much you read and a button that
  takes you to the chapter where you stopped. Every chapter row shows your
  progress in it.
- **Read how you like.** Webtoon, paged left to right, paged right to left,
  fit screen or fit width, and pinch to zoom.
- **Read it later.** Download a chapter and it opens from your phone with no
  connection, even when the site is down. Settings chooses how many download
  at once.
- **No setup.** No account and no ads. Dark, portrait, and the reading settings
  are one tap away while you read.

## Your data

Saved series, reading progress and downloads live on the phone. There is no
account, no sync, and no server of ours holding a copy.

## Build it

```bash
bun install
bun run android
```

Needs bun and Expo Go (SDK 58) from Google Play. `AGENTS.md` covers the code
and the release process.

## License

MIT. See [LICENSE](LICENSE).

Inkuru is an independent client, unaffiliated with any site it reads. Content
belongs to its authors and rightsholders.
