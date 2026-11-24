# Job Tracker API

A RESTful backend application built with **FastAPI and PostgreSQL** to help users manage and track their job applications in one place.

The Job Tracker API provides secure user authentication, application management, advanced filtering, and dashboard analytics. It is designed with a modular architecture, database migrations, input validation, and automated testing.

## Features

### Authentication and Security

- User registration and login.
- JWT-based authentication.
- Password hashing using Argon2.
- Protected endpoints requiring authentication.
- User-specific data access and authorization.

### Job Application Management

- Create, retrieve, update, and delete job applications.
- Track application statuses:
  - Applied
  - Screening
  - Assessment
  - Interview
  - Offer
  - Selected
  - Rejected
  - Withdrawn
  - On Hold
- Store company name, job title, location, job URL, salary, application date, source, and notes.

### Search, Filtering and Pagination

- Search applications by company, job title, and location.
- Filter by application status, company, and location.
- Filter by salary range and application date.
- Paginated API responses.
- Sort applications by supported fields and order.

### Dashboard and Analytics

- Total application count.
- Application status breakdown.
- Monthly application statistics.
- Application conversion funnel.
- Recent application activity.

### Database and Testing

- PostgreSQL database integration.
- SQLAlchemy ORM.
- Alembic database migrations.
- Pydantic request and response validation.
- Automated API testing with pytest and HTTPX.

## Technology Stack

| Category            | Technology           |
| ------------------- | -------------------- |
| Language            | Python               |
| Backend Framework   | FastAPI              |
| Database            | PostgreSQL           |
| ORM                 | SQLAlchemy           |
| Database Migrations | Alembic              |
| Data Validation     | Pydantic             |
| Authentication      | JWT (PyJWT)          |
| Password Hashing    | Argon2               |
| Testing             | Pytest, HTTPX        |
| API Documentation   | Swagger UI / OpenAPI |

## Project Structure

```text
job-tracker-api/
│
├── alembic/
│   └── versions/
│
├── app/
│   ├── core/
│   │   ├── config.py
│   │   ├── dependencies.py
│   │   └── security.py
│   │
│   ├── db/
│   │   ├── base.py
│   │   └── database.py
│   │
│   ├── models/
│   │   ├── user.py
│   │   ├── job.py
│   │   └── __init__.py
│   │
│   ├── routers/
│   │   ├── auth.py
│   │   ├── jobs.py
│   │   └── dashboard.py
│   │
│   ├── schemas/
│   │   ├── user.py
│   │   └── job.py
│   │
│   └── main.py
│
├── tests/
│
├── .env.example
├── .gitignore
├── alembic.ini
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/sattwik231-tech/job-tracker-api.git
cd job-tracker-api
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it on Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a template.

```env
DATABASE_URL=postgresql://username:password@localhost:5432/job_tracker
SECRET_KEY=your-secure-secret-key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

Replace the database credentials and generate your own secure secret key.

**Important:** Never commit your actual `.env` file or secret key to version control.

### 5. Set up PostgreSQL

Install and start PostgreSQL, then create a database named:

```sql
CREATE DATABASE job_tracker;
```

Ensure that the database URL in `.env` matches your PostgreSQL configuration.

### 6. Run database migrations

Apply the existing Alembic migrations:

```bash
alembic upgrade head
```

### 7. Start the development server

```bash
uvicorn app.main:app --reload
```

The API will be available at:

```text
http://127.0.0.1:8000
```

## API Documentation

FastAPI automatically generates interactive API documentation.

Once the server is running, access:

- **Swagger UI:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
- **ReDoc:** [http://127.0.0.1:8000/redoc](http://127.0.0.1:8000/redoc)

### API Endpoints

| Method | Endpoint                     | Description                     |
| ------ | ---------------------------- | ------------------------------- |
| GET    | `/`                          | Database health check           |
| POST   | `/auth/register`             | Register a new user             |
| POST   | `/auth/login`                | Authenticate a user             |
| POST   | `/jobs/`                     | Create a job application        |
| GET    | `/jobs/`                     | List job applications           |
| GET    | `/jobs/{job_id}`             | Retrieve a specific application |
| PATCH  | `/jobs/{job_id}`             | Update an application           |
| DELETE | `/jobs/{job_id}`             | Delete an application           |
| GET    | `/dashboard/summary`         | Retrieve dashboard summary      |
| GET    | `/dashboard/analytics`       | Retrieve application analytics  |
| GET    | `/dashboard/recent-activity` | Retrieve recent activity        |

Most application and dashboard endpoints require a valid JWT bearer token.

## Running Tests

The project includes automated tests covering authentication, job application operations, validation, filtering, pagination, authorization, and dashboard functionality.

Run the complete test suite:

```bash
pytest -v
```

## Project Progress & Roadmap

### Backend Development

- [x] RESTful API development using FastAPI
- [x] PostgreSQL database integration with SQLAlchemy
- [x] Database schema management using Alembic
- [x] JWT-based authentication and authorization
- [x] Password hashing using Argon2
- [x] Job application CRUD operations
- [x] Search, filtering, sorting, and pagination
- [x] Dashboard summary and application analytics
- [x] Input validation and edge-case handling
- [x] Automated testing with pytest and HTTPX

### Upcoming Development

- [ ] Frontend development using React and TypeScript
- [ ] Frontend and backend integration
- [ ] Production deployment
- [ ] End-to-end application testing

## Author

**Sattwik Das**

B.Tech in Information Technology

GitHub: [sattwik231-tech](https://github.com/sattwik231-tech)

---

*This project was developed as a practical backend engineering project to demonstrate REST API development, database management, authentication, validation, and automated testing using Python and modern backend technologies.*
