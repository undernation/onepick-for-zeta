// 제타 화면을 읽고 쓰는 코드는 모두 이 파일에만 둔다.
// 제타 화면이 바뀌어 고장 나면 여기만 고치면 된다.
const zdZeta = {
  composer: () => document.querySelector('[data-testid="composer-input-box"]'),
  input: () => zdZeta.composer()?.querySelector("textarea") ?? null,
  log: () => document.querySelector('[role="log"]'),

  seen: [], // 지금까지 읽은 메시지. 탭을 닫으면 사라진다

  // 지금까지의 대화를 오래된 순서로 준다. 제타는 화면에서 먼 메시지를 지우므로, 전에 읽은 것에 이어 붙인다.
  messages() {
    return (zdZeta.seen = zdZeta.join(zdZeta.seen, zdZeta.onPage()));
  },

  // 겹치는 곳부터는 지금 페이지의 내용으로 바꾼다. 겹치는 곳이 없으면 다른 대화방이므로 새로 시작한다.
  join(before, now) {
    const at = before.findIndex((m) => m.key === now[0]?.key);
    return [...before.slice(0, Math.max(at, 0)), ...now].slice(-40);
  },

  // 지금 페이지에 있는 메시지를 위에서 아래 순서로 읽는다.
  onPage() {
    const log = zdZeta.log();
    if (!log) return [];
    return [...log.querySelectorAll("[data-index]")]
      .filter((el) => !/^(first-guide|intro-|player-character-)/.test(el.dataset.key)) // 안내 문구는 대화가 아니다
      .map((el) => ({
        key: el.dataset.key, // 제타가 메시지마다 붙이는 이름표
        top: el.getBoundingClientRect().top,
        mine: Boolean(el.querySelector(".self-end.rounded-l-xl")), // 내 말풍선은 오른쪽에 붙는다
        text: zdZeta.cleanText(el.innerText),
      }))
      .filter((m) => m.text)
      .sort((a, b) => a.top - b.top);
  },

  // 말풍선 옆의 모델 이름(zeta 등)은 이야기가 아니므로 뺀다.
  cleanText(text) {
    return (text || "")
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !/^(zeta|koji|luca)$/i.test(line))
      .join("\n");
  },

  // 내가 마지막으로 보낸 말 다음에 온 답장
  lastReply() {
    const all = zdZeta.messages();
    const lastMine = all.map((m) => m.mine).lastIndexOf(true);
    return all.slice(lastMine + 1).map((m) => m.text).join("\n");
  },

  // 대화 맨 아래(최신 메시지)를 보고 있는지. 제타는 화면 밖의 메시지를 지우므로 위로 올리면 마지막 답장을 알 수 없다.
  atBottom() {
    const log = zdZeta.log();
    if (!log) return false;
    const reversed = getComputedStyle(log).flexDirection === "column-reverse"; // 이때는 맨 아래가 scrollTop 0이다
    const below = reversed ? Math.abs(log.scrollTop) : log.scrollHeight - log.clientHeight - log.scrollTop;
    return below < 80;
  },

  // 빈 입력창에 보이는 회색 안내 글을 바꾼다.
  setHint(text) {
    const input = zdZeta.input();
    if (!input || input.placeholder === text) return;
    input.placeholder = text;
    if (!input.value) input.dispatchEvent(new Event("input", { bubbles: true })); // 제타가 글 길이에 맞춰 입력창 높이를 다시 잰다
  },

  // 대화방은 제타 페이지 안의 iframe이라, 커서가 바깥 페이지에 있으면 숫자키가 들어오지 않는다.
  takeFocus() {
    if (document.hasFocus()) return;
    window.focus();
    zdZeta.input()?.focus({ preventScroll: true });
  },

  // ── 제타가 만드는 추천 답장('무료' 버튼) ──
  replyButton: () => zdZeta.composer()?.querySelector('button[aria-label="Suggested replies"]') ?? null,
  replyPanel: () => document.querySelector('[data-testid="bottom-panel-slot"]'),
  panelOpen: () => Boolean(zdZeta.replyPanel()) && zdZeta.replyPanel().getAttribute("aria-hidden") !== "true",
  freeLeft: () => zdZeta.replyPanel()?.querySelector("[data-remain-count]")?.dataset.remainCount, // 오늘 남은 무료 횟수

  // 지금까지 만들어진 답장 묶음들. 닫혀 있어도 제타가 화면 뒤에 남겨 둔다. 마지막이 가장 최근 것이다.
  replySets() {
    const sets = [...(zdZeta.replyPanel()?.querySelectorAll("[data-paused]") ?? [])];
    return sets.map((set) => [...set.querySelectorAll("button")].map(zdZeta.replyText)).filter((set) => set.length);
  },

  // 카드의 글을 원래 모양으로 되돌린다. 제타는 *지문*을 기울임(em)으로 바꿔 그린다.
  replyText(card) {
    const copy = card.cloneNode(true);
    copy.querySelectorAll("em").forEach((em) => em.replaceWith(`*${em.textContent}*`));
    copy.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
    copy.querySelectorAll("p").forEach((p) => p.append("\n"));
    return copy.textContent.replace(/\n{2,}/g, "\n").trim();
  },

  // '무료' 버튼을 대신 눌러 답장 3개를 읽는다.
  // 무료가 끝나면 누르는 순간 피스가 들기 때문에, 무료인 것이 확실할 때만 누른다.
  reading: null,
  suggestedReplies() {
    zdZeta.reading ??= zdZeta.readReplies().finally(() => (zdZeta.reading = null)); // 두 번 누르지 않는다
    return zdZeta.reading;
  },
  async readReplies() {
    const latest = () => zdZeta.replySets().at(-1);
    if (latest()) return { replies: latest() };
    // 방에 막 들어왔을 때는 제타가 무료 횟수를 확인하느라 버튼에 글자가 없다. 글자가 나올 때까지 기다린다.
    const ready = () => !zdZeta.replyButton()?.disabled && zdZeta.replyButton()?.textContent.trim();
    await zdZeta.until(ready, 5000);
    if (latest()) return { replies: latest() };
    const button = zdZeta.replyButton();
    if (!ready() || zdZeta.panelOpen()) return { error: "noReplies" };
    if (zdZeta.freeLeft() === "0" || !button.textContent.includes("무료")) return { error: "paid" };

    // 제타는 답장이 준비되면 추천 창을 연다. 열리는 순간, 화면에 그려지기 전에 닫아서 보이지 않게 한다.
    let opened = false;
    const closer = new MutationObserver(() => {
      if (!zdZeta.panelOpen()) return;
      opened = true;
      zdZeta.log()?.click(); // 대화 쪽을 누르면 창이 닫힌다
    });
    closer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-hidden"] });
    button.click();
    await zdZeta.until(() => opened && latest(), 20000);
    closer.disconnect();
    return latest() ? { replies: latest() } : { error: "noReplies" };
  },

  // check가 참이 될 때까지 기다린다. 시간이 지나면 false를 준다.
  async until(check, ms) {
    for (const end = Date.now() + ms; Date.now() < end; ) {
      if (check()) return true;
      await new Promise((done) => setTimeout(done, 50));
    }
    return false;
  },

  // 입력창의 글을 통째로 바꾼다. 보내지는 않는다.
  putText(text) {
    const input = zdZeta.input();
    if (!input || input.disabled) return false;
    input.focus();
    input.select();
    // 사람이 붙여 넣은 것처럼 바꾼다. 그래서 Cmd+Z(Ctrl+Z)로 전에 쓰던 글을 되돌릴 수 있다.
    document.execCommand("insertText", false, text);
    if (input.value === text) return true;
    // 위 방법이 막히면 값을 직접 바꾼다. 제타는 React로 만들어져서 input 이벤트로 알려야 한다.
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  },
};

if (typeof module !== "undefined") module.exports = { zdZeta };
