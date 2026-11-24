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
        },
    )

    assert response.status_code == 201
    return response.json()["id"]


def test_update_only_company(client):
    headers = get_auth_headers(client, "patch1@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"company": "Microsoft"},
    )

    assert response.status_code == 200
    assert response.json()["company"] == "Microsoft"


def test_update_only_status(client):
    headers = get_auth_headers(client, "patch2@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"status": "Interview"},
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Interview"


def test_empty_update(client):
    headers = get_auth_headers(client, "patch3@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={},
    )

    assert response.status_code == 200
    assert response.json()["company"] == "Google"


def test_update_company_to_null(client):
    headers = get_auth_headers(client, "patch4@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"company": None},
    )

    assert response.status_code == 422


def test_update_job_title_to_null(client):
    headers = get_auth_headers(client, "patch5@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"job_title": None},
    )

    assert response.status_code == 422


def test_update_status_to_null(client):
    headers = get_auth_headers(client, "patch6@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"status": None},
    )

    assert response.status_code == 422


def test_update_negative_salary(client):
    headers = get_auth_headers(client, "patch7@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"salary": -1000},
    )

    assert response.status_code == 422


def test_update_invalid_url(client):
    headers = get_auth_headers(client, "patch8@example.com")
    job_id = create_test_job(client, headers)

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={"job_url": "invalid-url"},
    )

    assert response.status_code == 422
