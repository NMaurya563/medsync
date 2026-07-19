from io import StringIO
from pathlib import Path

from alembic.config import Config

from alembic import command


def test_migrations_render_postgresql_sql():
    output = StringIO()
    config = Config(
        str(Path(__file__).resolve().parents[1] / "alembic.ini"), output_buffer=output
    )
    command.upgrade(config, "head", sql=True)
    sql = output.getvalue()
    for table in (
        "users",
        "auth_sessions",
        "medications",
        "orders",
        "care_links",
        "passports",
    ):
        assert f"CREATE TABLE {table}" in sql
    assert "0002_domain_tables" in sql
