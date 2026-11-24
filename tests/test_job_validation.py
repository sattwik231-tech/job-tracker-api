from tests.test_dashboard import get_auth_headers

def valid_job_payload():
    return{
        "company": "Google",
        "job_title": "Software Engineer",
        "location": "Bangalore",
        "job_url": "https://careers.google.com",
        "source": "LinkedIn",
        "status": "Applied",
        "salary": 1200000,
        "notes": "Backend developer position",
    }

def test_create_job_missing_required_fields(client):
    headers = get_auth_headers(
        client,
        email="validation1@gmail.com",
    )

    response = client.post(
        "/jobs/",
        headers=headers,
        json={"location": "Bangalore"},
    )

    assert response.status_code == 422


def test_create_job_empty_company(client):
    headers = get_auth_headers(
        client,
        email="validation2@example.com",
    )

    payload = valid_job_payload()
    payload["company"] = ""

    response = client.post(
        "/jobs/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422


def test_create_job_empty_title(client):
    headers = get_auth_headers(
        client,
        email="validation3@example.com"
    )

    payload = valid_job_payload()
    payload["job_title"] = ""

    response = client.post(
        "/jobs/",
        headers=headers,
        json=payload
    )

    assert response.status_code == 422


def test_create_job_invalid_url(client):
    headers = get_auth_headers(
        client,
        email="validation4@example.com"
    )

    payload = valid_job_payload()
    payload["job_url"] = "not-a-valid-url"

    response =  client.post(
        "/jobs/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422


def test_create_job_negative_salary(client):
    headers = get_auth_headers(
        client,
        email="validation5@example.com"
    )

    payload = valid_job_payload()
    payload["salary"] = -5000

    response = client.post(
        "/jobs/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422


def test_create_job_invalid_status(client):
    headers = get_auth_headers(
        client,
        email="validation6@example.com",
    )

    payload = valid_job_payload()
    payload["status"] = "Pending"

    response = client.post(
        "/jobs/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422


def test_create_job_source_exceeds_max_length(client):
    headers = get_auth_headers(
        client,
        email="validation7@example.com",
    )

    payload = valid_job_payload()
    payload["source"] = "A" * 101

    response = client.post(
        "/jobs/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422


def test_create_jobb_company_exceeds_max_length(client):
    headers = get_auth_headers(
        client,
        email="validation8@example.com",
    )

    payload = valid_job_payload()
    payload["company"] = "A" * 151

    response = client.post(
        "/jobs/",
        headers=headers,
        json=payload,
    )

    assert response.status_code == 422
