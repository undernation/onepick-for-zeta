const test = require("node:test");
const assert = require("node:assert");
const { zdAi } = require("../src/ai.js");

const three = [1, 2, 3].map((n) => ({ icon: "🎬", label: `장면${n}`, text: "문이 열린다." }));
const answerWith = (fn) => (globalThis.chrome = { runtime: { sendMessage: fn } });

test("최근 20개만, 긴 글은 뒷부분만 보낸다", () => {
  const messages = Array.from({ length: 25 }, (_, i) => ({ key: `message-${i}`, mine: false, top: i, text: `${"가".repeat(2000)}${i}` }));
  const ask = zdAi.makeAsk(messages, []);
  assert.equal(ask.story.length, 20);
  assert.equal(ask.story[19].text.length, 1500);
  assert.ok(ask.story[19].text.endsWith("24"));
  assert.deepEqual(Object.keys(ask.story[0]), ["mine", "text"]);
});

test("장면 3개가 오면 그대로 준다", async () => {
  answerWith(async () => ({ scenes: three }));
  assert.deepEqual((await zdAi.recommend([], [])).scenes, three);
});

test("한도를 넘거나 답이 모자라거나 연결이 끊기면 이유를 준다", async () => {
  answerWith(async () => ({ error: "person" }));
  assert.equal((await zdAi.recommend([], [])).error, "person");
  answerWith(async () => ({ scenes: three.slice(0, 2) }));
  assert.equal((await zdAi.recommend([], [])).error, "failed");
  answerWith(async () => { throw new Error("끊김"); });
  assert.equal((await zdAi.recommend([], [])).error, "failed");
});

test("제타 추천은 짧은 이름을 달고 원문은 그대로 둔다", async () => {
  const replies = ["*손을 잡는다.*\n가자!", "싫어", "응"];
  answerWith(async () => ({ labels: [1, 2, 3].map((n) => ({ icon: "🏃", label: `이름${n}` })) }));
  assert.deepEqual((await zdAi.shorten(replies))[0], { icon: "🏃", label: "이름1", text: replies[0] });
  answerWith(async () => ({ error: "failed" }));
  assert.deepEqual((await zdAi.shorten(replies))[0], { icon: "💬", label: "손을 잡는다.  가자!…", text: replies[0] });
});
