"""
db.py — Dual-engine database layer for Smart-Perf
=================================================
- Uses PostgreSQL automatically when DATABASE_URL is configured (Supabase, Neon, Render, Railway).
- Falls back cleanly to local SQLite (data/auth.db) when DATABASE_URL is unset.
"""

import os
import sqlite3
from contextlib import contextmanager
from typing import Any, Iterable, Optional

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def _load_local_env() -> None:
    """Load key=value pairs from backend/.env if present without overriding existing env vars."""
    env_path = os.path.join(BASE_DIR, ".env")
    if not os.path.isfile(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
                value = value[1:-1]
            if key:
                os.environ.setdefault(key, value)


_load_local_env()


def _resolve_database_url() -> str:
    raw = (os.getenv("DATABASE_URL") or "").strip()
    if raw.startswith("postgres://"):
        raw = "postgresql://" + raw[len("postgres://") :]
    if raw.startswith("postgresql://") and "sslmode=" not in raw:
        is_local = any(host in raw for host in ("@localhost", "@127.0.0.1"))
        if not is_local:
            separator = "&" if "?" in raw else "?"
            raw = f"{raw}{separator}sslmode=require"
    return raw


def get_sqlite_path() -> str:
    return (
        os.getenv("SMARTPERF_AUTH_DB")
        or os.getenv("SCORESMART_AUTH_DB")
        or os.path.join(BASE_DIR, "data", "auth.db")
    )


def get_backend_name() -> str:
    url = _resolve_database_url()
    if url.startswith("postgresql://"):
        return "postgresql"
    return "sqlite"


def _connect_postgres(database_url: str):
    try:
        import psycopg
        from psycopg.rows import dict_row

        return psycopg.connect(database_url, row_factory=dict_row, prepare_threshold=None), "psycopg"
    except ImportError:
        try:
            import psycopg2  # type: ignore[import-not-found]
            from psycopg2.extras import RealDictCursor  # type: ignore[import-not-found]

            return psycopg2.connect(database_url, cursor_factory=RealDictCursor), "psycopg2"
        except ImportError as exc:
            raise RuntimeError(
                "DATABASE_URL is set to PostgreSQL, but neither 'psycopg' nor 'psycopg2' is installed. "
                "Install dependencies with: pip install -r requirements.txt"
            ) from exc


class DatabaseSession:
    """Thin uniform wrapper over SQLite and PostgreSQL connections."""

    def __init__(self, conn: Any, engine: str, driver: str = "sqlite3"):
        self.conn = conn
        self.engine = engine
        self.driver = driver

    def _adapt(self, sql: str) -> str:
        return sql.replace("?", "%s") if self.engine == "postgresql" else sql

    def execute(self, sql: str, params: Iterable[Any] = ()) -> Any:
        adapted = self._adapt(sql)
        param_tuple = tuple(params)
        if self.engine == "sqlite":
            return self.conn.execute(adapted, param_tuple)
        cur = self.conn.cursor()
        cur.execute(adapted, param_tuple)
        return cur

    def fetchone(self, sql: str, params: Iterable[Any] = ()) -> Optional[dict]:
        cur = self.execute(sql, params)
        row = cur.fetchone()
        if self.engine == "postgresql" and hasattr(cur, "close"):
            cur.close()
        return dict(row) if row is not None else None

    def fetchall(self, sql: str, params: Iterable[Any] = ()) -> list[dict]:
        cur = self.execute(sql, params)
        rows = cur.fetchall()
        if self.engine == "postgresql" and hasattr(cur, "close"):
            cur.close()
        return [dict(r) for r in rows]

    def insert_user_returning_id(self, sql: str, params: Iterable[Any]) -> int:
        if self.engine == "postgresql":
            cur = self.execute(f"{sql} RETURNING id", params)
            row = cur.fetchone()
            cur.close()
            return int(row["id"])
        cur = self.execute(sql, params)
        return int(cur.lastrowid)

    def commit(self) -> None:
        self.conn.commit()


@contextmanager
def get_db():
    url = _resolve_database_url()
    if url.startswith("postgresql://"):
        raw_conn, driver = _connect_postgres(url)
        db = DatabaseSession(raw_conn, engine="postgresql", driver=driver)
        try:
            yield db
            raw_conn.commit()
        except Exception:
            raw_conn.rollback()
            raise
        finally:
            raw_conn.close()
        return

    db_path = get_sqlite_path()
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    raw_conn = sqlite3.connect(db_path)
    raw_conn.row_factory = sqlite3.Row
    raw_conn.execute("PRAGMA foreign_keys = ON")
    db = DatabaseSession(raw_conn, engine="sqlite", driver="sqlite3")
    try:
        yield db
        raw_conn.commit()
    except Exception:
        raw_conn.rollback()
        raise
    finally:
        raw_conn.close()


def init_db() -> None:
    """Create all Smart-Perf tables & indexes cleanly on whichever DB engine is active."""
    with get_db() as db:
        if db.engine == "postgresql":
            statements = [
                """
                CREATE TABLE IF NOT EXISTS users (
                    id SERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password_salt TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    age INTEGER NOT NULL DEFAULT 20,
                    major TEXT NOT NULL DEFAULT 'STEM',
                    current_year TEXT NOT NULL DEFAULT '2nd Year',
                    joined_date TEXT NOT NULL,
                    tagline TEXT NOT NULL DEFAULT 'Optimizing academic trajectory & model accuracy',
                    created_at TEXT NOT NULL
                )
                """,
                """
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    expires_at TEXT NOT NULL,
                    created_at TEXT NOT NULL
                )
                """,
                "CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)",
                """
                CREATE TABLE IF NOT EXISTS predictions (
                    id TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    student_name TEXT NOT NULL DEFAULT 'Student',
                    inputs_json TEXT NOT NULL,
                    predicted_score DOUBLE PRECISION NOT NULL,
                    predicted_grade TEXT NOT NULL,
                    grade_probabilities_json TEXT NOT NULL DEFAULT '{}',
                    performance_level TEXT NOT NULL,
                    advice TEXT NOT NULL DEFAULT '',
                    source TEXT NOT NULL DEFAULT 'fastapi',
                    created_at TEXT NOT NULL
                )
                """,
                "CREATE INDEX IF NOT EXISTS idx_predictions_user_created ON predictions(user_id, created_at DESC)",
                """
                CREATE TABLE IF NOT EXISTS courses (
                    id TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    title TEXT NOT NULL,
                    code TEXT NOT NULL DEFAULT 'COURSE',
                    credits INTEGER NOT NULL DEFAULT 3,
                    exam_date TEXT NOT NULL DEFAULT '',
                    symbol TEXT NOT NULL DEFAULT '📚',
                    inputs_json TEXT NOT NULL DEFAULT '{}',
                    predicted_score DOUBLE PRECISION,
                    predicted_grade TEXT,
                    performance_level TEXT,
                    advice TEXT NOT NULL DEFAULT '',
                    source TEXT NOT NULL DEFAULT 'fastapi',
                    updated_at TEXT NOT NULL
                )
                """,
                "CREATE INDEX IF NOT EXISTS idx_courses_user_updated ON courses(user_id, updated_at DESC)",
                """
                CREATE TABLE IF NOT EXISTS profile_bento (
                    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
                    prefs_json TEXT NOT NULL DEFAULT '{}',
                    pinned INTEGER NOT NULL DEFAULT 0,
                    updated_at TEXT NOT NULL
                )
                """,
                "ALTER TABLE users ENABLE ROW LEVEL SECURITY",
                "ALTER TABLE sessions ENABLE ROW LEVEL SECURITY",
                "ALTER TABLE predictions ENABLE ROW LEVEL SECURITY",
                "ALTER TABLE courses ENABLE ROW LEVEL SECURITY",
                "ALTER TABLE profile_bento ENABLE ROW LEVEL SECURITY",
            ]
        else:
            statements = [
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password_salt TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    age INTEGER NOT NULL DEFAULT 20,
                    major TEXT NOT NULL DEFAULT 'STEM',
                    current_year TEXT NOT NULL DEFAULT '2nd Year',
                    joined_date TEXT NOT NULL,
                    tagline TEXT NOT NULL DEFAULT 'Optimizing academic trajectory & model accuracy',
                    created_at TEXT NOT NULL
                )
                """,
                """
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    expires_at TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                )
                """,
                "CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id)",
                """
                CREATE TABLE IF NOT EXISTS predictions (
                    id TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    student_name TEXT NOT NULL DEFAULT 'Student',
                    inputs_json TEXT NOT NULL,
                    predicted_score REAL NOT NULL,
                    predicted_grade TEXT NOT NULL,
                    grade_probabilities_json TEXT NOT NULL DEFAULT '{}',
                    performance_level TEXT NOT NULL,
                    advice TEXT NOT NULL DEFAULT '',
                    source TEXT NOT NULL DEFAULT 'fastapi',
                    created_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                )
                """,
                "CREATE INDEX IF NOT EXISTS idx_predictions_user_created ON predictions(user_id, created_at DESC)",
                """
                CREATE TABLE IF NOT EXISTS courses (
                    id TEXT PRIMARY KEY,
                    user_id INTEGER NOT NULL,
                    title TEXT NOT NULL,
                    code TEXT NOT NULL DEFAULT 'COURSE',
                    credits INTEGER NOT NULL DEFAULT 3,
                    exam_date TEXT NOT NULL DEFAULT '',
                    symbol TEXT NOT NULL DEFAULT '📚',
                    inputs_json TEXT NOT NULL DEFAULT '{}',
                    predicted_score REAL,
                    predicted_grade TEXT,
                    performance_level TEXT,
                    advice TEXT NOT NULL DEFAULT '',
                    source TEXT NOT NULL DEFAULT 'fastapi',
                    updated_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                )
                """,
                "CREATE INDEX IF NOT EXISTS idx_courses_user_updated ON courses(user_id, updated_at DESC)",
                """
                CREATE TABLE IF NOT EXISTS profile_bento (
                    user_id INTEGER PRIMARY KEY,
                    prefs_json TEXT NOT NULL DEFAULT '{}',
                    pinned INTEGER NOT NULL DEFAULT 0,
                    updated_at TEXT NOT NULL,
                    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
                )
                """,
            ]

        for stmt in statements:
            db.execute(stmt)
        db.commit()
