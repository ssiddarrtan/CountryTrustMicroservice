
import os
import pyodbc

# Database configuration
SERVER = os.getenv("DB_SERVER", r"(localdb)\MSSQLLocalDB")
DATABASE = os.getenv("DB_NAME", "CountryTrustDB")
AUTH_TYPE = os.getenv("DB_AUTH", "windows").lower()

DRIVER = os.getenv(
    "DB_DRIVER",
    "ODBC Driver 18 for SQL Server"
)


def get_connection():

    connection_string = (
        f"DRIVER={{{DRIVER}}};"
        f"SERVER={SERVER};"
        f"DATABASE={DATABASE};"
        "Encrypt=yes;"
        "TrustServerCertificate=yes;"
    )

    if AUTH_TYPE == "windows":
        connection_string += "Trusted_Connection=yes;"
    else:
        username = os.getenv("DB_USER", "sa")
        password = os.getenv("DB_PASSWORD")

        if not password:
            raise ValueError("DB_PASSWORD is not configured")

        connection_string += (
            f"UID={username};"
            f"PWD={password};"
        )

    return pyodbc.connect(
        connection_string,
        timeout=30
    )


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

        cursor.execute("""
            SELECT COUNT(*)
            FROM sys.schemas
            WHERE name = 'CW2'
        """)

        if cursor.fetchone()[0]:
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


if __name__ == "__main__":
    test_connection()
