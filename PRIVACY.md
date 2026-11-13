# Privacy Policy — Lichess Look for Chess.com

_Last updated: 2026-11-14_

Lichess Look for Chess.com ("the extension") does not collect, store, transmit or sell any personal or usage data.

- **No data collection.** The extension does not read page content, game data, account information, browsing history or any other information from chess.com or any other site.
- **No network requests.** The extension does not contact any server. All images and sounds it uses are bundled inside the extension.
- **Local settings only.** Your on/off choices (master switch, board colors, pieces, arrows, sounds, check sound) are saved with `chrome.storage.local` on your device and never leave it.
- **No analytics, ads or tracking.**

## What the permissions are used for

| Permission | Purpose |
|---|---|
| `declarativeNetRequest` | Redirects chess.com sound files (e.g. `move-self.mp3`) to the lichess sounds bundled with the extension. Matching happens inside Chrome; the extension never sees the requests. |
| `scripting` | Registers and unregisters the extension's stylesheets on chess.com when you toggle board colors, pieces or arrows on or off. No scripts are injected into pages. |
| `storage` | Saves your on/off settings locally. |
| Host access to `chess.com` and `chesscomfiles.com` | Required to apply the stylesheet on chess.com and to redirect sound files served from these domains. |

## Contact

Questions about this policy: open an issue in the project repository or write to the contact email listed on the Chrome Web Store page.
