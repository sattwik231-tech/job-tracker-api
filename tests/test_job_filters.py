import pytest


# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def get_auth_headers(client):
    """Register a user, log in, and return JWT authorization headers."""

    email = "filtertester@example.com"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Filter Tester",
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


def create_test_jobs(client, headers):
    """Create a predictable dataset for testing job filters."""

    jobs = [
        {
            "company": "Google",
            "job_title": "Software Engineer",
            "location": "Bangalore",
            "status": "Applied",
            "salary": 1200000,
            "applied_date": "2026-01-10",
        },
        {
            "company": "Microsoft",
            "job_title": "Backend Developer",
            "location": "Hyderabad",
            "status": "Interview",
            "salary": 1800000,
            "applied_date": "2026-02-15",
        },
        {
            "company": "Amazon",
            "job_title": "SDE I",
            "location": "Bangalore",
            "status": "Rejected",
            "salary": 900000,
            "applied_date": "2026-03-20",
        },
        {
            "company": "Meta",
            "job_title": "Software Engineer",
            "location": "Mumbai",
            "status": "Applied",
            "salary": 1500000,
            "applied_date": "2026-04-05",
        },
    ]

    for job in jobs:
        response = client.post(
            "/jobs/",
            headers=headers,
            json=job,
        )
        assert response.status_code == 201


# --------------------------------------------------
# FILTER TESTS
# --------------------------------------------------

def test_filter_jobs_by_company(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"company": "soft"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["company"] == "Microsoft"


def test_filter_jobs_by_location(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"location": "bang"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 2
    assert all(
        job["location"] == "Bangalore"
        for job in data["items"]
    )


def test_filter_jobs_by_status(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"status": "Interview"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["company"] == "Microsoft"
    assert data["items"][0]["status"] == "Interview"


def test_filter_jobs_by_salary_range(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "min_salary": 1000000,
            "max_salary": 1600000,
        },
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 2

    companies = {job["company"] for job in data["items"]}
    assert companies == {"Google", "Meta"}


def test_filter_jobs_by_application_date_range(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "applied_from": "2026-02-01",
            "applied_to": "2026-04-01",
        },
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 2

    companies = {job["company"] for job in data["items"]}
    assert companies == {"Microsoft", "Amazon"}


def test_combine_multiple_job_filters(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "location": "Bangalore",
            "status": "Applied",
            "min_salary": 1000000,
        },
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["company"] == "Google"
