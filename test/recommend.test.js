const test = require("node:test");
const assert = require("node:assert");
const { ZD_SCENES } = require("../src/scenes.js");
const { zdRecommend, zdScore } = require("../src/recommend.js");
const many = (story, recent) => Array.from({ length: 300 }, () => zdRecommend(ZD_SCENES, story, recent));

test("세 개를 고르고 서로 다른 종류다", () => {
  for (const story of ["", "교실 문이 열린다", "빗속에서 기사가 검을 뽑았다"])
    for (const picks of many(story)) {
      assert.equal(picks.length, 3);
      assert.equal(new Set(picks.map((p) => p.kind)).size, 3);
    }
});
test("비가 오면 또 비를 내리지 않고, 안 오면 비가 그치지 않는다", () => {
  assert.ok(many("빗물이 흘러갔다").flat().every((s) => s.label !== "비가 내린다"));
  assert.ok(many("맑은 오후였다").flat().every((s) => s.label !== "비가 그친다"));
});
test("어울리는 장면이 더 자주 나온다", () => {
  const n = (story) => many(story).flat().filter((s) => s.label === "적이 나타난다").length;
  assert.ok(n("용사가 검을 뽑고 던전에 들어섰다") > n("카페에서 커피를 마셨다") * 2);
});
test("최근에 보여 준 장면은 다시 나오지 않는다", () => {
  const recent = zdRecommend(ZD_SCENES, "").map((s) => s.label);
  assert.ok(many("", recent).flat().every((s) => !recent.includes(s.label)));
});
test("장면이 모자라도 멈추지 않는다", () => {
  assert.equal(zdRecommend(ZD_SCENES.slice(0, 2), "", ["몇 시간 뒤"]).length, 2);
  assert.deepEqual(zdRecommend([], ""), []);
});
test("장면 이름이 겹치지 않고 글이 비어 있지 않다", () => {
  assert.equal(new Set(ZD_SCENES.map((s) => s.label)).size, ZD_SCENES.length);
  assert.ok(ZD_SCENES.every((s) => s.text.length > 5 && !s.text.includes("*") && zdScore(s, "") >= 0));
});
test("한 글자가 우연히 겹친 낱말에는 속지 않는다", () => {
  const score = (label, story) => zdScore(ZD_SCENES.find((s) => s.label === label), story);
  assert.equal(score("다친 걸 들킨다", "커피를 마셨다"), 0.5);
  assert.equal(score("숨겨진 방", "여성이 고개를 들었다"), 0.5);
  assert.equal(score("적이 나타난다", "검은 옷을 입었다"), 0.5);
});
