from sqlalchemy.orm import Session

from app.core.security import verify_password, decode_access_token
from app.models.user import User

def test_register_user_success(client):
    """Test successful user registraion."""

    response = client.post(
        "/auth/register",
        json={
            "name": "John Doe",
            "email": "john@example.com",
            "password": "StrongPass123"
        }
    )

    assert response.status_code == 201

    data = response.json()

    assert data["id"] is not None
    assert data["name"] == "John Doe"
    assert data["email"] == "john@example.com"
    assert "password" not in data
    assert "hashed_password" not in data
    assert "created_at" in data
    assert "updated_at" in data


def test_register_user_duplicate_email(client):
    """Test that duplicate email regisration is rejected."""

    user_data = {
        "name": "John Doe",
        "email": "john@example.com",
        "password": "StrongPass123"
    }

    first_response = client.post(
        "/auth/register",
        json=user_data,
    )

    second_response = client.post(
        "/auth/register",
        json=user_data
    )

    assert first_response.status_code == 201
    assert second_response.status_code == 409
    assert second_response.json()["detail"] == "Email is already registered"


def test_register_user_invalid_email(client):
    """Test registraion wih an invalid email"""

    response = client.post(
        "/auth/register",
        json={
            "name": "John Doe",
            "email": "invalid-email",
            "password": "StrongPass123"
        }
    )

    assert response.status_code == 422



def test_register_user_short_password(client):
    """Test regisraion with a password shorter han 8 characters."""

    response = client.post(
        "/auth/register",
        json={
            "name": "John Doe",
            "email": "john@example.com",
            "password": "short"
        }
    )

    assert response.status_code == 422


def test_password_is_hashed(client, db_session):
    """Verify that password are stored in hashes, not plaintext."""

    password = "StrongPass123"

    response = client.post(
        "/auth/register",
        json={
            "name": "John Doe",
            "email": "john@example.com",
            "password": password
        }
    )

    assert response.status_code == 201

    user = db_session.query(User).filter(
        User.email == "john@example.com"
    ).first()

    assert user is not None
    assert user.hashed_password != password
    assert verify_password(password, user.hashed_password) is True
    assert verify_password("WrongPassword123", user.hashed_password) is False


def test_login_success(client):
    """Test successful login and JWT generation."""

    client.post(
        "/auth/register",
        json={
            "name": "John Doe",
            "email": "john@example.com",
            "password": "StrongPass123"
        }
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "john@example.com",
            "password": "StrongPass123"
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"

    payload = decode_access_token(data["access_token"])

    assert payload["sub"] is not None


def test_login_incorrect_password(client):
    """Test login with an incorrect password."""

    client.post(
        "/auth/register",
        json={
            "name": "John Doe",
            "email": "john@example.com",
            "password": "StrongPass123"
        }
    )

    response = client.post(
        "/auth/login",
        json={
            "email": "john@example.com",
            "password": "WrongPass123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"


def test_login_unregistered_email(client):
    """Test login with an email that does not exist."""

    response = client.post(
        "/auth/login",
        json={
            "email": "unknown@example.com",
            "password": "StrongPass123"
        }
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Invalid email or password"