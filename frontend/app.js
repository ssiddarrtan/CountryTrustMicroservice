
"use strict";

// ==========================================
// COUNTRY TRUST TRAIL
// ADMIN DASHBOARD JAVASCRIPT
// ==========================================

const API_URL = "/api";

let allMembers = [];
let allTrails = [];
let allPayments = [];
let allSubscriptionPlans = [];
let allActivities = [];
let allRecommendations = [];
let allReviews = [];


// ==========================================
// COMMON HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function getElement(id) {
    return document.getElementById(id);
}

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),
            ...options.headers
        }
    });

    let result = {};

    try {
        result = await response.json();
    } catch {
        result = {};
    }

    if (!response.ok) {
        throw new Error(
            result.detail || result.message || "Request failed."
        );
    }

    return result;
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "-";

    return date.toLocaleDateString("en-MY", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function formatCurrency(value) {
    return Number(value || 0).toLocaleString("en-MY", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageName) {

    document.querySelectorAll(".page-section").forEach(page => {
        page.classList.add("hidden");
    });

    const selectedPage = getElement(`${pageName}-page`);

    if (selectedPage) {
        selectedPage.classList.remove("hidden");
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );
    });

    const headings = {
        dashboard: "Dashboard Overview",
        members: "Member Management",
        trails: "Trail Management",
        activities: "Activity Records",
        subscriptions: "Subscriptions & Payments",
        recommendations: "Recommendations & Reviews"
    };

    const heading = getElement("page-heading");

    if (heading) {
        heading.textContent =
            headings[pageName] || "Country Trust Trail";
    }

    if (pageName === "dashboard") {
        loadDashboard();
        loadRecentMembers();
    }

    if (pageName === "members") {
        loadMembers();
    }

    if (pageName === "trails") {
        loadTrails();
    }

    if (pageName === "activities") {
        loadActivities();
    }

    if (pageName === "subscriptions") {
        loadSubscriptionPlans();
        loadPayments();
    }

    if (pageName === "recommendations") {
        prepareRecommendationsPage();
        loadRecommendationsAndReviews();
    }
}


// Sidebar navigation

document.querySelectorAll("[data-page]").forEach(link => {

    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });

});


// Dashboard navigation buttons

document.querySelectorAll("[data-page-link]").forEach(button => {

    button.addEventListener("click", () => {
        showPage(button.dataset.pageLink);
    });

});


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

async function loadDashboard() {

    try {

        const data = await apiRequest("/dashboard");
        const stats = data.statistics || {};

        if (getElement("total-members")) {
            getElement("total-members").textContent = stats.Profile ?? 0;
        }

        if (getElement("total-trails")) {
            getElement("total-trails").textContent = stats.Trails ?? 0;
        }

        if (getElement("total-activities")) {
            getElement("total-activities").textContent = stats.Activity ?? 0;
        }

        if (getElement("total-subscriptions")) {
            getElement("total-subscriptions").textContent = stats.SubscriptionPlan ?? 0;
        }

    } catch (error) {

        console.error("Dashboard error:", error);

        if (getElement("total-members")) getElement("total-members").textContent = "—";
        if (getElement("total-trails")) getElement("total-trails").textContent = "—";
        if (getElement("total-activities")) getElement("total-activities").textContent = "—";
        if (getElement("total-subscriptions")) getElement("total-subscriptions").textContent = "—";

    }
}


// ==========================================
// MEMBER MANAGEMENT
// ==========================================

async function loadMembers() {

    const tableBody = getElement("members-table-body");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="6">Loading members...</td>
        </tr>
    `;

    try {

        const data = await apiRequest("/profiles");
        allMembers = data.profiles || [];

        displayMembers(allMembers);

        const count = getElement("member-count");

        if (count) {
            count.textContent =
                `${allMembers.length} members registered`;
        }

        loadRecentMembers();

    } catch (error) {

        console.error("Member loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="6">
                    Unable to load members.
                    Please check the API.
                </td>
            </tr>
        `;
    }
}


function displayMembers(members) {

    const tableBody = getElement("members-table-body");

    if (!tableBody) return;

    if (!members.length) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6">No members found.</td>
            </tr>
        `;
        return;
    }

    tableBody.innerHTML = members.map(member => {

        const id = Number(member.ProfileID);

        return `
            <tr>

                <td class="member-name">
                    ${escapeHTML(member.DisplayName)}
                </td>

                <td>${escapeHTML(member.Username)}</td>

                <td>${escapeHTML(member.Email)}</td>

                <td>
                    ${escapeHTML(member.HomeRegion || "Not provided")}
                </td>

                <td>
                    <span class="role-badge">
                        ${escapeHTML(member.AccountRole || "Member")}
                    </span>
                </td>

                <td>
                    <button
                        class="action-button"
                        onclick="editMember(${id})">
                        Edit
                    </button>

                    <button
                        class="action-button delete-button"
                        onclick="deleteMember(${id})">
                        Delete
                    </button>
                </td>

            </tr>
        `;

    }).join("");
}


// ==========================================
// RECENT MEMBERS
// ==========================================

function loadRecentMembers() {

    const container = getElement("recent-members");

    if (!container) return;

    const recent = allMembers.slice(0, 5);

    if (!recent.length) {
        container.innerHTML = `
            <p class="loading-text">
                No registered members yet.
            </p>
        `;
        return;
    }

    container.innerHTML = recent.map(member => `

        <div class="recent-member-item">

            <div class="recent-member-info">

                <strong>
                    ${escapeHTML(member.DisplayName)}
                </strong>

                <small>
                    ${escapeHTML(member.HomeRegion || "Region unavailable")}
                </small>

            </div>

            <span class="role-badge">
                ${escapeHTML(member.AccountRole || "Member")}
            </span>

        </div>

    `).join("");
}


// ==========================================
// MEMBER SEARCH
// ==========================================

const memberSearch = getElement("member-search");

if (memberSearch) {

    memberSearch.addEventListener("input", event => {

        const term = event.target.value.toLowerCase().trim();

        const filtered = allMembers.filter(member => {

            return [
                member.DisplayName,
                member.Username,
                member.Email,
                member.HomeRegion
            ].some(value =>
                String(value ?? "").toLowerCase().includes(term)
            );

        });

        displayMembers(filtered);

        const count = getElement("member-count");

        if (count) {
            count.textContent = `${filtered.length} members found`;
        }

    });
}


// ==========================================
// MEMBER MODAL
// ==========================================

const modal = getElement("member-modal");
const memberForm = getElement("member-form");

function openModal() {

    if (!memberForm || !modal) return;

    memberForm.reset();

    getElement("edit-profile-id").value = "";
    getElement("username").disabled = false;
    getElement("modal-title").textContent = "Add New Member";

    modal.classList.remove("hidden");
}

function closeModal() {

    if (modal) {
        modal.classList.add("hidden");
    }
}

getElement("add-member-btn")?.addEventListener("click", openModal);
getElement("close-modal")?.addEventListener("click", closeModal);
getElement("cancel-modal")?.addEventListener("click", closeModal);


// ==========================================
// CREATE / UPDATE MEMBER
// ==========================================

if (memberForm) {

    memberForm.addEventListener("submit", async event => {

        event.preventDefault();

        const profileId = getElement("edit-profile-id").value;
        const username = getElement("username").value.trim();
        const displayName = getElement("display-name").value.trim();
        const email = getElement("email").value.trim();
        const homeRegion = getElement("home-region").value.trim();

        if (!profileId && username.length < 3) {
            alert("Username must contain at least 3 characters.");
            return;
        }

        const payload = profileId
            ? {
                display_name: displayName,
                email: email,
                home_region: homeRegion
            }
            : {
                username: username,
                display_name: displayName,
                email: email,
                home_region: homeRegion
            };

        try {

            const result = await apiRequest(
                profileId
                    ? `/profiles/${profileId}`
                    : "/profiles",
                {
                    method: profileId ? "PUT" : "POST",
                    body: JSON.stringify(payload)
                }
            );

            alert(result.message || "Member saved successfully!");

            closeModal();

            await loadMembers();
            await loadDashboard();

        } catch (error) {
            alert(error.message);
        }

    });
}


// ==========================================
// EDIT MEMBER
// ==========================================

function editMember(profileId) {

    const member = allMembers.find(
        item => Number(item.ProfileID) === Number(profileId)
    );

    if (!member) {
        alert("Member not found.");
        return;
    }

    getElement("edit-profile-id").value = member.ProfileID;
    getElement("username").value = member.Username;
    getElement("username").disabled = true;
    getElement("display-name").value = member.DisplayName;
    getElement("email").value = member.Email;
    getElement("home-region").value = member.HomeRegion || "";

    getElement("modal-title").textContent = "Edit Member Details";

    modal.classList.remove("hidden");
}


// ==========================================
// DELETE MEMBER
// ==========================================

async function deleteMember(profileId) {

    const confirmed = confirm(
        "Are you sure you want to delete this member?"
    );

    if (!confirmed) return;

    try {

        const result = await apiRequest(
            `/profiles/${profileId}`,
            { method: "DELETE" }
        );

        alert(result.message || "Member deleted successfully.");

        await loadMembers();
        await loadDashboard();

    } catch (error) {
        alert(error.message);
    }
}


// ==========================================
// TRAIL MANAGEMENT
// ==========================================

async function loadTrails() {

    const grid = getElement("trails-grid");

    if (!grid) return;

    grid.innerHTML = `
        <div class="trail-loading-card">
            <strong>Loading hiking trails...</strong>
            <p>Retrieving trail information.</p>
        </div>
    `;

    try {

        const data = await apiRequest("/trails");

        allTrails = data.trails || [];

        updateTrailStatistics(allTrails);
        filterAndDisplayTrails();

    } catch (error) {

        console.error("Trail loading error:", error);

        grid.innerHTML = `
            <div class="trail-loading-card">
                <strong>Unable to load trails</strong>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}

// ==========================================
// TRAIL STATISTICS
// ==========================================

function updateTrailStatistics(trails) {

    const easy = trails.filter(trail =>
        String(trail.DifficultyLevel).toLowerCase() === "easy"
    ).length;

    const moderate = trails.filter(trail =>
        String(trail.DifficultyLevel).toLowerCase() === "moderate"
    ).length;

    const hard = trails.filter(trail =>
        String(trail.DifficultyLevel).toLowerCase() === "hard"
    ).length;

    if (getElement("trail-total")) {
        getElement("trail-total").textContent = trails.length;
    }

    if (getElement("trail-easy")) {
        getElement("trail-easy").textContent = easy;
    }

    if (getElement("trail-moderate")) {
        getElement("trail-moderate").textContent = moderate;
    }

    if (getElement("trail-hard")) {
        getElement("trail-hard").textContent = hard;
    }
}


// ==========================================
// TRAIL SEARCH AND FILTER
// ==========================================

function filterAndDisplayTrails() {

    const searchTerm = String(
        getElement("trail-search")?.value || ""
    ).toLowerCase().trim();

    const selectedDifficulty = String(
        getElement("trail-difficulty-filter")?.value || "all"
    ).toLowerCase();

    const filtered = allTrails.filter(trail => {

        const matchesSearch = [
            trail.TrailName,
            trail.TrailLocation,
            trail.TrailDescription
        ].some(value =>
            String(value ?? "").toLowerCase().includes(searchTerm)
        );

        const matchesDifficulty =
            selectedDifficulty === "all" ||
            String(trail.DifficultyLevel || "").toLowerCase()
                === selectedDifficulty;

        return matchesSearch && matchesDifficulty;
    });

    displayTrails(filtered);
}


// ==========================================
// DISPLAY TRAIL CARDS
// ==========================================

function displayTrails(trails) {

    const grid = getElement("trails-grid");

    if (!grid) return;

    const count = getElement("trail-count");

    if (count) {
        count.textContent = `${trails.length} trails found`;
    }

    if (!trails.length) {

        grid.innerHTML = `
            <div class="trail-loading-card">
                <strong>No trails found</strong>
                <p>Try changing your search or difficulty filter.</p>
            </div>
        `;

        return;
    }

    grid.innerHTML = trails.map(trail => {

        const difficulty = String(
            trail.DifficultyLevel || "Unknown"
        ).toLowerCase();

        const badgeClass = ["easy", "moderate", "hard"]
            .includes(difficulty) ? difficulty : "";

        return `
            <article class="trail-card">

                <div class="trail-card-top">
                    <div class="trail-card-icon">⌁</div>

                    <span class="difficulty-badge ${badgeClass}">
                        ${escapeHTML(trail.DifficultyLevel || "Unknown")}
                    </span>
                </div>

                <div class="trail-card-content">
                    <span class="eyebrow">HIKING TRAIL</span>

                    <h3>${escapeHTML(trail.TrailName)}</h3>

                    <div class="trail-location">
                        <span>⌖</span>
                        ${escapeHTML(trail.TrailLocation || "Location unavailable")}
                    </div>

                    <p class="trail-description">
                        ${escapeHTML(trail.TrailDescription || "Explore this outdoor trail.")}
                    </p>

                    <div class="trail-information">
                        <div>
                            <span class="trail-info-icon">↔</span>
                            <div>
                                <strong>${Number(trail.TrailDistanceKM || 0).toFixed(1)} km</strong>
                                <small>Distance</small>
                            </div>
                        </div>

                        <div>
                            <span class="trail-info-icon">◷</span>
                            <div>
                                <strong>${escapeHTML(trail.EstimateDuration || "-")}</strong>
                                <small>Duration</small>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="trail-card-footer">
                    <span class="trail-available">
                        <span class="status-dot"></span>
                        Available
                    </span>

                    <span>Trail #${Number(trail.TrailID)}</span>
                </div>

            </article>
        `;

    }).join("");
}


// ==========================================
// TRAIL EVENT LISTENERS
// ==========================================

getElement("trail-search")?.addEventListener(
    "input",
    filterAndDisplayTrails
);

getElement("trail-difficulty-filter")?.addEventListener(
    "change",
    filterAndDisplayTrails
);

getElement("refresh-trails-btn")?.addEventListener(
    "click",
    loadTrails
);


// ==========================================
// ACTIVITY MANAGEMENT STYLING
// ==========================================

function addActivityStyles() {

    if (getElement("activity-module-styles")) return;

    const style = document.createElement("style");

    style.id = "activity-module-styles";

    style.textContent = `
        .activity-module {
            display: grid;
            gap: 24px;
        }

        .activity-stat-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 18px;
        }

        .activity-stat-card {
            background: #fff;
            border: 1px solid #e8e8df;
            border-radius: 18px;
            padding: 24px;
            box-shadow: 0 8px 24px rgba(25,55,43,.045);
        }

        .activity-stat-card span {
            display: block;
            color: #858b82;
            font-size: 13px;
            margin-bottom: 16px;
        }

        .activity-stat-card strong {
            display: block;
            color: #173f32;
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 32px;
        }

        .activity-stat-card small {
            display: block;
            color: #92978e;
            margin-top: 8px;
        }

        .activity-panel {
            background: #fff;
            border: 1px solid #e8e8df;
            border-radius: 18px;
            padding: 26px;
            box-shadow: 0 8px 24px rgba(25,55,43,.045);
        }

        .activity-panel-heading {
            margin-bottom: 22px;
        }

        .activity-panel-heading h3 {
            color: #173f32;
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 25px;
            margin-top: 6px;
        }

        .activity-toolbar {
            display: flex;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 20px;
        }

        .activity-toolbar input,
        .activity-toolbar select {
            min-height: 46px;
            border: 1px solid #e3e5dc;
            border-radius: 10px;
            padding: 0 14px;
            background: #fff;
            color: #34443b;
            font: inherit;
        }

        .activity-toolbar input {
            flex: 1;
            min-width: 220px;
        }

        .activity-toolbar button {
            min-height: 46px;
            padding: 0 18px;
            border: 0;
            border-radius: 10px;
            background: #173f32;
            color: #fff;
            font-weight: 600;
            cursor: pointer;
        }

        .activity-table-wrapper {
            width: 100%;
            overflow-x: auto;
        }

        .activity-table {
            width: 100%;
            border-collapse: collapse;
            min-width: 750px;
        }

        .activity-table th {
            padding: 15px;
            background: #f5f6f1;
            color: #858b82;
            text-align: left;
            font-size: 11px;
            letter-spacing: 1px;
        }

        .activity-table td {
            padding: 17px 15px;
            border-bottom: 1px solid #eceee8;
            color: #526057;
            font-size: 13px;
        }

        .activity-type-badge {
            display: inline-block;
            padding: 6px 11px;
            border-radius: 20px;
            background: #eaf2eb;
            color: #285b43;
            font-size: 11px;
            font-weight: 700;
        }

        .activity-empty {
            padding: 30px;
            color: #899188;
            text-align: center;
        }

        @media (max-width: 900px) {
            .activity-stat-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
        }

        @media (max-width: 520px) {
            .activity-stat-grid {
                grid-template-columns: 1fr;
            }

            .activity-panel {
                padding: 17px;
            }

            .activity-toolbar {
                align-items: stretch;
                flex-direction: column;
            }

            .activity-toolbar input,
            .activity-toolbar select,
            .activity-toolbar button {
                width: 100%;
            }
        }
    `;

    document.head.appendChild(style);
}


// ==========================================
// ACTIVITY MANAGEMENT PAGE
// ==========================================

function prepareActivitiesPage() {

    const page = getElement("activities-page");

    if (!page) return;

    addActivityStyles();

    if (getElement("activity-records-table")) return;

    page.innerHTML = `
        <div class="activity-module">

            <div class="section-heading">
                <span class="eyebrow">COMMUNITY MOVEMENT</span>
                <h2>Activity Records</h2>
                <p>Review hiking and outdoor activities recorded by members.</p>
            </div>

            <div class="activity-stat-grid">

                <div class="activity-stat-card">
                    <span>Total Activities</span>
                    <strong id="activity-total">0</strong>
                    <small>Recorded outdoor sessions</small>
                </div>

                <div class="activity-stat-card">
                    <span>Active Members</span>
                    <strong id="activity-members">0</strong>
                    <small>Members with recorded activities</small>
                </div>

                <div class="activity-stat-card">
                    <span>Total Distance</span>
                    <strong id="activity-distance">0 km</strong>
                    <small>Kilometres recorded</small>
                </div>

                <div class="activity-stat-card">
                    <span>Total Duration</span>
                    <strong id="activity-duration">0h 0m</strong>
                    <small>Total outdoor activity time</small>
                </div>

            </div>

            <section class="activity-panel">

                <div class="activity-panel-heading">
                    <span class="eyebrow">ACTIVITY DIRECTORY</span>
                    <h3>Recent Activities</h3>
                </div>

                <div class="activity-toolbar">

                    <input
                        type="search"
                        id="activity-search"
                        placeholder="Search member, trail or activity type..."
                    >

                    <select id="activity-type-filter">
                        <option value="all">All activity types</option>
                        <option value="hiking">Hiking</option>
                        <option value="walking">Walking</option>
                        <option value="cycling">Cycling</option>
                    </select>

                    <button type="button" id="refresh-activities-btn">
                        ↻ Refresh
                    </button>

                    <span id="activity-count">Loading...</span>

                </div>

                <div class="activity-table-wrapper">
                    <table class="activity-table" id="activity-records-table">
                        <thead>
                            <tr>
                                <th>ACTIVITY ID</th>
                                <th>MEMBER</th>
                                <th>TRAIL</th>
                                <th>ACTIVITY TYPE</th>
                                <th>DATE</th>
                                <th>DURATION</th>
                                <th>DISTANCE</th>
                            </tr>
                        </thead>

                        <tbody id="activity-table-body">
                            <tr>
                                <td colspan="7">Loading activities...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

            </section>

        </div>
    `;

    getElement("activity-search")?.addEventListener(
        "input",
        filterAndDisplayActivities
    );

    getElement("activity-type-filter")?.addEventListener(
        "change",
        filterAndDisplayActivities
    );

    getElement("refresh-activities-btn")?.addEventListener(
        "click",
        loadActivities
    );
}

// ==========================================
// LOAD ACTIVITIES
// ==========================================

async function loadActivities() {

    let tableBody = getElement("activity-table-body");

    if (!tableBody) {
        prepareActivitiesPage();
        tableBody = getElement("activity-table-body");
    }

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="7" class="activity-empty">
                Loading activity records...
            </td>
        </tr>
    `;

    try {

        const data = await apiRequest("/activities");

        allActivities = data.activities || [];

        updateActivityStatistics(allActivities);

        populateActivityTypeFilter(allActivities);

        filterAndDisplayActivities();

    } catch (error) {

        console.error("Activity loading error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="activity-empty">
                    Unable to load activities:
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;

    }
}


// ==========================================
// ACTIVITY STATISTICS
// ==========================================

function updateActivityStatistics(activities) {

    const totalMembers = new Set(
        activities
            .map(activity => activity.ProfileID)
            .filter(value => value !== null && value !== undefined)
    ).size;

    const totalDistance = activities.reduce(
        (sum, activity) =>
            sum + Number(activity.DistanceKM || 0),
        0
    );

    const totalMinutes = activities.reduce(
        (sum, activity) =>
            sum + Number(activity.DurationMinutes || 0),
        0
    );

    if (getElement("activity-total")) {
        getElement("activity-total").textContent =
            activities.length;
    }

    if (getElement("activity-members")) {
        getElement("activity-members").textContent =
            totalMembers;
    }

    if (getElement("activity-distance")) {
        getElement("activity-distance").textContent =
            `${totalDistance.toFixed(1)} km`;
    }

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (getElement("activity-duration")) {
        getElement("activity-duration").textContent =
            `${hours}h ${minutes}m`;
    }
}


// ==========================================
// ACTIVITY TYPE FILTER
// ==========================================

function populateActivityTypeFilter(activities) {

    const select = getElement("activity-type-filter");

    if (!select) return;

    const previousValue = select.value;

    const types = [...new Set(
        activities
            .map(activity =>
                String(activity.ActivityType || "").trim()
            )
            .filter(Boolean)
    )].sort();

    select.innerHTML = `
        <option value="all">All activity types</option>

        ${types.map(type => `
            <option value="${escapeHTML(type.toLowerCase())}">
                ${escapeHTML(type)}
            </option>
        `).join("")}
    `;

    if ([...select.options].some(
        option => option.value === previousValue
    )) {
        select.value = previousValue;
    }
}


// ==========================================
// ACTIVITY SEARCH AND FILTER
// ==========================================

function filterAndDisplayActivities() {

    const searchTerm = String(
        getElement("activity-search")?.value || ""
    ).toLowerCase().trim();

    const selectedType = String(
        getElement("activity-type-filter")?.value || "all"
    ).toLowerCase();

    const filtered = allActivities.filter(activity => {

        const values = [
            activity.ActivityID,
            activity.DisplayName,
            activity.TrailName,
            activity.ActivityType,
            activity.ActivityDate
        ];

        const matchesSearch = values.some(value =>
            String(value ?? "").toLowerCase().includes(searchTerm)
        );

        const matchesType =
            selectedType === "all" ||
            String(activity.ActivityType || "").toLowerCase() === selectedType;

        return matchesSearch && matchesType;

    });

    displayActivities(filtered);
}


// ==========================================
// DISPLAY ACTIVITY RECORDS
// ==========================================

function displayActivities(activities) {

    const tableBody = getElement("activity-table-body");
    const count = getElement("activity-count");

    if (!tableBody) return;

    if (count) {
        count.textContent =
            `${activities.length} of ${allActivities.length} activities`;
    }

    if (!activities.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="activity-empty">
                    No activity records found.
                </td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = activities.map(activity => `

        <tr>

            <td>
                <strong>#${Number(activity.ActivityID)}</strong>
            </td>

            <td>
                <strong>
                    ${escapeHTML(activity.DisplayName || "Unknown member")}
                </strong>
            </td>

            <td>
                ${escapeHTML(activity.TrailName || "Trail not specified")}
            </td>

            <td>
                <span class="activity-type-badge">
                    ${escapeHTML(activity.ActivityType || "Other")}
                </span>
            </td>

            <td>
                ${formatDate(activity.ActivityDate)}
            </td>

            <td>
                ${Number(activity.DurationMinutes || 0)} min
            </td>

            <td>
                <strong>
                    ${Number(activity.DistanceKM || 0).toFixed(1)} km
                </strong>
            </td>

        </tr>

    `).join("");
}

// ==========================================
// SUBSCRIPTION PLANS
// ==========================================

async function loadSubscriptionPlans() {

    const container = getElement("subscription-plans");

    if (!container) return;

    container.innerHTML = `
        <p class="loading-text">Loading subscription plans...</p>
    `;

    try {

        const data = await apiRequest("/subscription-plans");

        allSubscriptionPlans = data.plans || [];

        displaySubscriptionPlans(allSubscriptionPlans);

    } catch (error) {

        console.error("Subscription error:", error);

        container.innerHTML = `
            <p class="loading-text">
                Unable to load subscription plans:
                ${escapeHTML(error.message)}
            </p>
        `;
    }
}


// ==========================================
// DISPLAY SUBSCRIPTION PLANS
// ==========================================

function displaySubscriptionPlans(plans) {

    const container = getElement("subscription-plans");

    if (!container) return;

    if (!plans.length) {
        container.innerHTML = `
            <p class="loading-text">No subscription plans available.</p>
        `;
        return;
    }

    const descriptions = {
        Basic: "A simple starting point for outdoor enthusiasts.",
        Premium: "More flexibility for regular outdoor explorers.",
        Gold: "An enhanced experience for dedicated adventurers."
    };

    const icons = {
        Basic: "🌿",
        Premium: "◇",
        Gold: "✦"
    };

    container.innerHTML = plans.map(plan => {

        const name = String(plan.PlanName || "Plan");
        const popular = name.toLowerCase() === "premium";

        return `
            <article class="plan-card ${popular ? "popular-plan" : ""}">

                ${popular ? `
                    <span class="plan-tag">POPULAR CHOICE</span>
                ` : ""}

                <div class="plan-icon">
                    ${icons[name] || "✦"}
                </div>

                <div class="plan-card-content">

                    <span class="eyebrow">MEMBERSHIP PLAN</span>

                    <h3>${escapeHTML(name)}</h3>

                    <p class="plan-description">
                        ${escapeHTML(
                            descriptions[name] ||
                            "Explore more with Country Trust Trail."
                        )}
                    </p>

                    <div class="plan-price">
                        <strong>RM ${formatCurrency(plan.PlanPrice)}</strong>
                        <span>/ month</span>
                    </div>

                    <div class="plan-divider"></div>

                    <h4>PLAN DETAILS</h4>

                    <ul class="plan-features">
                        <li>✓ Access to outdoor community</li>
                        <li>✓ Explore hiking trails</li>
                        <li>✓ Track outdoor activities</li>
                    </ul>

                </div>

                <div class="plan-footer">
                    <span class="plan-status">
                        <span class="status-dot"></span>
                        Available
                    </span>
                </div>

            </article>
        `;

    }).join("");
}


// ==========================================
// PAYMENT MANAGEMENT
// ==========================================

async function loadPayments() {

    const tableBody = getElement("payments-table-body");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading payment records...</td>
        </tr>
    `;

    try {

        const data = await apiRequest("/payments");

        allPayments = data.payments || [];

        updatePaymentStatistics(allPayments);

        displayPayments(allPayments);

    } catch (error) {

        console.error("Payment error:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">
                    Unable to load payment records:
                    ${escapeHTML(error.message)}
                </td>
            </tr>
        `;
    }
}


// ==========================================
// PAYMENT STATISTICS
// ==========================================

function updatePaymentStatistics(payments) {

    const completed = payments.filter(
        payment =>
            String(payment.PaymentStatus).toLowerCase() === "completed"
    );

    const pending = payments.filter(
        payment =>
            String(payment.PaymentStatus).toLowerCase() === "pending"
    );

    const failed = payments.filter(
        payment =>
            String(payment.PaymentStatus).toLowerCase() === "failed"
    );

    const totalAmount = completed.reduce(
        (sum, payment) =>
            sum + Number(payment.PaymentAmount || 0),
        0
    );

    if (getElement("payment-total")) {
        getElement("payment-total").textContent = payments.length;
    }

    if (getElement("payment-completed")) {
        getElement("payment-completed").textContent = completed.length;
    }

    if (getElement("payment-pending")) {
        getElement("payment-pending").textContent = pending.length;
    }

    if (getElement("payment-failed")) {
        getElement("payment-failed").textContent = failed.length;
    }

    if (getElement("payment-revenue")) {
        getElement("payment-revenue").textContent =
            `RM ${formatCurrency(totalAmount)}`;
    }
}


// ==========================================
// DISPLAY PAYMENT RECORDS
// ==========================================

function displayPayments(payments) {

    const tableBody = getElement("payments-table-body");

    if (!tableBody) return;

    if (!payments.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">No payment records found.</td>
            </tr>
        `;

        return;
    }

    tableBody.innerHTML = payments.map(payment => {

        const status = String(
            payment.PaymentStatus || "unknown"
        ).toLowerCase();

        const safeStatus = [
            "completed",
            "pending",
            "failed"
        ].includes(status) ? status : "unknown";

        return `
            <tr>

                <td>
                    <strong>#${Number(payment.PaymentID)}</strong>
                </td>

                <td>
                    ${escapeHTML(payment.DisplayName || "Unknown member")}
                </td>

                <td>
                    ${escapeHTML(payment.PlanName || "Unknown plan")}
                </td>

                <td>
                    RM ${formatCurrency(payment.PaymentAmount)}
                </td>

                <td>
                    ${formatDate(payment.PaymentDate)}
                </td>

                <td>
                    <span class="payment-status ${safeStatus}">
                        ${escapeHTML(payment.PaymentStatus || "Unknown")}
                    </span>
                </td>

                <td>
                    ${formatDate(payment.RenewalDate)}
                </td>

            </tr>
        `;

    }).join("");
}


// ==========================================
// PAYMENT SEARCH
// ==========================================

getElement("payment-search")?.addEventListener(
    "input",
    event => {

        const term = event.target.value.toLowerCase().trim();

        const filtered = allPayments.filter(payment => {

            return [
                payment.DisplayName,
                payment.PlanName,
                payment.PaymentStatus,
                payment.PaymentID
            ].some(value =>
                String(value ?? "").toLowerCase().includes(term)
            );

        });

        displayPayments(filtered);

    }
);

// ==========================================
// RECOMMENDATIONS & REVIEWS
// ==========================================

function addRecommendationStyles() {

    if (getElement("recommendation-module-styles")) return;

    const style = document.createElement("style");

    style.id = "recommendation-module-styles";

    style.textContent = `
        .recommendation-module {
            display: grid;
            gap: 24px;
        }

        .recommendation-hero {
            padding: 40px;
            border-radius: 20px;
            color: white;
            background: linear-gradient(
                110deg,
                #103d2e,
                #245744
            );
        }

        .recommendation-hero .eyebrow {
            color: #d7c18d;
            letter-spacing: 2px;
        }

        .recommendation-hero h2 {
            margin: 15px 0;
            color: white;
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 38px;
            line-height: 1.2;
        }

        .recommendation-hero p {
            max-width: 570px;
            color: #e2eae3;
            line-height: 1.8;
        }

        .recommendation-stat-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 18px;
        }

        .recommendation-stat-card {
            padding: 23px;
            border: 1px solid #e8e8df;
            border-radius: 16px;
            background: white;
        }

        .recommendation-stat-card span {
            color: #858b82;
            font-size: 12px;
        }

        .recommendation-stat-card strong {
            display: block;
            margin-top: 18px;
            color: #173f32;
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 32px;
        }

        .recommendation-panel {
            padding: 27px;
            border: 1px solid #e8e8df;
            border-radius: 18px;
            background: white;
        }

        .recommendation-panel h3 {
            color: #173f32;
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 25px;
        }

        .recommendation-panel-heading {
            margin-bottom: 20px;
        }

        .recommendation-panel-heading p {
            color: #858b82;
            font-size: 13px;
        }

        .recommendation-toolbar {
            display: flex;
            flex-wrap: wrap;
            gap: 12px;
            margin-bottom: 20px;
        }

        .recommendation-toolbar input,
        .recommendation-toolbar select {
            min-height: 45px;
            padding: 0 13px;
            border: 1px solid #e3e5dc;
            border-radius: 9px;
            background: white;
            color: #34443b;
            font: inherit;
        }

        .recommendation-toolbar input {
            flex: 1;
            min-width: 200px;
        }

        .recommendation-toolbar button {
            min-height: 45px;
            padding: 0 17px;
            border: 0;
            border-radius: 9px;
            background: #173f32;
            color: white;
            cursor: pointer;
        }

        .recommendation-result-count {
            align-self: center;
            color: #899188;
            font-size: 12px;
        }

        .recommendation-card-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 17px;
        }

        .recommendation-card {
            padding: 22px;
            border: 1px solid #e8ebe3;
            border-radius: 15px;
            background: #fcfcf9;
            transition: .2s;
        }

        .recommendation-card:hover {
            transform: translateY(-3px);
            box-shadow: 0 10px 25px rgba(25,55,43,.07);
        }

        .recommendation-card-top {
            display: flex;
            justify-content: space-between;
            gap: 10px;
            margin-bottom: 15px;
        }

        .recommendation-member {
            color: #858b82;
            font-size: 11px;
            font-weight: 700;
        }

        .match-score {
            padding: 7px 11px;
            border-radius: 20px;
            background: #eaf2eb;
            color: #285b43;
            font-size: 12px;
            font-weight: 700;
            white-space: nowrap;
        }

        .recommendation-card h4 {
            margin: 0 0 8px;
            color: #173f32;
            font-family: 'Playfair Display', Georgia, serif;
            font-size: 22px;
        }

        .recommendation-location {
            color: #899188;
            font-size: 12px;
        }

        .recommendation-details {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin: 15px 0;
        }

        .recommendation-details span {
            padding: 7px 10px;
            border-radius: 8px;
            background: #f0f3ed;
            color: #657168;
            font-size: 11px;
        }

        .match-progress {
            height: 7px;
            margin: 15px 0;
            overflow: hidden;
            border-radius: 20px;
            background: #edf0e9;
        }

        .match-progress span {
            display: block;
            height: 100%;
            border-radius: 20px;
            background: linear-gradient(90deg, #245744, #c3a66b);
        }

        .recommendation-reason {
            color: #707a70;
            font-size: 12px;
            line-height: 1.8;
        }

        .recommendation-date {
            display: block;
            margin-top: 13px;
            color: #a0a59d;
            font-size: 11px;
        }

        .review-list {
            display: grid;
            gap: 14px;
        }

        .review-card {
            padding: 21px;
            border: 1px solid #e8ebe3;
            border-radius: 15px;
            background: white;
        }

        .review-card-header {
            display: flex;
            justify-content: space-between;
            gap: 15px;
        }

        .review-author {
            color: #173f32;
            font-weight: 700;
            font-size: 14px;
        }

        .review-trail {
            margin-top: 5px;
            color: #899188;
            font-size: 12px;
        }

        .review-stars {
            color: #b59650;
            letter-spacing: 2px;
            white-space: nowrap;
        }

        .review-comment {
            margin: 15px 0;
            color: #58645c;
            font-size: 13px;
            line-height: 1.8;
        }

        .review-date {
            color: #a0a59d;
            font-size: 11px;
        }

        .recommendation-empty {
            grid-column: 1 / -1;
            padding: 30px;
            border: 1px dashed #dfe5da;
            border-radius: 13px;
            color: #899188;
            text-align: center;
        }

        @media (max-width: 900px) {
            .recommendation-stat-grid {
                grid-template-columns: repeat(2, 1fr);
            }
        }

        @media (max-width: 650px) {
            .recommendation-card-grid {
                grid-template-columns: 1fr;
            }

            .recommendation-hero {
                padding: 25px;
            }

            .recommendation-hero h2 {
                font-size: 29px;
            }

            .recommendation-panel {
                padding: 18px;
            }

            .recommendation-toolbar {
                flex-direction: column;
            }

            .recommendation-toolbar input,
            .recommendation-toolbar select,
            .recommendation-toolbar button {
                width: 100%;
            }
        }

        @media (max-width: 450px) {
            .recommendation-stat-grid {
                grid-template-columns: 1fr;
            }

            .review-card-header {
                flex-direction: column;
            }
        }
    `;

    document.head.appendChild(style);
}


// ==========================================
// PREPARE RECOMMENDATIONS PAGE
// ==========================================

function prepareRecommendationsPage() {

    const page = getElement("recommendations-page");

    if (!page) return;

    addRecommendationStyles();

    if (getElement("recommendation-cards")) return;

    page.innerHTML = `

        <div class="section-heading">
            <span class="eyebrow">PERSONALISED DISCOVERY</span>
            <h2>Recommendations & Reviews</h2>
            <p>Discover personalised hiking suggestions and community experiences.</p>
        </div>

        <div class="recommendation-module">

            <section class="recommendation-hero">

                <span class="eyebrow">DISCOVER · EXPLORE · SHARE</span>

                <h2>
                    Find your next trail.<br>
                    Hear every story.
                </h2>

                <p>
                    Explore personalised hiking suggestions
                    and discover experiences shared by
                    Country Trust Trail members.
                </p>

            </section>

            <section class="recommendation-stat-grid">

                <article class="recommendation-stat-card">
                    <span>Total Recommendations</span>
                    <strong id="recommendation-stat-total">—</strong>
                </article>

                <article class="recommendation-stat-card">
                    <span>Average Match Score</span>
                    <strong id="recommendation-stat-match">—</strong>
                </article>

                <article class="recommendation-stat-card">
                    <span>Total Reviews</span>
                    <strong id="recommendation-stat-reviews">—</strong>
                </article>

                <article class="recommendation-stat-card">
                    <span>Average Rating</span>
                    <strong id="recommendation-stat-rating">—</strong>
                </article>

            </section>

            <section class="recommendation-panel">

                <div class="recommendation-panel-heading">
                    <span class="eyebrow">PERSONALISED TRAIL MATCHES</span>
                    <h3>Recommended For Members</h3>
                    <p>Explore suggested trails and match scores.</p>
                </div>

                <div class="recommendation-toolbar">

                    <input
                        type="search"
                        id="recommendation-search"
                        placeholder="Search member, trail or location..."
                    >

                    <select id="recommendation-difficulty-filter">
                        <option value="all">All difficulties</option>
                        <option value="easy">Easy</option>
                        <option value="moderate">Moderate</option>
                        <option value="hard">Hard</option>
                    </select>

                    <button
                        type="button"
                        id="refresh-recommendations-btn">
                        ↻ Refresh
                    </button>

                    <span
                        class="recommendation-result-count"
                        id="recommendation-count">
                        Loading...
                    </span>

                </div>

                <div
                    class="recommendation-card-grid"
                    id="recommendation-cards">

                    <div class="recommendation-empty">
                        Loading recommendations...
                    </div>

                </div>

            </section>

            <section class="recommendation-panel">

                <div class="recommendation-panel-heading">
                    <span class="eyebrow">COMMUNITY EXPERIENCES</span>
                    <h3>Member Reviews</h3>
                    <p>Read feedback and ratings from members.</p>
                </div>

                <div class="recommendation-toolbar">

                    <input
                        type="search"
                        id="review-search"
                        placeholder="Search member, trail or review..."
                    >

                    <select id="review-rating-filter">
                        <option value="all">All ratings</option>
                        <option value="5">5 stars</option>
                        <option value="4">4 stars</option>
                        <option value="3">3 stars</option>
                        <option value="2">2 stars</option>
                        <option value="1">1 star</option>
                    </select>

                    <span
                        class="recommendation-result-count"
                        id="review-count">
                        Loading...
                    </span>

                </div>

                <div
                    class="review-list"
                    id="review-cards">

                    <div class="recommendation-empty">
                        Loading member reviews...
                    </div>

                </div>

            </section>

        </div>
    `;

    getElement("recommendation-search")?.addEventListener(
        "input",
        filterAndDisplayRecommendations
    );

    getElement("recommendation-difficulty-filter")?.addEventListener(
        "change",
        filterAndDisplayRecommendations
    );

    getElement("review-search")?.addEventListener(
        "input",
        filterAndDisplayReviews
    );

    getElement("review-rating-filter")?.addEventListener(
        "change",
        filterAndDisplayReviews
    );

    getElement("refresh-recommendations-btn")?.addEventListener(
        "click",
        loadRecommendationsAndReviews
    );
}


// ==========================================
// LOAD RECOMMENDATIONS AND REVIEWS
// ==========================================

async function loadRecommendationsAndReviews() {

    const recommendationContainer = getElement("recommendation-cards");
    const reviewContainer = getElement("review-cards");

    if (!recommendationContainer || !reviewContainer) return;

    recommendationContainer.innerHTML = `
        <div class="recommendation-empty">
            Loading recommendations...
        </div>
    `;

    reviewContainer.innerHTML = `
        <div class="recommendation-empty">
            Loading reviews...
        </div>
    `;

    const results = await Promise.allSettled([
        apiRequest("/recommendations"),
        apiRequest("/reviews")
    ]);

    if (results[0].status === "fulfilled") {

        allRecommendations =
            results[0].value.recommendations || [];

    } else {

        allRecommendations = [];

        console.error(
            "Recommendation error:",
            results[0].reason
        );
    }

    if (results[1].status === "fulfilled") {

        allReviews = results[1].value.reviews || [];

    } else {

        allReviews = [];

        console.error(
            "Review error:",
            results[1].reason
        );
    }

    updateRecommendationStatistics();

    filterAndDisplayRecommendations();

    filterAndDisplayReviews();

    if (results[0].status === "rejected") {
        recommendationContainer.innerHTML = `
            <div class="recommendation-empty">
                Unable to load recommendations.
                ${escapeHTML(results[0].reason.message)}
            </div>
        `;
    }

    if (results[1].status === "rejected") {
        reviewContainer.innerHTML = `
            <div class="recommendation-empty">
                Unable to load reviews.
                ${escapeHTML(results[1].reason.message)}
            </div>
        `;
    }
}


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateRecommendationStatistics() {

    const total = allRecommendations.length;
    const reviewTotal = allReviews.length;

    const averageMatch = total
        ? allRecommendations.reduce(
            (sum, item) =>
                sum + Number(item.MatchScore || 0),
            0
        ) / total
        : 0;

    const averageRating = reviewTotal
        ? allReviews.reduce(
            (sum, item) =>
                sum + Number(item.StarRating || 0),
            0
        ) / reviewTotal
        : 0;

    if (getElement("recommendation-stat-total")) {
        getElement("recommendation-stat-total").textContent = total;
    }

    if (getElement("recommendation-stat-match")) {
        getElement("recommendation-stat-match").textContent =
            `${averageMatch.toFixed(1)}%`;
    }

    if (getElement("recommendation-stat-reviews")) {
        getElement("recommendation-stat-reviews").textContent = reviewTotal;
    }

    if (getElement("recommendation-stat-rating")) {
        getElement("recommendation-stat-rating").textContent =
            `${averageRating.toFixed(1)}/5`;
    }
}


// ==========================================
// FILTER RECOMMENDATIONS
// ==========================================

function filterAndDisplayRecommendations() {

    const search = String(
        getElement("recommendation-search")?.value || ""
    ).toLowerCase().trim();

    const difficulty = String(
        getElement("recommendation-difficulty-filter")?.value || "all"
    ).toLowerCase();

    const filtered = allRecommendations.filter(item => {

        const matchesSearch = [
            item.DisplayName,
            item.TrailName,
            item.TrailLocation,
            item.RecommendationReason
        ].some(value =>
            String(value ?? "").toLowerCase().includes(search)
        );

        const matchesDifficulty =
            difficulty === "all" ||
            String(item.DifficultyLevel || "").toLowerCase() === difficulty;

        return matchesSearch && matchesDifficulty;

    });

    displayRecommendations(filtered);
}


// ==========================================
// DISPLAY RECOMMENDATIONS
// ==========================================

function displayRecommendations(recommendations) {

    const container = getElement("recommendation-cards");
    const count = getElement("recommendation-count");

    if (!container) return;

    if (count) {
        count.textContent =
            `${recommendations.length} of ${allRecommendations.length} recommendations`;
    }

    if (!recommendations.length) {

        container.innerHTML = `
            <div class="recommendation-empty">
                No recommendations found.
            </div>
        `;

        return;
    }

    container.innerHTML = recommendations.map(item => {

        const score = Math.max(
            0,
            Math.min(100, Number(item.MatchScore || 0))
        );

        return `

            <article class="recommendation-card">

                <div class="recommendation-card-top">

                    <span class="recommendation-member">
                        FOR ${escapeHTML(item.DisplayName || "MEMBER")}
                    </span>

                    <span class="match-score">
                        ${score.toFixed(1)}% MATCH
                    </span>

                </div>

                <h4>
                    ${escapeHTML(item.TrailName || "Trail recommendation")}
                </h4>

                <div class="recommendation-location">
                    ⌖ ${escapeHTML(item.TrailLocation || "Location unavailable")}
                </div>

                <div class="recommendation-details">

                    <span>
                        ${escapeHTML(item.DifficultyLevel || "Not specified")}
                    </span>

                    <span>
                        ${Number(item.TrailDistanceKM || 0).toFixed(1)} km
                    </span>

                </div>

                <div class="match-progress">
                    <span style="width: ${score}%"></span>
                </div>

                <p class="recommendation-reason">
                    ${escapeHTML(
                        item.RecommendationReason ||
                        "Recommended based on member preferences."
                    )}
                </p>

                <small class="recommendation-date">
                    Recommended ${formatDate(item.RecommendationDate)}
                </small>

            </article>

        `;

    }).join("");
}


// ==========================================
// FILTER MEMBER REVIEWS
// ==========================================

function filterAndDisplayReviews() {

    const search = String(
        getElement("review-search")?.value || ""
    ).toLowerCase().trim();

    const rating = String(
        getElement("review-rating-filter")?.value || "all"
    );

    const filtered = allReviews.filter(item => {

        const matchesSearch = [
            item.DisplayName,
            item.TrailName,
            item.TrailLocation,
            item.ReviewComment
        ].some(value =>
            String(value ?? "").toLowerCase().includes(search)
        );

        const matchesRating =
            rating === "all" ||
            Number(item.StarRating) === Number(rating);

        return matchesSearch && matchesRating;

    });

    displayReviews(filtered);
}


// ==========================================
// DISPLAY MEMBER REVIEWS
// ==========================================

function displayReviews(reviews) {

    const container = getElement("review-cards");
    const count = getElement("review-count");

    if (!container) return;

    if (count) {
        count.textContent =
            `${reviews.length} of ${allReviews.length} reviews`;
    }

    if (!reviews.length) {

        container.innerHTML = `
            <div class="recommendation-empty">
                No member reviews found.
            </div>
        `;

        return;
    }

    container.innerHTML = reviews.map(item => {

        const rating = Math.max(
            0,
            Math.min(5, Number(item.StarRating || 0))
        );

        const stars =
            "★".repeat(Math.floor(rating)) +
            "☆".repeat(5 - Math.floor(rating));

        return `

            <article class="review-card">

                <div class="review-card-header">

                    <div>

                        <div class="review-author">
                            ${escapeHTML(
                                item.DisplayName || "Country Trust member"
                            )}
                        </div>

                        <div class="review-trail">
                            ${escapeHTML(
                                item.TrailName || "Trail not specified"
                            )}
                            ${item.TrailLocation
                                ? ` · ${escapeHTML(item.TrailLocation)}`
                                : ""}
                        </div>

                    </div>

                    <div class="review-stars">
                        ${stars}
                    </div>

                </div>

                <p class="review-comment">
                    “${escapeHTML(
                        item.ReviewComment ||
                        "No written comment provided."
                    )}”
                </p>

                <small class="review-date">
                    Reviewed ${formatDate(item.ReviewDate)}
                </small>

            </article>

        `;

    }).join("");
}


// ==========================================
// FINAL INITIALIZATION
// ==========================================

document.addEventListener("DOMContentLoaded", () => {

    console.log(
        "Country Trust Trail Admin Dashboard Started"
    );

    loadDashboard();

    loadMembers();

    loadRecentMembers();

});


// ==========================================
// REFRESH DASHBOARD
// ==========================================

async function refreshDashboard() {

    await loadDashboard();

    await loadMembers();

    await loadRecentMembers();

    console.log("Dashboard refreshed.");
}


// ==========================================
// GLOBAL ERROR HANDLING
// ==========================================

window.addEventListener("error", event => {

    console.error(
        "JavaScript error:",
        event.message
    );

});

window.addEventListener("unhandledrejection", event => {

    console.error(
        "Unexpected application error:",
        event.reason
    );

});


// ==========================================
// COUNTRY TRUST TRAIL READY
// ==========================================

console.log(
    "Country Trust Trail application is ready."
);
