
import os
import pyodbc

# ==========================================
# SQL SERVER CONNECTION SETTINGS
# ==========================================

SERVER = os.getenv(
    "DB_SERVER",
    r"(localdb)\MSSQLLocalDB"
)

DATABASE = os.getenv(
    "DB_NAME",
    "CountryTrustDB"
)

# Windows Authentication
AUTH_TYPE = "windows"


# ==========================================
# DATABASE CONNECTION FUNCTION
# ==========================================

def get_connection():

    connection_string = (
        "DRIVER={ODBC Driver 18 for SQL Server};"
        f"SERVER={SERVER};"
        f"DATABASE={DATABASE};"
        "Trusted_Connection=yes;"
        "Encrypt=yes;"
        "TrustServerCertificate=yes;"
    )

    return pyodbc.connect(
        connection_string,
        timeout=10
    )


# ==========================================
# TEST DATABASE CONNECTION
# ==========================================

def test_connection():

    connection = None

    try:
        connection = get_connection()

        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                DB_NAME() AS DatabaseName,
                @@SERVERNAME AS ServerName
        """)

        result = cursor.fetchone()

        print("================================")
        print("DATABASE CONNECTION SUCCESSFUL!")
        print("================================")
        print("Database:", result.DatabaseName)
        print("Server:", result.ServerName)

        # Check CW2 schema
        cursor.execute("""
            SELECT COUNT(*)
            FROM sys.schemas
            WHERE name = 'CW2'
        """)

        schema_exists = cursor.fetchone()[0]

        if schema_exists:
            print("CW2 Schema: FOUND")
        else:
            print("CW2 Schema: NOT FOUND")

        print("================================")

    except pyodbc.Error as error:
        print("DATABASE CONNECTION FAILED!")
        print("Error:", error)

    finally:
        if connection:
            connection.close()


# ==========================================
# RUN CONNECTION TEST
# ==========================================

if __name__ == "__main__":
    test_connection()
