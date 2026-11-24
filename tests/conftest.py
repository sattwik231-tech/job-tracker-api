import pytest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker

from app.core.config import settings
from app.db.base import Base
from app.db.database import get_db
from app.main import app
from app.models import User, Job

# 1. Construct the test database URL
database_url = make_url(settings.database_url)

if database_url.database == "job_tracker_test":
    test_database_url = database_url
else:
    test_database_url = database_url.set(
        database="job_tracker_test"
    )


# 2. Create a seperate SQLAlchemy engine.
test_engine = create_engine(test_database_url)

# 3. Create a session factory for tesing
TestingSessionLocal = sessionmaker(
    bind=test_engine,
    autoflush=False,
    autocommit=False,
)

# 4. Create daabase tables once for the test session.
@pytest.fixture(scope="session", autouse=True)
def create_test_tables():
    Base.metadata.create_all(bind=test_engine)
    yield

# 5. Provide an isolated database session for each test.
@pytest.fixture
def db_session():
    connection = test_engine.connect()
    transaction = connection.begin()

    session = TestingSessionLocal(
        bind=connection,
        join_transaction_mode="create_savepoint"
    )

    try:
        yield session
    finally:
        session.close()
        transaction.rollback()
        connection.close()

# 6. Override FastAPI's database dependency.
@pytest.fixture
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()