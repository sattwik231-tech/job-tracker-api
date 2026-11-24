
# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def get_auth_headers(client):
    email = "searchtester@example.com"

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Search Tester",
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
    jobs = [
        {
            "company": "Google",
            "job_title": "Software Engineer",
            "location": "Bangalore",
            "salary": 1200000,
            "status": "Applied",
        },
        {
            "company": "Microsoft",
            "job_title": "Backend Developer",
            "location": "Hyderabad",
            "salary": 1800000,
            "status": "Interview",
        },
        {
            "company": "Amazon",
            "job_title": "SDE I",
            "location": "Bangalore",
            "salary": 900000,
            "status": "Rejected",
        },
        {
            "company": "Meta",
            "job_title": "Software Engineer",
            "location": "Mumbai",
            "salary": 1500000,
            "status": "Applied",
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
# SEARCH TESTS
# --------------------------------------------------

def test_search_jobs_by_company(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"search": "Microsoft"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["company"] == "Microsoft"


def test_search_jobs_by_job_title(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"search": "Backend"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["job_title"] == "Backend Developer"


def test_search_jobs_by_location(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={"search": "Mumbai"},
    )

    assert response.status_code == 200

    data = response.json()
    assert data["total"] == 1
    assert data["items"][0]["company"] == "Meta"


# --------------------------------------------------
# SORTING TESTS
# --------------------------------------------------

def test_sort_jobs_by_company_ascending(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "sort_by": "company",
            "order": "asc",
        },
    )

    assert response.status_code == 200

    companies = [
        job["company"]
        for job in response.json()["items"]
    ]

    assert companies == [
        "Amazon",
        "Google",
        "Meta",
        "Microsoft",
    ]


def test_sort_jobs_by_company_descending(client):
    headers = get_auth_headers(client)
    create_test_jobs(client, headers)

    response = client.get(
        "/jobs/",
        headers=headers,
        params={
            "sort_by": "company",
            "order": "desc",
        },
    )

    assert response.status_code == 200

    companies = [
        job["company"]
        for job in response.json()["items"]
    ]

    assert companies == [
        "Microsoft",
        "Meta",
        "Google",
        "Amazon",
    ]


# --------------------------------------------------
# INVALID SORTING PARAMETERS
# --------------------------------------------------

import pytest


@pytest.mark.parametrize(
    "query_params",
    [
        {"sort_by": "invalid_column"},
        {"order": "invalid_order"},
    ],
)
def test_invalid_sorting_parameters(client, query_params):
    headers = get_auth_headers(client)

    response = client.get(
        "/jobs/",
        headers=headers,
        params=query_params,
    )

    assert response.status_code == 422
