from tests.test_dashboard import get_auth_headers

def create_test_job(client, headers):
    response = client.post(
        "/jobs/",
        headers=headers,
        json={
            "company": "Google",
            "job_title": "Software Engineer",
            "status": "Applied",
            "salary": 1200000,
            "applied_date": "2026-01-15",
        }
    )

    assert response.status_code == 201
    assert response.json()["id"]


def test_job_listing_invalid_page(client):
    headers = get_auth_headers(
        client,
        "edge1@example.com"
    )

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"page": -1},
    )

    assert response.status_code == 422

def test_jo_listing_limit_exceeds_maximum(client):
    headers = get_auth_headers(
        client,
        "edge2@example.com"
    )

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"limit": 101},
    )

    assert response.status_code == 422


def test_job_listing_min_salary_greater_than_max_salary(client):
    headers = get_auth_headers(
        client,
        "edge3@example.com"
    )

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "min_salary": 1500000,
            "max_salary": 1000000,
        }
    )

    assert response.status_code == 422


def test_job_listing_applied_from_after_applied_to(client):
    headers = get_auth_headers(
        client,
        "edge4@example.com",
    )

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "applied_from": "2026-02-01",
            "applied_to": "2026-01-01",
        }
    )


def test_job_listing_invalid_date_format(client):
    headers = get_auth_headers(
        client,
        "edge5@example.com"
    )

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"applied_from": "15-01-2026"},
    )

    assert response.status_code == 422


def test_nonexistent_user_token_rejected(client):
    from app.core.security import create_access_token

    token = create_access_token(user_id=999999)

    response = client.get(
        "/jobs/",
        headers = {"Authorization": f"Bearer {token}"},
    )

    assert response.status_code == 401