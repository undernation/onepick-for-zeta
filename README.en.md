<p align="center">
  <img src="docs/banner.en.png" width="1280" alt="OnePick for zeta — 3 long replies → 3 short names with number keys">
</p>

<div align="center">

[한국어](README.md) · **English** · [日本語](README.ja.md)

</div>

A Chrome extension that lets you **pick a reply in zeta with one number key**, without reading every long suggestion.

| Before | With OnePick |
| --- | --- |
| ![Three long suggested replies to read](docs/before.png) | ![Three short names to choose from](docs/after.png) |

<sub>The real extension code running on a sample chat.</sub>

[Project notes (PDF, Korean)](docs/guide.pdf): why I built it and what was hard

## Install

1. Click **Code → Download ZIP** on this page and unzip the file.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the folder that contains `manifest.json`.

No API key or other setup is needed.

## Run

Sign in to [zeta](https://zeta-ai.io/ko) and open a chat room. If one was already open, reload the page.
The extension's text is in Korean, and it works on the Korean version of zeta.

| Key | What it does |
| --- | --- |
| <kbd>1 · 2 · 3</kbd> | Put that suggestion in the message box. Press another number to switch. |
| <kbd>Enter</kbd> | Send |
| <kbd>Tab</kbd> | Accept the suggestion previewed in gray |
| <kbd>4</kbd> | Get new AI suggestions |
| <kbd>5</kbd> | Switch between zeta suggestions and AI suggestions |

- **zeta suggestions (제타 추천)**: shortens zeta's three suggested replies into short names. Picking one inserts the full original text.
- **AI suggestions (AI 추천)**: the AI writes three new scenes that continue the chat.
- While you are typing your own message, number keys type numbers as usual.
- Each new reply uses one of zeta's free suggestions. When they run out, the extension stops, so it never spends your Pieces (피스).

## Privacy

- zeta suggestions send the three suggested replies, and AI suggestions send up to 20 recent messages, to the Anthropic API through the suggestion server.
- The server does not store chats. To count daily usage, it keeps a scrambled form of your IP address for that day only.

<details>
<summary><b>Code</b></summary>

```text
Extension → suggestion server (holds the API key, limits usage) → Claude Haiku 5.5
```

| File | What it does |
| --- | --- |
| `src/main.js` | Buttons and shortcuts |
| `src/zeta.js` | Reads the zeta page and fills the message box |
| `src/ai.js`, `src/background.js` | Requests to the suggestion server |
| `src/recommend.js`, `src/scenes.js` | Built-in suggestions for when the AI does not answer |
| `src/outer.js` | Keeps number keys working after a click outside the chat |
| `server/` | Suggestion server (FastAPI). [How to run your own](server/README.md) (Korean) |

Run the tests with `node --test`.

</details>
