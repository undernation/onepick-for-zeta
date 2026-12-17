import sys
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent.parent))
import app as server
from director import Label, Labels, Scene, Scenes, make_prompt
from limits import DailyLimit

STORY = {"story": [{"mine": False, "text": "비가 그쳤네."}, {"mine": True, "text": "ㄱㄱ"}]}


class FakeAI:
    """진짜 AI 대신 정해 둔 답을 준다."""

    def __init__(self, count=3, stop="end_turn"):
        self.calls = []
        scenes = [Scene(icon="🌧️", label=f"장면{i}", text=f"*우산을 {i}번 접는다.*") for i in range(count)]
        answer = SimpleNamespace(stop_reason=stop, parsed_output=Scenes(scenes=scenes))
        self.messages = SimpleNamespace(parse=lambda **kw: (self.calls.append(kw), answer)[1])


@pytest.fixture
def start(tmp_path):
    def _start(fake, per_person=50, total=1000):
        limit = DailyLimit(str(tmp_path / "l.db"), per_person, total)
        server.app.dependency_overrides = {server.get_ai: lambda: fake, server.get_limit: lambda: limit}
        return TestClient(server.app)

    yield _start
    server.app.dependency_overrides = {}


def test_three_scenes_without_stars(start):
    r = start(FakeAI()).post("/suggest", json=STORY)
    assert r.status_code == 200
    assert [s["text"] for s in r.json()["scenes"]] == [f"우산을 {i}번 접는다." for i in range(3)]


def test_story_reaches_ai(start):
    fake = FakeAI()
    start(fake).post("/suggest", json={**STORY, "recent": ["번개"]})
    prompt = fake.calls[0]["messages"][0]["content"]
    assert "상대: 비가 그쳤네." in prompt and "나: ㄱㄱ" in prompt and "번개" in prompt


@pytest.mark.parametrize("fake", [FakeAI(count=2), FakeAI(stop="refusal"), FakeAI(stop="max_tokens")])
def test_bad_answer_is_an_error(start, fake):
    assert start(fake).post("/suggest", json=STORY).status_code == 502


def test_person_limit(start):
    c = start(FakeAI(), per_person=2)
    assert [c.post("/suggest", json=STORY).status_code for _ in range(3)] == [200, 200, 429]


def test_total_limit(start):
    c = start(FakeAI(), total=1)
    c.post("/suggest", json=STORY)
    assert c.post("/suggest", json=STORY).json()["detail"] == "total"


def test_too_long_story_is_refused_before_ai(start):
    fake = FakeAI()
    r = start(fake).post("/suggest", json={"story": [{"mine": True, "text": "가" * 1501}]})
    assert r.status_code == 422 and fake.calls == []


def test_limit_resets_next_day_and_hides_address(tmp_path):
    day = ["2026-12-17"]
    limit = DailyLimit(str(tmp_path / "l.db"), 1, 10, today=lambda: day[0])
    assert (limit.take("1.2.3.4"), limit.take("1.2.3.4"), limit.take("5.6.7.8")) == (None, "person", None)
    assert "1.2.3.4" not in str(limit.db.execute("SELECT * FROM used").fetchall())
    day[0] = "2026-12-18"
    assert limit.take("1.2.3.4") is None


def test_no_key_is_not_ready(tmp_path, monkeypatch):
    monkeypatch.setenv("API_KEY_FILE", str(tmp_path / "none"))
    server.ai.cache_clear()
    assert TestClient(server.app).post("/suggest", json=STORY).status_code == 503


def test_prompt_marks_story():
    assert make_prompt([{"mine": True, "text": "안녕"}], []).startswith("<대화>\n나: 안녕\n</대화>")


def fake_labels(count):
    fake = FakeAI()
    answer = SimpleNamespace(stop_reason="end_turn", parsed_output=Labels(labels=[Label(icon="💬", label=f"*말{i}*") for i in range(count)]))
    fake.messages = SimpleNamespace(parse=lambda **kw: answer)
    return fake


def test_replies_become_short_labels(start):
    r = start(fake_labels(3)).post("/shorten", json={"replies": ["가자", "싫어", "*웃는다*"]})
    assert [x["label"] for x in r.json()["labels"]] == ["말0", "말1", "말2"]


def test_label_count_must_match(start):
    assert start(fake_labels(2)).post("/shorten", json={"replies": ["가자", "싫어", "응"]}).status_code == 502
