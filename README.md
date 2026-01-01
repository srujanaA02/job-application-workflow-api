# Job Application Workflow Management API

A backend REST API for managing job applications through a controlled hiring workflow.
This system is designed with strict state management, role-based access control, and
asynchronous background processing to reflect real-world Applicant Tracking Systems (ATS).

---

## Overview

This project implements a Job Application Tracking System that goes beyond basic CRUD
operations by enforcing workflow rules, maintaining an audit trail, and offloading
non-critical tasks to background workers.

Key highlights:
- Controlled application stage transitions using a state machine
- Secure role-based authorization (RBAC)
- Background email notifications using a message queue
- Strong data integrity guarantees using database transactions

---

## Key Features

- **Application Workflow Enforcement**  
  Applications move through a predefined hiring pipeline:  
  Applied → Screening → Interview → Offer → Hired  
  Applications can be rejected from any stage.

- **Role-Based Access Control (RBAC)**  
  Different permissions for Candidates, Recruiters, and Hiring Managers.

- **Transactional Data Integrity**  
  Application stage updates and audit log creation are handled atomically using
  database transactions.

- **Asynchronous Email Processing**  
  Email notifications are queued and processed by background workers to keep API
  responses fast.

- **Audit Logging**  
  Every application stage change is recorded for traceability.

- **RESTful API Design**  
  Clean and well-structured endpoints following best practices.

---

## Technology Stack

- Runtime: Node.js
- Framework: Express.js
- Database: PostgreSQL
- ORM: Sequelize
- Authentication: JWT
- Background Jobs: BullMQ with Redis
- Email Service: SendGrid
- Testing: Jest, Supertest

---

## Architecture Overview

The system follows a layered architecture to ensure separation of concerns.

### Core Layers
- Models – Database schema and relationships
- Services – Business logic (workflow validation, transactions, notifications)
- Controllers – Request handling and response formatting
- Routes – API endpoint definitions
- Middleware – Authentication and authorization

### Background Processing
- Email-related tasks are published to a Redis-backed queue
- A separate worker process consumes and executes these jobs
- Email failures never block API responses

---

## Project Structure

src/
├── config/          # Environment & database configuration
├── controllers/     # API request handlers
├── jobs/            # Background job processors
├── middleware/      # Auth & RBAC middleware
├── models/          # Sequelize models
├── routes/          # API routes
├── services/        # Business logic
└── demo/            # Workflow demo scripts

---

## Core Domain Models

- User – Candidates, recruiters, and hiring managers
- Company – Organizations that post jobs
- Job – Job postings
- Application – Candidate applications with workflow stage
- ApplicationHistory – Immutable audit log

---

## Workflow Rules

Applied → Screening → Interview → Offer → Hired  
Rejected is allowed from any stage.  
Skipping stages is not permitted.

---

## Data Integrity & Transactions

All application stage changes are executed inside database transactions.

This ensures that:
- Application stage updates
- ApplicationHistory audit entries

are either both committed or both rolled back, preventing inconsistent data.

---

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login

### Jobs
- GET /api/jobs
- GET /api/jobs/:id
- POST /api/jobs (Recruiters only)
- PUT /api/jobs/:id (Recruiters only)
- DELETE /api/jobs/:id (Recruiters only)

### Applications
- POST /api/applications (Candidates only)
- GET /api/applications/:id
- PUT /api/applications/:id/stage (Recruiters only)
- GET /api/applications

---

## Role Permissions

Candidate: Apply and view own applications  
Recruiter: Manage jobs and application stages  
Hiring Manager: View company applications  

---

## Setup Instructions

### Prerequisites
- Node.js (v12+)
- PostgreSQL
- Redis
- SendGrid account

---

### Installation

git clone https://github.com/your-username/job-application-workflow-api.git  
cd job-application-workflow-api  
npm install  

---

### Environment Variables

Create a .env file:

DB_NAME=your_database_name  
DB_USER=your_database_user  
DB_PASSWORD=your_database_password  
DB_HOST=localhost  
DB_PORT=5432  

JWT_SECRET=your_jwt_secret  

REDIS_URL=redis://localhost:6379  
SENDGRID_API_KEY=your_sendgrid_api_key  

PORT=3000  

---

### Running the Application

Start API server:
npm start  

Start background worker (separate terminal):
npm run worker  

---

## Testing

npm test  
npm run test:integration  

---

## License

This project is licensed under the MIT License.
