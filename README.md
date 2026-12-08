# CountryTrustMicroservice
Country Trust Trail – Microservice Coursework 2
# Country Trust Trail – Microservice Coursework 2

## 1. Project Overview

Country Trust Trail is a web-based Outdoor Adventure Management System developed for Microservice Coursework 2.

The system provides a platform for managing outdoor adventure activities, member profiles, subscription plans, payments, trail recommendations and member reviews.

The project demonstrates the development of a microservice-based application using Python, FastAPI and Microsoft SQL Server.

## 2. Project Objectives

- Manage member profiles and registration records.
- Manage subscription plans and payment information.
- Record outdoor activities.
- Manage hiking trails.
- Provide personalised trail recommendations.
- Allow members to submit reviews and ratings.
- Store and retrieve application data through a SQL Server database.

## 3. Technologies Used

| Component | Technology |
|---|---|
| Backend | Python |
| API Framework | FastAPI |
| Database | Microsoft SQL Server |
| Database Connectivity | PyODBC |
| Frontend | HTML, CSS, JavaScript |
| API Testing | Swagger UI |
| Version Control | GitHub |
| Server | Uvicorn |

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
└── README.md
```

## 5. Database Configuration

The project uses Microsoft SQL Server with a database named `CountryTrustDB`.

The database contains the following CW2 tables:

1. CW2.Activity
2. CW2.Payment
3. CW2.Profile
4. CW2.ProfileRegistrationLog
5. CW2.Recommendation
6. CW2.Review
7. CW2.SubscriptionPlan
8. CW2.Trails

The database script is provided in:

`CountryTrust_CW2.sql`

### Database Setup

1. Install Microsoft SQL Server and SQL Server Management Studio (SSMS).
2. Open SSMS and connect to your SQL Server instance.
3. Create a database named `CountryTrustDB` if it does not already exist.

```sql
CREATE DATABASE CountryTrustDB;
```

4. Open `CountryTrust_CW2.sql` in SSMS.
5. Execute the SQL script against the `CountryTrustDB` database.
6. Refresh the database tables to verify that the CW2 tables have been created.

**Note:** The SQL script contains the exported CW2 database structure and sample data. The database connection settings must be configured to match the SQL Server instance being used.

## 6. Installation Requirements

Before running the project, install:

- Python 3.10 or later
- Microsoft SQL Server
- SQL Server ODBC Driver 18
- Microsoft SQL Server Management Studio
- Git

## 7. Installation Instructions

### Step 1: Clone the Repository

```bash
git clone https://github.com/ssiddarrtan/CountryTrustMicroservice.git
```

### Step 2: Open the Project Folder

```bash
cd CountryTrustMicroservice
```

### Step 3: Create a Virtual Environment

```bash
python -m venv venv
```

### Step 4: Activate the Virtual Environment

Windows:

```bash
venv\Scripts\activate
```

### Step 5: Install Dependencies

```bash
pip install -r requirements.txt
```

## 8. Database Connection Settings

The application uses PyODBC to connect to Microsoft SQL Server.

The default configuration is:

```python
DB_SERVER = r"(localdb)\MSSQLLocalDB"
DB_NAME = "CountryTrustDB"
```

The application also supports environment variables:

```text
DB_SERVER
DB_NAME
```

Make sure the SQL Server instance is running and the ODBC Driver 18 is installed before starting the application.

## 9. Running the Application

Start the FastAPI application using:

```bash
uvicorn main:app --reload
```

After the server starts, access the application through:

**Frontend:**

http://127.0.0.1:8000/

**API Documentation (Swagger UI):**

http://127.0.0.1:8000/docs

**Alternative API Documentation:**

http://127.0.0.1:8000/redoc

## 10. API Testing

The FastAPI Swagger interface can be used to test the available API endpoints.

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
