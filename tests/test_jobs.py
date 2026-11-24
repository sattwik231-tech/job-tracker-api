from app.models.job import Job

# --------------------------------------------------
# HELPER FUNCTIONS
# --------------------------------------------------

def get_auth_headers(client, email="jobtester@example.com"):
    """Register a user, log in, and return JWT authorication headers."""

    client.post(
        "/auth/register",
        json={
            "name": "Job Tester",
            "email": email,
            "password": "StrongPass123"
        }
    )

    login_response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "StrongPass123"
        }
    )

    assert login_response.status_code == 200

    token = login_response.json()["access_token"]

    return {"Authorization": f"Bearer {token}"}

def create_test_job(client, headers):
    """Create a sample job and return its response."""

    return client.post(
        "/jobs/",
        headers=headers,
        json={
            "company": "Google",
            "job_title": "Software Engineer",
            "location": "Bangalore",
            "job_url": "https://careers.google.com",
            "source": "LinkedIn",
            "status": "Applied",
            "salary": 1200000,
            "applied_date": "2026-11-10",
            "notes": "Applied through company website."
        }
    )




# --------------------------------------------------
# CREATE JOB TESTS
# --------------------------------------------------

def test_create_job_success(client):
    """Test successful creation of a job applicaion."""

    headers = get_auth_headers(client)

    response = create_test_job(client, headers)

    assert response.status_code == 201

    data = response.json()

    assert data["id"] is not None
    assert data["company"] == "Google"
    assert data["job_title"] == "Software Engineer"
    assert data["location"] == "Bangalore"
    assert data["status"] == "Applied"
    assert data["user_id"] is not None

# --------------------------------------------------
# READ JOB TESTS
# --------------------------------------------------

def test_get_single_job(client):
    """Tes retrieving a specific job application."""

    headers = get_auth_headers(client)

    create_response = create_test_job(client, headers)
    assert create_response.status_code == 201

    job_id = create_response.json()["id"]

    response = client.get(
        f"/jobs/{job_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["id"] == job_id
    assert response.json()["company"] == "Google"


def test_get_all_jobs(client):
    """Test retrieving alll jobs belonging to he logged-in user."""

    headers = get_auth_headers(client)

    create_response = create_test_job(client, headers)
    assert create_response.status_code == 201

    response = client.get(
        "/jobs/",
        headers = headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total"] == 1
    assert data["page"] == 1
    assert data["limit"] == 30
    assert len(data["items"]) == 1
    assert data["items"][0]["company"] == "Google"

# --------------------------------------------------
# UPDATE JOB TESTS
# --------------------------------------------------

def test_update_job(client):
    """Test updating an existing job application."""

    headers = get_auth_headers(client)

    create_response = create_test_job(client, headers)
    assert create_response.status_code == 201

    job_id = create_response.json()["id"]

    response = client.patch(
        f"/jobs/{job_id}",
        headers=headers,
        json={
            "status": "Interview",
            "notes": "Received an interview invitation."
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["id"] == job_id
    assert data["status"] == "Interview"
    assert data["notes"] == "Received an interview invitation."
    assert data["company"] == "Google"

# --------------------------------------------------
# DELETE JOB TESTS
# --------------------------------------------------

def test_delete_job(client):
    """Test deleting a job application."""

    headers = get_auth_headers(client)

    create_response = create_test_job(client, headers)
    assert create_response.status_code == 201

    job_id = create_response.json()["id"]

    response = client.delete(
        f"/jobs/{job_id}",
        headers=headers
    )

    assert response.status_code == 200
    assert response.json()["message"] == "Job deleted successfully"

    # Verify that the deleted job can no longer be retrieved.
    get_response = client.get(
        f"/jobs/{job_id}",
        headers=headers
    )

    assert get_response.status_code == 404
    assert get_response.json()["detail"] == "Job not found"