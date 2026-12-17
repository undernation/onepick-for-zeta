<p align="center">
  <img src="docs/banner.ko.png" width="1280" alt="원픽 for zeta — 긴 답장 3개 → 숫자로 고르는 짧은 이름 3개">
</p>

<div align="center">

**한국어** · [English](README.en.md) · [日本語](README.ja.md)

</div>

제타의 긴 추천 답장을 **숫자 하나로 고르는** 크롬 익스텐션입니다.

| 원래 화면 | 원픽을 켠 화면 |
| --- | --- |
| ![긴 추천 답장 3개를 읽어야 하는 화면](docs/before.png) | ![짧은 이름 3개에서 고르는 화면](docs/after.png) |

<sub>예시 대화에서 실제 익스텐션 코드를 실행한 화면입니다.</sub>

[설명서 PDF](docs/guide.pdf): 왜 만들었고, 무엇이 어려웠는지

## 설치

1. 이 페이지의 **Code → Download ZIP**을 눌러 내려받고 압축을 풉니다.
2. 크롬 주소창에 `chrome://extensions`를 입력하고 오른쪽 위 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다**를 누르고, `manifest.json`이 들어 있는 폴더를 고릅니다.

API 키나 다른 설정은 필요 없습니다.

## 실행

[제타](https://zeta-ai.io/ko)에 로그인하고 대화방을 엽니다. 이미 열려 있었다면 새로고침합니다.

| 키 | 하는 일 |
| --- | --- |
| <kbd>1 · 2 · 3</kbd> | 추천을 골라 입력창에 넣기. 다시 누르면 다른 추천으로 바뀝니다. |
| <kbd>Enter</kbd> | 보내기 |
| <kbd>Tab</kbd> | 회색으로 미리 보이는 추천 넣기 |
| <kbd>4</kbd> | AI 추천 새로 받기 |
| <kbd>5</kbd> | 제타 추천 ↔ AI 추천 바꾸기 |

- **제타 추천**: 제타가 만든 답장 3개를 짧은 이름으로 줄여 보여 줍니다. 고르면 원문이 들어갑니다.
- **AI 추천**: 대화에 이어질 새 장면 3개를 AI가 짓습니다.
- 글을 직접 쓰는 중에는 숫자가 그대로 입력됩니다.
- 답장이 올 때마다 제타의 무료 추천 횟수를 하나 씁니다. 무료가 끝나면 멈추므로 피스는 쓰지 않습니다.

## 개인정보

- 제타 추천은 추천 답장 3개를, AI 추천은 최근 메시지 20개까지를 추천 서버를 거쳐 Anthropic API로 보냅니다.
- 추천 서버는 대화를 저장하지 않습니다. 사용 횟수를 세려고 접속 주소를 알아볼 수 없는 값으로 바꿔 그날만 보관합니다.

<details>
<summary><b>코드</b></summary>

```text
익스텐션 → 추천 서버(API 키 보관, 횟수 제한) → Claude Haiku 5.5
```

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
