<p align="center">
  <img src="docs/banner.en.png" width="1280" alt="OnePick for zeta: three long replies become three short names you pick with a number key">
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-d0d7de?style=for-the-badge" alt="한국어"></a> <a href="README.en.md"><img src="https://img.shields.io/badge/English-6d28d9?style=for-the-badge" alt="English"></a> <a href="README.ja.md"><img src="https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-d0d7de?style=for-the-badge" alt="日本語"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome_Extension-MV3-4285F4?logo=googlechrome&style=flat-square&logoColor=white" alt="Chrome Extension MV3">
  <img src="https://img.shields.io/badge/JavaScript-no_build-E0A800?logo=javascript&style=flat-square&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/FastAPI-server-009688?logo=fastapi&style=flat-square&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Claude-Haiku_5.5-D97757?logo=claude&style=flat-square&logoColor=white" alt="Claude Haiku 5.5">
  <img src="https://img.shields.io/badge/Docker-OCI-2496ED?logo=docker&style=flat-square&logoColor=white" alt="Docker">
</p>

A Chrome extension that lets you **pick a reply in zeta with one number key**, without reading every long suggestion.

<p align="center">
  <img src="docs/demo.en.gif" width="720" alt="Demo: three long replies become short names, and a number key inserts the full reply">
  <br><sub>The real extension code running on a sample chat.</sub>
</p>

| ⚡ zeta suggestions (제타 추천) | ✨ AI suggestions (AI 추천) |
| --- | --- |
| Shortens zeta's three suggested replies into short names. Picking one inserts the full original text. | The AI writes three new scenes that continue the chat. |

📄 [Project notes (PDF, Korean)](docs/guide.pdf): why I built it and what was hard

## 📦 Install

1. Click **Code → Download ZIP** on this page and unzip the file.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the folder that contains `manifest.json`.

> [!TIP]
> No API key or other setup is needed.

## 🎮 Run

Sign in to [zeta](https://zeta-ai.io/ko) and open a chat room. If one was already open, reload the page.
The extension's text is in Korean, and it works on the Korean version of zeta.

| Key | What it does |
| --- | --- |
| <kbd>1 · 2 · 3</kbd> | Put that suggestion in the message box. Press another number to switch. |
| <kbd>Enter</kbd> | Send |
| <kbd>Tab</kbd> | Accept the suggestion previewed in gray |
| <kbd>4</kbd> | Get new AI suggestions |
| <kbd>5</kbd> | Switch between zeta suggestions and AI suggestions |

> [!NOTE]
> While you are typing your own message, number keys type numbers as usual.

> [!IMPORTANT]
> Each new reply uses one of zeta's free suggestions. When they run out, the extension stops, so it never spends your Pieces (피스).

## 🔒 Privacy

- zeta suggestions send the three suggested replies, and AI suggestions send up to 20 recent messages, to the Anthropic API through the suggestion server.
- The server does not store chats. To count daily usage, it keeps a scrambled form of your IP address for that day only.

## 🛠️ Code

```mermaid
flowchart LR
  A["🧩 Extension"] --> B["☁️ Suggestion server<br/>holds the API key<br/>limits usage"] --> C["✨ Claude<br/>Haiku 5.5"]
  style A fill:#6d28d9,stroke:#6d28d9,color:#fff
  style B fill:#db2777,stroke:#db2777,color:#fff
  style C fill:#c2410c,stroke:#c2410c,color:#fff
```

<details>
<summary><b>What each file does</b></summary>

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
