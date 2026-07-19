from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_protected_route_requires_auth():
    response = client.get("/api/v1/users/me")
    assert response.status_code == 401


def test_invalid_token_is_rejected():
    response = client.get(
        "/api/v1/users/me", headers={"Authorization": "Bearer invalid"}
    )
    assert response.status_code == 401


def test_openapi_contains_feature_routes():
    response = client.get("/openapi.json")
    assert response.status_code == 200
    paths = response.json()["paths"]
    for path in (
        "/auth/login",
        "/medications",
        "/seller/orders",
        "/community/posts",
        "/passport",
        "/care-circle",
    ):
        assert f"/api/v1{path}" in paths
