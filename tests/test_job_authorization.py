
from datetime import datetime, timedelta, timezone

import jwt

from app.core.config import settings


def create_user_and_get_headers(client, email):
    """Register and authenticate a user."""

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Authorization Tester",
            "email": email,
            "password": "StrongPass123",
        },
    )
    assert register_response.status_code == 201

    login_response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "StrongPass123",
        },
    )
    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


def create_job(client, headers):
    """Create a job belonging to the authenticated user."""

    response = client.post(
        "/jobs/",
        headers=headers,
        json={
            "company": "Google",
            "job_title": "Software Engineer",
            "location": "Bangalore",
            "status": "Applied",
        },
    )

    assert response.status_code == 201
    return response.json()


def test_user_cannot_access_another_users_job(client):
    user_a_headers = create_user_and_get_headers(
        client, "usera@example.com"
    )
    user_b_headers = create_user_and_get_headers(
        client, "userb@example.com"
    )

    job = create_job(client, user_a_headers)

    response = client.get(
        f"/jobs/{job['id']}",
        headers=user_b_headers,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job not found"


def test_user_cannot_update_another_users_job(client):
    user_a_headers = create_user_and_get_headers(
        client, "updatea@example.com"
    )
    user_b_headers = create_user_and_get_headers(
        client, "updateb@example.com"
    )

    job = create_job(client, user_a_headers)

    response = client.patch(
        f"/jobs/{job['id']}",
        headers=user_b_headers,
        json={"status": "Selected"},
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job not found"

    # Verify that User A's original job remains unchanged.
    owner_response = client.get(
        f"/jobs/{job['id']}",
        headers=user_a_headers,
    )

    assert owner_response.status_code == 200
    assert owner_response.json()["status"] == "Applied"


def test_user_cannot_delete_another_users_job(client):
    user_a_headers = create_user_and_get_headers(
        client, "deletea@example.com"
    )
    user_b_headers = create_user_and_get_headers(
        client, "deleteb@example.com"
    )

    job = create_job(client, user_a_headers)

    response = client.delete(
        f"/jobs/{job['id']}",
        headers=user_b_headers,
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Job not found"

    # Verify that the original owner can still access the job.
    owner_response = client.get(
        f"/jobs/{job['id']}",
        headers=user_a_headers,
    )

    assert owner_response.status_code == 200


def test_user_can_only_see_their_own_jobs(client):
    user_a_headers = create_user_and_get_headers(
        client, "listusera@example.com"
    )
    user_b_headers = create_user_and_get_headers(
        client, "listuserb@example.com"
    )

    create_job(client, user_a_headers)
    create_job(client, user_b_headers)

    response = client.get(
        "/jobs/",
        headers=user_a_headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 1
    assert len(data["items"]) == 1
    assert data["items"][0]["company"] == "Google"


def test_search_does_not_return_another_users_jobs(client):
    user_a_headers = create_user_and_get_headers(
        client, "searchusera@example.com"
    )
    user_b_headers = create_user_and_get_headers(
        client, "searchuserb@example.com"
    )

    # User A creates a Google application.
    create_job(client, user_a_headers)

    # User B creates a Microsoft application.
    microsoft_job = client.post(
        "/jobs/",
        headers=user_b_headers,
        json={
            "company": "Microsoft",
            "job_title": "Backend Developer",
            "location": "Hyderabad",
            "status": "Interview",
        },
    )

    assert microsoft_job.status_code == 201

    # User A searches for Microsoft's application.
    response = client.get(
        "/jobs/",
        headers=user_a_headers,
        params={"search": "Microsoft"},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 0
    assert data["items"] == []


def test_unauthenticated_user_cannot_access_jobs(client):
    response = client.get("/jobs/")

    assert response.status_code == 401
    assert response.json()["detail"] == "Not authenticated"


def test_invalid_token_cannot_access_jobs(client):
    headers = {
        "Authorization": "Bearer invalid.jwt.token"
    }

    response = client.get(
        "/jobs/",
        headers=headers,
    )

    assert response.status_code == 401
    assert response.json()["detail"] == (
        "Invalid or expired authentication token"
    )


def test_expired_token_cannot_access_jobs(client):
    expired_payload = {
        "sub": "1",
        "exp": datetime.now(timezone.utc) - timedelta(minutes=5),
    }

    expired_token = jwt.encode(
        expired_payload,
        settings.secret_key,
        algorithm=settings.algorithm,
    )

    headers = {
        "Authorization": f"Bearer {expired_token}"
    }

    response = client.get(
        "/jobs/",
        headers=headers,
    )

    assert response.status_code == 401
    assert response.json()["detail"] == (
        "Invalid or expired authentication token"
    )
