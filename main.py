
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path

from pydantic import BaseModel, Field, EmailStr
import pyodbc

from database import get_connection


# ==========================================
# COUNTRY TRUST TRAIL API
# ==========================================

app = FastAPI(
    title="Country Trust Trail",
    description="Outdoor Adventure Management System API",
    version="1.0.0"
)


# ==========================================
# FRONTEND CONFIGURATION
# ==========================================

FRONTEND_DIR = Path(__file__).parent / "frontend"

app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND_DIR)),
    name="static"
)


# ==========================================
# DATA MODELS
# ==========================================

class ProfileCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    display_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    home_region: str = Field(min_length=1, max_length=100)


class ProfileUpdate(BaseModel):
    display_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    home_region: str = Field(min_length=1, max_length=100)


# ==========================================
# DATABASE HELPER
# ==========================================

def row_to_dict(cursor, row):
    columns = [column[0] for column in cursor.description]
    return dict(zip(columns, row))


# ==========================================
# HOME PAGE - FRONTEND
# ==========================================

@app.get("/", include_in_schema=False)
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


# ==========================================
# DATABASE HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("SELECT DB_NAME()")
        database = cursor.fetchone()[0]

        return {
            "status": "Healthy",
            "database": database
        }

    except pyodbc.Error:
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# DASHBOARD STATISTICS
# ==========================================

@app.get("/api/dashboard")
def dashboard_statistics():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        tables = [
            "Profile",
            "Trails",
            "Activity",
            "SubscriptionPlan",
            "Payment",
            "Recommendation",
            "Review"
        ]

        statistics = {}

        for table in tables:
            cursor.execute(
                f"SELECT COUNT(*) FROM CW2.{table}"
            )

            statistics[table] = cursor.fetchone()[0]

        return {
            "application": "Country Trust Trail",
            "statistics": statistics
        }

    except pyodbc.Error:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve dashboard statistics"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# GET ALL MEMBERS
# ==========================================

@app.get("/api/profiles")
def get_all_profiles():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                ProfileID,
                Username,
                DisplayName,
                Email,
                HomeRegion,
                PreferredDistanceUnit,
                AccountRole,
                DateJoined
            FROM CW2.Profile
            ORDER BY ProfileID DESC
        """)

        profiles = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(profiles),
            "profiles": profiles
        }

    except pyodbc.Error:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve members"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# GET MEMBER BY ID
# ==========================================

@app.get("/api/profiles/{profile_id}")
def get_profile(profile_id: int):

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute(
            "EXEC CW2.GetProfile @ProfileID = ?",
            profile_id
        )

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        return row_to_dict(cursor, row)

    except HTTPException:
        raise

    except pyodbc.Error:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve member"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# CREATE NEW MEMBER
# ==========================================

@app.post("/api/profiles", status_code=201)
def create_profile(profile: ProfileCreate):

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            EXEC CW2.AddProfile
                @Username = ?,
                @DisplayName = ?,
                @Email = ?,
                @HomeRegion = ?
        """,
            profile.username,
            profile.display_name,
            str(profile.email),
            profile.home_region
        )

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=500,
                detail="Profile creation returned no result"
            )

        result = row_to_dict(cursor, row)

        connection.commit()

        return {
            "message": "Member registered successfully",
            "profile": result
        }

    except HTTPException:
        if connection:
            connection.rollback()
        raise

    except pyodbc.Error as error:

        if connection:
            connection.rollback()

        if "50001" in str(error):
            raise HTTPException(
                status_code=409,
                detail="Username already exists"
            )

        raise HTTPException(
            status_code=500,
            detail="Unable to register member"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# UPDATE MEMBER
# ==========================================

@app.put("/api/profiles/{profile_id}")
def update_profile(
    profile_id: int,
    profile: ProfileUpdate
):

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            EXEC CW2.UpdateProfile
                @ProfileID = ?,
                @DisplayName = ?,
                @Email = ?,
                @HomeRegion = ?
        """,
            profile_id,
            profile.display_name,
            str(profile.email),
            profile.home_region
        )

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        result = row_to_dict(cursor, row)

        connection.commit()

        return {
            "message": "Member updated successfully",
            "profile": result
        }

    except HTTPException:
        if connection:
            connection.rollback()
        raise

    except pyodbc.Error as error:

        if connection:
            connection.rollback()

        if "50002" in str(error):
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        raise HTTPException(
            status_code=500,
            detail="Unable to update member"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# DELETE MEMBER
# ==========================================

@app.delete("/api/profiles/{profile_id}")
def delete_profile(profile_id: int):

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute(
            "EXEC CW2.DeleteProfile @ProfileID = ?",
            profile_id
        )

        result = cursor.fetchone()

        if result is None:
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        connection.commit()

        return {
            "message": result[0]
        }

    except HTTPException:
        if connection:
            connection.rollback()
        raise

    except pyodbc.Error as error:

        if connection:
            connection.rollback()

        if "50003" in str(error):
            raise HTTPException(
                status_code=404,
                detail="Member not found"
            )

        if "50004" in str(error):
            raise HTTPException(
                status_code=409,
                detail="Member has related records and cannot be deleted"
            )

        raise HTTPException(
            status_code=500,
            detail="Unable to delete member"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# SUBSCRIPTION PLAN MANAGEMENT
# ==========================================

@app.get("/api/subscription-plans")
def get_subscription_plans():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                PlanID,
                PlanName,
                PlanPrice
            FROM CW2.SubscriptionPlan
            ORDER BY PlanID
        """)

        plans = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(plans),
            "plans": plans
        }

    except pyodbc.Error:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve subscription plans"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# PAYMENT MANAGEMENT
# ==========================================

@app.get("/api/payments")
def get_all_payments():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                P.PaymentID,
                P.ProfileID,
                PR.DisplayName,
                P.PlanID,
                SP.PlanName,
                P.PaymentAmount,
                P.PaymentDate,
                P.PaymentStatus,
                P.RenewalDate

            FROM CW2.Payment P

            LEFT JOIN CW2.Profile PR
                ON P.ProfileID = PR.ProfileID

            LEFT JOIN CW2.SubscriptionPlan SP
                ON P.PlanID = SP.PlanID

            ORDER BY P.PaymentDate DESC
        """)

        payments = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(payments),
            "payments": payments
        }

    except pyodbc.Error:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve payment records"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# TRAIL MANAGEMENT
# ==========================================

# GET ALL TRAILS

@app.get("/api/trails")
def get_all_trails():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                TrailID,
                TrailName,
                TrailLocation,
                DifficultyLevel,
                TrailDistanceKM,
                EstimateDurationMinutes AS EstimateDuration,
                TrailDescription

            FROM CW2.Trails

            ORDER BY TrailID DESC
        """)

        trails = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(trails),
            "trails": trails
        }

    except pyodbc.Error as error:

        print("Trail database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve trails"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# GET TRAIL BY ID
# ==========================================

@app.get("/api/trails/{trail_id}")
def get_trail(trail_id: int):

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                TrailID,
                TrailName,
                TrailLocation,
                DifficultyLevel,
                TrailDistanceKM,
                EstimateDurationMinutes AS EstimateDuration,
                TrailDescription

            FROM CW2.Trails

            WHERE TrailID = ?
        """, trail_id)

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Trail not found"
            )

        return row_to_dict(cursor, row)

    except HTTPException:
        raise

    except pyodbc.Error as error:

        print("Trail database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve trail"
        )

    finally:
        if connection:
            connection.close()

# ==========================================
# ACTIVITY MANAGEMENT
# ==========================================

# GET ALL ACTIVITIES
@app.get("/api/activities")
def get_all_activities():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                A.ActivityID,
                A.ProfileID,
                P.DisplayName,
                A.TrailID,
                T.TrailName,
                A.ActivityType,
                A.ActivityDate,
                A.DurationMinutes,
                A.DistanceKM

            FROM CW2.Activity A

            LEFT JOIN CW2.Profile P
                ON A.ProfileID = P.ProfileID

            LEFT JOIN CW2.Trails T
                ON A.TrailID = T.TrailID

            ORDER BY A.ActivityDate DESC
        """)

        activities = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(activities),
            "activities": activities
        }

    except pyodbc.Error as error:

        print("Activity database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve activities"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# GET ACTIVITY BY ID
# ==========================================

@app.get("/api/activities/{activity_id}")
def get_activity(activity_id: int):

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                A.ActivityID,
                A.ProfileID,
                P.DisplayName,
                A.TrailID,
                T.TrailName,
                A.ActivityType,
                A.ActivityDate,
                A.DurationMinutes,
                A.DistanceKM

            FROM CW2.Activity A

            LEFT JOIN CW2.Profile P
                ON A.ProfileID = P.ProfileID

            LEFT JOIN CW2.Trails T
                ON A.TrailID = T.TrailID

            WHERE A.ActivityID = ?
        """, activity_id)

        row = cursor.fetchone()

        if row is None:
            raise HTTPException(
                status_code=404,
                detail="Activity not found"
            )

        return row_to_dict(cursor, row)

    except HTTPException:
        raise

    except pyodbc.Error as error:

        print("Activity database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve activity"
        )

    finally:
        if connection:
            connection.close()


# ==========================================
# RECOMMENDATIONS & REVIEWS
# ==========================================


# GET ALL TRAIL RECOMMENDATIONS

@app.get("/api/recommendations")
def get_all_recommendations():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                R.RecommendationID,
                R.ProfileID,
                P.DisplayName,
                R.TrailID,
                T.TrailName,
                T.TrailLocation,
                T.DifficultyLevel,
                T.TrailDistanceKM,
                R.MatchScore,
                R.RecommendationDate,
                R.RecommendationReason

            FROM CW2.Recommendation R

            LEFT JOIN CW2.Profile P
                ON R.ProfileID = P.ProfileID

            LEFT JOIN CW2.Trails T
                ON R.TrailID = T.TrailID

            ORDER BY R.RecommendationDate DESC
        """)

        recommendations = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(recommendations),
            "recommendations": recommendations
        }

    except pyodbc.Error as error:

        print("Recommendation database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve recommendations"
        )

    finally:
        if connection:
            connection.close()


# GET ALL MEMBER REVIEWS

@app.get("/api/reviews")
def get_all_reviews():

    connection = None

    try:
        connection = get_connection()
        cursor = connection.cursor()

        cursor.execute("""
            SELECT
                R.ReviewID,
                R.ProfileID,
                P.DisplayName,
                R.TrailID,
                T.TrailName,
                T.TrailLocation,
                R.StarRating,
                R.ReviewComment,
                R.ReviewDate

            FROM CW2.Review R

            LEFT JOIN CW2.Profile P
                ON R.ProfileID = P.ProfileID

            LEFT JOIN CW2.Trails T
                ON R.TrailID = T.TrailID

            ORDER BY R.ReviewDate DESC
        """)

        reviews = [
            row_to_dict(cursor, row)
            for row in cursor.fetchall()
        ]

        return {
            "total": len(reviews),
            "reviews": reviews
        }

    except pyodbc.Error as error:

        print("Review database error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve reviews"
        )

    finally:
        if connection:
            connection.close()
