const test = require("node:test");
const assert = require("node:assert");
const { zdZeta } = require("../src/zeta.js");

const list = (...keys) => keys.map((key) => ({ key }));
const join = (before, now) => zdZeta.join(list(...before), list(...now)).map((m) => m.key).join("");

test("페이지에서 사라진 앞부분은 기억하고, 새 메시지는 뒤에 붙인다", () => {
  assert.equal(join("abcd", "cdef"), "abcdef");
});

test("지우거나 다시 쓴 메시지는 지금 페이지를 따른다", () => {
  assert.equal(join("abcd", "bcx"), "abcx");
  assert.equal(join("abcd", "b"), "ab");
});

test("다른 대화방으로 가면 앞의 대화를 섞지 않는다", () => {
  assert.equal(join("abcd", "xyz"), "xyz");
  assert.equal(join("abcd", ""), "");
});
