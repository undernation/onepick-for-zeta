<p align="center">
  <img src="docs/banner.ko.png" width="1280" alt="원픽 for zeta: 긴 답장 3개를 짧은 이름 3개로 줄여 숫자로 고르기">
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/%ED%95%9C%EA%B5%AD%EC%96%B4-6d28d9?style=for-the-badge" alt="한국어"></a> <a href="README.en.md"><img src="https://img.shields.io/badge/English-d0d7de?style=for-the-badge" alt="English"></a> <a href="README.ja.md"><img src="https://img.shields.io/badge/%E6%97%A5%E6%9C%AC%E8%AA%9E-d0d7de?style=for-the-badge" alt="日本語"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Chrome_Extension-MV3-4285F4?logo=googlechrome&style=flat-square&logoColor=white" alt="Chrome Extension MV3">
  <img src="https://img.shields.io/badge/JavaScript-no_build-E0A800?logo=javascript&style=flat-square&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/FastAPI-server-009688?logo=fastapi&style=flat-square&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/Claude-Haiku_5.5-D97757?logo=claude&style=flat-square&logoColor=white" alt="Claude Haiku 5.5">
  <img src="https://img.shields.io/badge/Docker-OCI-2496ED?logo=docker&style=flat-square&logoColor=white" alt="Docker">
</p>

제타의 긴 추천 답장을 **숫자 하나로 고르는** 크롬 익스텐션입니다.

<p align="center">
  <img src="docs/demo.ko.gif" width="720" alt="긴 답장 3개가 짧은 이름으로 바뀌고, 숫자를 누르면 입력창에 들어가는 시연">
  <br><sub>예시 대화에서 실제 익스텐션 코드를 실행한 화면입니다.</sub>
</p>

| ⚡ 제타 추천 | ✨ AI 추천 |
| --- | --- |
| 제타가 만든 답장 3개를 짧은 이름으로 줄여 보여 줍니다. 고르면 원문이 들어갑니다. | 대화에 이어질 새 장면 3개를 AI가 짓습니다. |

📄 [설명서 PDF](docs/guide.pdf): 왜 만들었고, 무엇이 어려웠는지

## 📦 설치

1. 이 페이지의 **Code → Download ZIP**을 눌러 내려받고 압축을 풉니다.
2. 크롬 주소창에 `chrome://extensions`를 입력하고 오른쪽 위 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다**를 누르고, `manifest.json`이 들어 있는 폴더를 고릅니다.

> [!TIP]
> API 키나 다른 설정은 필요 없습니다.

## 🎮 실행

[제타](https://zeta-ai.io/ko)에 로그인하고 대화방을 엽니다. 이미 열려 있었다면 새로고침합니다.

| 키 | 하는 일 |
| --- | --- |
| <kbd>1 · 2 · 3</kbd> | 추천을 골라 입력창에 넣기. 다시 누르면 다른 추천으로 바뀝니다. |
| <kbd>Enter</kbd> | 보내기 |
| <kbd>Tab</kbd> | 회색으로 미리 보이는 추천 넣기 |
| <kbd>4</kbd> | AI 추천 새로 받기 |
| <kbd>5</kbd> | 제타 추천 ↔ AI 추천 바꾸기 |

> [!NOTE]
> 글을 직접 쓰는 중에는 숫자가 그대로 입력됩니다.

> [!IMPORTANT]
> 답장이 올 때마다 제타의 무료 추천 횟수를 하나 씁니다. 무료가 끝나면 멈추므로 피스는 쓰지 않습니다.

## 🔒 개인정보

- 제타 추천은 추천 답장 3개를, AI 추천은 최근 메시지 20개까지를 추천 서버를 거쳐 Anthropic API로 보냅니다.
- 추천 서버는 대화를 저장하지 않습니다. 사용 횟수를 세려고 접속 주소를 알아볼 수 없는 값으로 바꿔 그날만 보관합니다.

## 🛠️ 코드

```mermaid
flowchart LR
  A["🧩 익스텐션"] --> B["☁️ 추천 서버<br/>API 키 보관<br/>횟수 제한"] --> C["✨ Claude<br/>Haiku 5.5"]
  style A fill:#6d28d9,stroke:#6d28d9,color:#fff
  style B fill:#db2777,stroke:#db2777,color:#fff
  style C fill:#c2410c,stroke:#c2410c,color:#fff
```

<details>
<summary><b>파일별 역할</b></summary>

| 파일 | 하는 일 |
| --- | --- |
| `src/main.js` | 버튼과 단축키 |
| `src/zeta.js` | 제타 화면 읽기, 입력창에 넣기 |
| `src/ai.js`, `src/background.js` | 추천 서버에 요청하기 |
| `src/recommend.js`, `src/scenes.js` | AI가 답하지 못할 때 쓰는 기본 추천 |
| `src/outer.js` | 대화방 바깥을 눌러도 숫자키가 통하게 하기 |
| `server/` | 추천 서버(FastAPI). [직접 실행하는 방법](server/README.md) |

테스트는 `node --test`로 실행합니다.

</details>
