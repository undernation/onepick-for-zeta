// AI 서버에 장면 추천과 요약을 부탁한다.
const zdAi = {
  // 보낼 내용: 최근 메시지 20개. 긴 글은 이야기가 이어지는 뒷부분만 남긴다.
  makeAsk(messages, recent) {
    return {
      story: messages.slice(-20).map(({ mine, text }) => ({ mine, text: text.slice(-1500) })),
      recent: recent.slice(-9),
    };
  },

  // 성공하면 { scenes }, 실패하면 { error }를 준다. 던지지 않으므로 부르는 쪽은 기본 추천으로 넘어가면 된다.
  async recommend(messages, recent) {
    try {
      const answer = await chrome.runtime.sendMessage({ path: "suggest", ask: zdAi.makeAsk(messages, recent) });
      return answer?.scenes?.length === 3 ? answer : { error: answer?.error ?? "failed" };
    } catch {
      return { error: "failed" }; // 익스텐션을 새로고침한 직후 등
    }
  },

  // 제타의 긴 추천 답장을 버튼 이름으로 줄인다. AI가 못 하면 앞부분을 잘라 쓴다.
  async shorten(replies) {
    const ask = { replies: replies.map((text) => text.slice(0, 1500)) };
    const answer = await chrome.runtime.sendMessage({ path: "shorten", ask }).catch(() => null);
    const labels = answer?.labels;
    return replies.map((text, i) => ({
      icon: labels?.[i]?.icon ?? "💬",
      label: labels?.[i]?.label ?? `${text.replace(/[*\n]/g, " ").trim().slice(0, 14)}…`,
      text,
    }));
  },

  why: {
    person: "오늘 쓸 수 있는 AI 추천을 다 썼어요. 기본 추천을 보여 드려요.",
    total: "오늘 준비된 AI 추천이 모두 끝났어요. 기본 추천을 보여 드려요.",
    failed: "AI가 답하지 않아 기본 추천을 보여 드려요.",
    paid: "오늘 무료 추천을 다 썼어요. 5를 누르면 AI 추천이 나와요.",
    noReplies: "제타 추천을 가져오지 못했어요",
  },
};

if (typeof module !== "undefined") module.exports = { zdAi };
