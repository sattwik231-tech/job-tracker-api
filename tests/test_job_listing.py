import pytest


# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def get_auth_headers(client):
    """Register a user, log in, and return authorization headers."""

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Listing Tester",
            "email": "listingtester@example.com",
            "password": "StrongPass123"
        }
    )

    assert register_response.status_code == 201

    login_response = client.post(
        "/auth/login",
        json={
            "email": "listingtester@example.com",
            "password": "StrongPass123"
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}


def create_test_job(client, headers, company):
    """Create a job with a specified company name."""

    response = client.post(
        "/jobs/",
        headers=headers,
        json={
            "company": company,
            "job_title": "Software Engineer",
            "location": "Bangalore",
            "status": "Applied"
        }
    )

    assert response.status_code == 201

    return response.json()


# --------------------------------------------------
# PAGINATION TESTS
# --------------------------------------------------

def test_job_pagination_first_page(client):
    """Test retrieving the first page of job applications."""

    headers = get_auth_headers(client)

    companies = ["Google", "Microsoft", "Amazon", "Meta", "Apple"]

    for company in companies:
        create_test_job(client, headers, company)

    response = client.get(
        "/jobs/?page=1&limit=2",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 5
    assert data["page"] == 1
    assert data["limit"] == 2
    assert data["total_pages"] == 3
    assert len(data["items"]) == 2

    # Results are ordered by created_at DESC, then id DESC.
    assert [job["company"] for job in data["items"]] == [
        "Apple",
        "Meta"
    ]


def test_job_pagination_second_page(client):
    """Test retrieving the second page of job applications."""

    headers = get_auth_headers(client)

    companies = ["Google", "Microsoft", "Amazon", "Meta", "Apple"]

    for company in companies:
        create_test_job(client, headers, company)

    response = client.get(
        "/jobs/?page=2&limit=2",
        headers=headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 5
    assert data["page"] == 2
    assert data["limit"] == 2
    assert data["total_pages"] == 3
    assert len(data["items"]) == 2

    assert [job["company"] for job in data["items"]] == [
        "Amazon",
        "Microsoft"
    ]


# --------------------------------------------------
# PAGINATION VALIDATION TESTS
# --------------------------------------------------

@pytest.mark.parametrize(
    "query_params",
    [
        {"page": 0},
        {"limit": 0},
        {"limit": 101}
    ]
)
def test_job_pagination_invalid_parameters(client, query_params):
    """Test that invalid pagination parameters are rejected."""

    headers = get_auth_headers(client)

    response = client.get(
        "/jobs/",
        headers=headers,
        params=query_params
    )

    assert response.status_code == 422
