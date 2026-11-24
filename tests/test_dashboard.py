
def get_auth_headers(client, email="dashboardtester@example.com"):
    """Register and authenticate a dashboard test user."""

    register_response = client.post(
        "/auth/register",
        json={
            "name": "Dashboard Tester",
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


def create_dashboard_jobs(client, headers):
    """Create sample applications with different statuses."""

    jobs = [
        {
            "company": "Google",
            "job_title": "Software Engineer",
            "status": "Applied",
        },
        {
            "company": "Microsoft",
            "job_title": "Backend Developer",
            "status": "Interview",
        },
        {
            "company": "Amazon",
            "job_title": "SDE I",
            "status": "Rejected",
        },
        {
            "company": "Meta",
            "job_title": "Software Engineer",
            "status": "Applied",
        },
        {
            "company": "Netflix",
            "job_title": "Backend Engineer",
            "status": "Offer",
        },
    ]

    for job in jobs:
        response = client.post(
            "/jobs/",
            headers=headers,
            json=job,
        )
        assert response.status_code == 201


def test_dashboard_summary(client):
    headers = get_auth_headers(client)
    create_dashboard_jobs(client, headers)

    response = client.get(
        "/dashboard/summary",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_applications"] == 5

    assert data["status_breakdown"]["Applied"] == 2
    assert data["status_breakdown"]["Interview"] == 1
    assert data["status_breakdown"]["Rejected"] == 1
    assert data["status_breakdown"]["Offer"] == 1

    assert data["status_breakdown"]["Screening"] == 0
    assert data["status_breakdown"]["Assessment"] == 0
    assert data["status_breakdown"]["Selected"] == 0
    assert data["status_breakdown"]["Withdrawn"] == 0
    assert data["status_breakdown"]["On Hold"] == 0


def test_dashboard_summary_without_jobs(client):
    headers = get_auth_headers(client)

    response = client.get(
        "/dashboard/summary",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_applications"] == 0

    for count in data["status_breakdown"].values():
        assert count == 0


def test_dashboard_summary_is_user_specific(client):
    user_a_headers = get_auth_headers(
        client, "summaryusera@example.com"
    )
    user_b_headers = get_auth_headers(
        client, "summaryuserb@example.com"
    )

    create_dashboard_jobs(client, user_a_headers)

    response = client.get(
        "/dashboard/summary",
        headers=user_b_headers
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_applications"] == 0

    for count in data["status_breakdown"].values():
        assert count == 0


def test_dashboard_analytics_status_counts(client):
    headers = get_auth_headers(client)
    create_dashboard_jobs(client, headers)

    response = client.get(
        "/dashboard/analytics",
        headers=headers,
        params={"months": 12},
    )

    assert response.status_code == 200

    data = response.json()

    # Verify total applications.
    assert data["total_applications"] == 5

    # Verify monthly application data exists.
    assert "monthly_applications" in data
    assert len(data["monthly_applications"]) == 12

    # Verify application funnel structure.
    assert "application_funnel" in data

    funnel = data["application_funnel"]

    assert funnel["interview_reached"]["count"] == 2
    assert funnel["offer_reached"]["count"] == 1
    assert funnel["selected"]["count"] == 0


def test_dashboard_analytics_conversion_funnel(client):
    headers = get_auth_headers(client)
    create_dashboard_jobs(client, headers)

    response = client.get(
        "/dashboard/analytics",
        headers=headers,
        params={"months": 12},
    )

    assert response.status_code == 200

    funnel = response.json()["application_funnel"]

    # Interview + Offer + Selected = 2
    assert funnel["interview_reached"]["count"] == 2
    assert funnel["interview_reached"]["percentage"] == 40.0

    # Offer + Selected = 1
    assert funnel["offer_reached"]["count"] == 1
    assert funnel["offer_reached"]["percentage"] == 20.0

    assert funnel["selected"]["count"] == 0
    assert funnel["selected"]["percentage"] == 0.0


def test_dashboard_analytics_without_jobs(client):
    headers = get_auth_headers(client)

    response = client.get(
        "/dashboard/analytics",
        headers=headers,
        params={"months": 12},
    )

    assert response.status_code == 200

    data = response.json()

    assert data["total_applications"] == 0

    assert len(data["monthly_applications"]) == 12

    assert all(
        month["applications"] == 0
        for month in data["monthly_applications"]
    )

    funnel = data["application_funnel"]

    assert funnel["interview_reached"]["count"] == 0
    assert funnel["interview_reached"]["percentage"] == 0.0

    assert funnel["offer_reached"]["count"] == 0
    assert funnel["offer_reached"]["percentage"] == 0.0

    assert funnel["selected"]["count"] == 0
    assert funnel["selected"]["percentage"] == 0.0


def test_dashboard_recent_activity(client):
    headers = get_auth_headers(client)
    create_dashboard_jobs(client, headers)

    response = client.get(
        "/dashboard/recent-activity",
        headers=headers,
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 5

    # Verify the expected response fields.
    expected_fields = {
        "job_id",
        "company",
        "job_title",
        "status",
        "created_at",
        "updated_at",
    }

    assert expected_fields.issubset(data[0].keys())

    # Verify descending order by updated_at.
    updated_dates = [job["updated_at"] for job in data]
    assert updated_dates == sorted(updated_dates, reverse=True)


def test_dashboard_recent_activity_respects_limit(client):
    headers = get_auth_headers(client)
    create_dashboard_jobs(client, headers)

    response = client.get(
        "/dashboard/recent-activity",
        headers=headers,
        params={"limit": 2},
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data) == 2


def test_dashboard_recent_activity_is_user_specific(client):
    headers_a = get_auth_headers(
        client,
        email="activityusera@example.com",
    )
    create_dashboard_jobs(client, headers_a)

    headers_b = get_auth_headers(
        client,
        email="activityuserb@example.com",
    )

    response = client.get(
        "dashboard/recent-activity",
        headers=headers_b
    )

    assert response.status_code == 200
    assert response.json() == []