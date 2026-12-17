// 지금 대화에 어울리는 장면을 고른다. 화면을 전혀 모르는 순수한 계산이라 혼자서 검사할 수 있다.
// AI로 바꾸고 싶으면 같은 입력(대화 글)과 같은 출력(장면 3개)을 갖는 함수로 갈아 끼우면 된다.

// 장면 하나의 점수. 쓸 수 없으면 0.
function zdScore(scene, story) {
  if (scene.not && scene.not.test(story)) return 0;
  const matched = Boolean(scene.when && scene.when.test(story));
  if (scene.need && !matched) return 0; // 그 상황에서만 말이 되는 장면
  if (matched) return 3; // 지금 이야기와 이어진다
  return scene.when ? 0.5 : 1; // 어울린다는 근거가 없는 장면은 덜 나온다
}

// 점수가 높을수록 잘 뽑히지만 매번 같지는 않게, 점수만큼의 확률로 하나 고른다.
function zdPickOne(scored, random) {
  const total = scored.reduce((sum, s) => sum + s.score, 0);
  let point = random() * total;
  for (const s of scored) {
    point -= s.score;
    if (point < 0) return s.scene;
  }
  return scored[scored.length - 1].scene;
}

// story: 최근 대화 글, recent: 최근에 보여 준 장면 이름들
function zdRecommend(scenes, story, recent = [], count = 3, random = Math.random) {
  const usable = scenes
    .map((scene) => ({ scene, score: zdScore(scene, story) }))
    .filter((s) => s.score > 0);
  const picked = [];
  while (picked.length < count) {
    const left = usable.filter((s) => !picked.includes(s.scene));
    if (left.length === 0) break;
    // 아래 조건을 되도록 지키되, 남는 장면이 없으면 하나씩 포기한다.
    const newKind = (s) => !picked.some((p) => p.kind === s.scene.kind);
    const notRecent = (s) => !recent.includes(s.scene.label);
    const pool = [
      left.filter((s) => newKind(s) && notRecent(s)),
      left.filter(notRecent),
      left,
    ].find((p) => p.length > 0);
    picked.push(zdPickOne(pool, random));
  }
  return picked;
}

if (typeof module !== "undefined") module.exports = { zdRecommend, zdScore };
