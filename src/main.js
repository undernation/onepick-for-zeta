// 화면에 버튼 줄을 띄우고, 추천(recommend, ai)과 제타 화면(zeta)을 잇는다.
(() => {
  const bar = document.createElement("div");
  bar.className = "zd-bar";
  bar.hidden = true;

  let scenes = []; // 지금 추천 중인 장면 3개
  let recent = []; // 최근에 보여 준 장면 이름
  let typed = false; // 입력창에 사람이 직접 친 글이 있는지. 있으면 숫자는 글자로 써진다
  let shownFor = null; // 지금 추천이 어떤 답장에 대한 것인지

  function button(text, title, onClick, className = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `zd-btn ${className}`;
    b.textContent = text;
    b.title = title;
    b.addEventListener("mousedown", (e) => e.preventDefault()); // 입력창의 커서를 뺏지 않는다
    b.addEventListener("click", onClick);
    return b;
  }

  const chips = document.createElement("div");
  chips.className = "zd-chips";
  const again = button("4 🎲", "다른 추천 보기", () => showScenes());
  // 추천을 어디서 받을지 고른다. 둘 중 하나만 켜진다.
  // 제타 추천: 제타가 만든 추천 답장을 짧게 줄인 것. AI 추천: AI가 지은 장면.
  let fromZeta = true;
  const aiSource = sourceButton("AI", "AI가 지은 장면 3개를 보여 줘요", false);
  const zetaSource = sourceButton("제타", "'무료' 버튼의 추천 답장 3개를 짧게 줄여 보여 줘요", true);
  const sources = document.createElement("div");
  sources.className = "zd-sources";
  sources.setAttribute("role", "radiogroup");
  sources.setAttribute("aria-label", "추천 방식");
  sources.append("5", aiSource, zetaSource); // 숫자 5를 누르면 바뀐다
  bar.append(chips, again, sources);
  markSource();

  function sourceButton(name, title, zeta) {
    const b = button("", title, () => pickSource(zeta), "zd-source");
    b.innerHTML = `${name}<span> 추천</span>`; // 좁은 화면에서는 이름만 보인다
    b.setAttribute("role", "radio");
    b.setAttribute("aria-label", `${name} 추천`);
    return b;
  }
  function pickSource(zeta) {
    if (zeta === fromZeta) return; // 이미 고른 쪽을 또 눌러도 다시 추천하지 않는다
    fromZeta = zeta;
    markSource();
    showScenes();
  }
  function markSource() {
    aiSource.setAttribute("aria-checked", !fromZeta);
    zetaSource.setAttribute("aria-checked", fromZeta);
    again.disabled = fromZeta; // 주사위는 AI 장면에서만 쓴다
  }

  let asked = 0; // 몇 번째 추천 요청인지. 늦게 온 옛 답을 버리는 데 쓴다
  async function showScenes() {
    const turn = ++asked;
    scenes = []; // 기다리는 동안 옛 추천이 눌리지 않게 한다
    zdZeta.setHint("");
    note(fromZeta ? "⚡ 제타 추천을 줄이는 중…" : "✨ 다음 장면을 떠올리는 중…");
    const next = await (fromZeta ? zetaReplies() : newScenes());
    if (turn !== asked) return;
    if (next.error) note(zdAi.why[next.error]);
    else draw(next);
  }

  async function zetaReplies() {
    const answer = await zdZeta.suggestedReplies();
    return answer.error ? answer : zdAi.shorten(answer.replies);
  }

  async function newScenes() {
    const messages = zdZeta.messages();
    const answer = messages.length ? await zdAi.recommend(messages, recent) : {};
    again.title = answer.error ? zdAi.why[answer.error] ?? zdAi.why.failed : "다른 추천 보기";
    // AI가 답하지 못하면 미리 써 둔 장면에서 고른다.
    const story = messages.slice(-4).map((m) => m.text).join("\n");
    const picked = answer.scenes ?? zdRecommend(ZD_SCENES, story, recent);
    recent = [...recent, ...picked.map((s) => s.label)].slice(-9);
    return picked.map((s) => ({ ...s, text: `*${s.text}*` })); // 별표는 제타에서 지문을 뜻한다
  }

  function note(text) {
    chips.replaceChildren(Object.assign(document.createElement("span"), { className: "zd-note", textContent: text }));
  }

  function draw(next) {
    scenes = next;
    chips.replaceChildren(
      ...scenes.map((s, i) => button(`${i + 1} ${s.icon} ${s.label}`, s.text, () => choose(i), "zd-scene")),
    );
    showHint();
    zdZeta.takeFocus();
  }

  // 첫 번째 추천을 빈 입력창에 회색으로 미리 보여 준다.
  function showHint() {
    if (scenes[0]) zdZeta.setHint(`${scenes[0].text.replace(/[*\n]+/g, " ").trim().slice(0, 240)}  [Tab]`);
  }

  // 입력창의 글을 i번째 추천으로 바꾼다.
  function choose(i) {
    if (scenes[i] && zdZeta.putText(scenes[i].text)) typed = false;
  }

  // 숫자 1·2·3은 장면 고르기, 4는 다시 추천, 5는 AI 추천과 제타 추천 바꾸기. 고른 뒤 Enter로 보낸다.
  // 추천을 넣은 뒤에도 숫자를 눌러 계속 바꿔 볼 수 있다. 직접 글을 치던 중이면 숫자가 그대로 써진다.
  const writing = () => typed && zdZeta.input().value !== "";
  const isShortcut = (key) => ["1", "2", "3", "5"].includes(key) || (key === "4" && !again.disabled);
  function pressNumber(key) {
    if (key === "5") return pickSource(!fromZeta); // 추천이 없을 때도 바꿀 수 있다
    if (scenes.length === 0) return; // 추천을 기다리는 중이면 아무 일도 하지 않는다
    if (key === "4") showScenes();
    else choose(Number(key) - 1);
  }
  document.addEventListener(
    "beforeinput",
    (e) => {
      const input = zdZeta.input();
      if (bar.hidden || e.target !== input) return;
      if (e.inputType !== "insertText" || !isShortcut(e.data) || writing()) {
        typed = true;
        return;
      }
      e.preventDefault(); // 숫자 글자는 입력창에 남기지 않는다
      pressNumber(e.data);
    },
    true,
  );
  // Tab: 회색 추천을 진짜 글로 바꾼다. 한 번 더 누르면 다음 추천으로 넘어간다.
  document.addEventListener(
    "keydown",
    (e) => {
      const input = zdZeta.input();
      if (e.key !== "Tab" || e.shiftKey || e.isComposing || bar.hidden || e.target !== input || !scenes.length || writing()) return;
      e.preventDefault();
      const now = scenes.findIndex((s) => input.value === s.text); // 빈칸이면 -1이라 첫 번째부터 시작
      choose((now + 1) % scenes.length);
    },
    true,
  );
  // 입력창을 누르지 않은 상태에서도 숫자가 통하게 한다.
  document.addEventListener("keydown", (e) => {
    const typing = e.target.closest?.("input, textarea, select, [contenteditable]");
    if (bar.hidden || typing || e.metaKey || e.ctrlKey || e.altKey || !isShortcut(e.key)) return;
    e.preventDefault();
    pressNumber(e.key);
  });

  // 버튼 줄을 입력창 안 맨 아래에 끼운다. 제타가 입력창을 새로 그리면 다시 끼운다.
  // 입력창이 높아진 만큼 제타가 대화를 위로 올려 주므로 글이 가려지지 않는다.
  function place() {
    const box = zdZeta.composer();
    bar.hidden = !zdZeta.input();
    if (bar.hidden) return;
    if (bar.parentNode !== box) box.append(bar);
    showHint(); // 제타가 입력창을 새로 그리면 회색 글도 다시 넣는다
  }

  // 새 답장이 다 나오면(0.8초 동안 글이 그대로면) 추천을 새로 고친다.
  let timer = 0;
  function onChange() {
    place();
    clearTimeout(timer);
    timer = setTimeout(() => {
      place();
      if (bar.hidden || !zdZeta.atBottom()) return; // 지난 대화를 보는 동안에는 새로 추천하지 않는다
      const reply = zdZeta.lastReply();
      if (!reply || reply === shownFor) return;
      shownFor = reply;
      showScenes();
    }, 800);
  }

  let waiting = false;
  new MutationObserver((changes) => {
    if (waiting || changes.every((c) => bar.contains(c.target))) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      onChange();
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
  onChange();
})();
