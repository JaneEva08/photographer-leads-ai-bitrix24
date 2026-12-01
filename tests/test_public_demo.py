"""A public visitor can finish the demo without external writes or AI calls."""
from dataclasses import replace
from fastapi.testclient import TestClient
from app import main


def test_demo_request_cannot_call_external_services(monkeypatch, tmp_path):
    monkeypatch.setattr(main, "settings", replace(main.settings, public_demo=True,
                        b24_url="https://example.com/should-not-be-called/",
                        privacy_log=tmp_path / "privacy.csv"))
    def forbidden():
        raise AssertionError("Public demo must not initialize AI")
    monkeypatch.setattr(main, "get_ai", forbidden)
    assert main.get_b24() is None
    with TestClient(main.app) as client:
        response = client.post("/api/calc/request", json={
            "name": "Тест", "email": "test@example.com", "consent": True,
            "comment": "Тестовый комментарий", "params": {"theme": "Семейная фотосессия", "hours": 1}})
    assert response.status_code == 200
    assert response.json()["status"] == "demo"
    assert response.json()["quote"]["total"] == 7000
    assert "card" not in response.json()


def test_demo_admin_fails_closed_without_password(monkeypatch):
    monkeypatch.setattr(main, "settings", replace(main.settings, public_demo=True, admin_password=""))
    with TestClient(main.app) as client:
        assert client.get("/admin").status_code == 503
        assert client.get("/api/config").status_code == 503
