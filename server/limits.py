"""하루 사용 횟수 제한. 숫자만 저장하고 대화와 주소(IP)는 저장하지 않는다."""
import hashlib
import secrets
import sqlite3
import threading
from datetime import datetime, timedelta, timezone

KST = timezone(timedelta(hours=9))


class DailyLimit:
    def __init__(self, path: str, per_person: int, total: int, today=lambda: datetime.now(KST).date().isoformat()):
        self.per_person, self.total, self.today = per_person, total, today
        self.lock = threading.Lock()
        self.db = sqlite3.connect(path, check_same_thread=False)
        with self.db:
            self.db.execute("CREATE TABLE IF NOT EXISTS used (day TEXT, who TEXT, count INTEGER, PRIMARY KEY (day, who))")
            self.db.execute("CREATE TABLE IF NOT EXISTS salt (day TEXT PRIMARY KEY, value TEXT)")

    def take(self, address: str) -> str | None:
        """한 번 쓴다. 되면 None, 안 되면 이유('person' 또는 'total')를 돌려준다."""
        with self.lock, self.db:
            day = self.today()
            who = self._hide(day, address)
            if self._count(day, "total") >= self.total:
                return "total"
            if self._count(day, who) >= self.per_person:
                return "person"
            for name in ("total", who):
                self.db.execute(
                    "INSERT INTO used VALUES (?, ?, 1) ON CONFLICT (day, who) DO UPDATE SET count = count + 1", (day, name)
                )
            return None

    def _count(self, day: str, who: str) -> int:
        row = self.db.execute("SELECT count FROM used WHERE day = ? AND who = ?", (day, who)).fetchone()
        return row[0] if row else 0

    def _hide(self, day: str, address: str) -> str:
        """날마다 바뀌는 무작위 값을 섞어, 저장된 값으로 누구인지 알 수 없게 한다. 지난 날의 기록은 지운다."""
        self.db.execute("DELETE FROM salt WHERE day <> ?", (day,))
        self.db.execute("DELETE FROM used WHERE day <> ?", (day,))
        self.db.execute("INSERT OR IGNORE INTO salt VALUES (?, ?)", (day, secrets.token_hex(16)))
        salt = self.db.execute("SELECT value FROM salt WHERE day = ?", (day,)).fetchone()[0]
        return hashlib.sha256(f"{salt}{address}".encode()).hexdigest()
