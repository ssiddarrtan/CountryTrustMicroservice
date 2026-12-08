# CountryTrustMicroservice
Country Trust Trail – Microservice Coursework 2
# Country Trust Trail – Microservice Coursework 2

## 1. Project Overview

Country Trust Trail is a web-based outdoor adventure management system developed for Microservice Coursework 2.

The application provides features for managing member profiles, subscription plans, payments, outdoor activities, hiking trails, recommendations and member reviews.

The system uses FastAPI for backend API development, Microsoft SQL Server for data storage, and HTML, CSS and JavaScript for the frontend.

## 2. Project Objectives

- Manage member profiles and registration records.
- Manage subscription plans and payment information.
- Record outdoor activities.
- Manage hiking trails.
- Provide trail recommendations.
- Allow members to submit reviews and ratings.
- Store and retrieve application data using SQL Server.

## 3. Technologies Used

| Component | Technology |
|---|---|
| Backend | Python 3.11 |
| API Framework | FastAPI |
| Database | Microsoft SQL Server 2022 |
| Database Connectivity | PyODBC |
| ODBC Driver | Microsoft ODBC Driver 18 |
| Frontend | HTML, CSS, JavaScript |
| API Testing | Swagger UI |
| Containerisation | Docker |
| Container Management | Docker Compose |
| Version Control | GitHub |
| Application Server | Uvicorn |

## 4. Project Structure

```text
CountryTrustMicroservice/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── main.py
├── database.py
├── requirements.txt
├── CountryTrust_CW2.sql
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .gitignore
└── README.md
```

## 5. Database Design

The application uses a Microsoft SQL Server database named `CountryTrustDB`.

The CW2 database contains eight tables:

1. CW2.Activity
2. CW2.Payment
3. CW2.Profile
4. CW2.ProfileRegistrationLog
5. CW2.Recommendation
6. CW2.Review
7. CW2.SubscriptionPlan
8. CW2.Trails

The SQL database script is provided in:

`CountryTrust_CW2.sql`

The script contains the exported CW2 database structure and sample data.

## 6. Database Setup

### Option A: Using Docker SQL Server

The Docker configuration uses SQL Server 2022 Developer Edition.

Requirements:

- Docker Desktop
- Docker Compose
- SQL Server Management Studio (SSMS), for database setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/ssiddarrtan/CountryTrustMicroservice.git
```

Navigate into the project directory:

```bash
cd CountryTrustMicroservice
```

### Step 2: Configure Environment Variables

Create a file named `.env` in the project root directory.

Add:

```env
SA_PASSWORD=YourStrongUniquePassword
```

Replace the example with a strong password that meets SQL Server password complexity requirements.

Do not upload `.env` to GitHub or share its contents.

### Step 3: Start the SQL Server Container

Run:

```bash
docker compose up -d database
```

Check the container:

```bash
docker ps
```

Wait until SQL Server is ready for client connections.

### Step 4: Create the Database

Open SQL Server Management Studio (SSMS).

Connect using:

| Setting | Value |
|---|---|
| Server Name | localhost,1433 |
| Authentication | SQL Server Authentication |
| Login | sa |
| Password | Password configured in `.env` |
| Encryption | Mandatory |
| Trust Server Certificate | Enabled |

Create a database named:

`CountryTrustDB`

### Step 5: Import the CW2 SQL Script

1. Open `CountryTrust_CW2.sql` in SSMS.
2. Connect to the Docker SQL Server instance.
3. Confirm that the script targets `CountryTrustDB`.
4. Execute the script.
5. Refresh the database tables.

Verify that all eight CW2 tables have been created.

## 7. Docker Application Setup

The project uses Docker Compose to manage the application and database containers.

The Docker configuration consists of:

- **API service:** Runs the FastAPI backend and serves the frontend.
- **Database service:** Runs Microsoft SQL Server 2022.
- **Persistent volume:** Stores SQL Server database files.

### Build the API Image

```bash
docker compose build api
```

### Start the Application

After SQL Server is ready and the CW2 database has been imported, run:

```bash
docker compose up -d api
```

### Check Running Containers

```bash
docker ps
```

The expected containers are:

- countrytrust-db
- countrytrust-api

### View Application Logs

```bash
docker logs countrytrust-api
```

### Stop the Containers

```bash
docker compose down
```

The SQL Server data volume is retained when the containers are stopped using this command.

To remove the database volume as well, use:

```bash
docker compose down -v
```

**Warning:** This removes the Docker database's persistent data. Do not run it unless you intend to delete that data.

## 8. Accessing the Application

After both containers are running, access the application through:

**Frontend:**

http://localhost:8000

**FastAPI Swagger Documentation:**

http://localhost:8000/docs

**Alternative API Documentation:**

http://localhost:8000/redoc

Swagger UI provides an interactive interface for exploring and testing the available API endpoints.

## 9. Running Without Docker

The application can also be run directly using Python and an existing compatible SQL Server installation.

### Step 1: Create a Virtual Environment

```bash
python -m venv venv
```

### Step 2: Activate the Virtual Environment

Windows:

```bash
venv\Scripts\activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure Database Connection

The default database configuration uses Windows LocalDB authentication.

The application also supports environment variables for configuring the SQL Server connection.

For a Docker SQL Server connection, the environment variables are configured through Docker Compose.

### Step 5: Run FastAPI

```bash
uvicorn main:app --reload
```

Open:

http://127.0.0.1:8000

## 10. API Testing

FastAPI provides interactive API documentation through Swagger UI.

To test the API:

1. Start the application.
2. Open `/docs` in your browser.
3. Expand the available API endpoints.
4. Select an endpoint.
5. Click Try it out.
6. Enter the required request information.
7. Click Execute.
8. Review the response and status code.

API testing helps verify that the backend operations and database interactions work as expected.

## 11. Security and Data Management

The project applies several practices to support secure development and database management:

- Database credentials are stored in environment variables.
- The `.env` file is excluded from GitHub using `.gitignore`.
- `.dockerignore` prevents unnecessary files from being included in Docker builds.
- Database records are stored in a persistent Docker volume.
- SQL Server connections use encrypted connections with certificate trust configured for the development environment.

The SQL Server Developer Edition container is intended for development and testing purposes.

## 12. Version Control

GitHub is used to manage and store the project's source code and documentation.

Repository:

https://github.com/ssiddarrtan/CountryTrustMicroservice

The repository includes:

- Backend source code
- Frontend source code
- Database connection module
- Python dependencies
- CW2 SQL database script
- Docker configuration
- Project documentation

## 13. Conclusion

The Country Trust Trail project demonstrates the development of a web-based outdoor adventure management system using Python, FastAPI, Microsoft SQL Server and frontend technologies.

Docker and Docker Compose provide a containerised environment for running the backend application and database services.

The GitHub repository provides the source code, SQL database script and setup instructions to support installation, testing and further development.

---

**Country Trust Trail – Microservice Coursework 2**
To access Swagger UI:

http://127.0.0.1:8000/docs

The available API operations can be explored and tested through the interactive documentation.

## 11. Version Control

GitHub is used to store and manage the project source code.

Repository:

https://github.com/ssiddarrtan/CountryTrustMicroservice

The repository includes the backend source code, frontend files, database connection module, Python dependencies and SQL database script.

## 12. Conclusion

The Country Trust Trail project demonstrates the implementation of a web-based outdoor adventure management system using microservice-oriented development concepts.

By integrating FastAPI, Python, Microsoft SQL Server and frontend technologies, the project provides an organised approach to managing member information, activities, payments, subscriptions, recommendations and reviews.

The GitHub repository provides the source code and database setup script to support project installation, testing and further development.

---

**Country Trust Trail – Microservice Coursework 2**

Developed as part of the academic coursework project.
