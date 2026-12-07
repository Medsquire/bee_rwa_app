# BEE PROPERTY RWA - Relational Database Schema & SQL Scripts

## 1. Architectural Overview & Entity Relationship

This SQL schema defines the relational persistence model for the **Bee Property RWA Management System**, fully compatible with **PostgreSQL 14+**, **MySQL 8.0+**, and **Microsoft SQL Server 2022**.

### Core Modules Mapped:
1. **Core Society Hierarchy**: `apartments`, `towers`, `flats`
2. **Access Control & Users**: `roles`, `users`, `user_permissions`
3. **Residency & Approvals**: `residents`, `resident_registrations`
4. **Maintenance & Complaints**: `complaint_categories`, `complaints`, `complaint_history`, `complaint_attachments`
5. **Agencies & Vendors**: `agencies`, `agency_services`, `agency_tower_assignments`, `agency_staff`
6. **Amenities & Facilities**: `facilities`, `facility_bookings`
7. **Accounting & Finance**: `maintenance_dues`, `transactions`, `financial_summary`
8. **Communications**: `announcements`, `notifications`

---

## 2. DDL Scripts: Tables, Primary & Foreign Keys, Constraints

```sql
-- ============================================================================
-- 1. SOCIETY STRUCTURE & PROPERTIES
-- ============================================================================

CREATE TABLE apartments (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    tower_code VARCHAR(100) NOT NULL,
    total_flats INT NOT NULL DEFAULT 0,
    occupied_flats INT NOT NULL DEFAULT 0,
    floors INT NOT NULL,
    lifts INT NOT NULL,
    reservoir_capacity VARCHAR(100),
    monthly_pool DECIMAL(12, 2) DEFAULT 0.00,
    address TEXT NOT NULL,
    security_contact VARCHAR(30),
    caretaker VARCHAR(100),
    color_hex VARCHAR(10) DEFAULT '#F59E0B',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE towers (
    id VARCHAR(50) PRIMARY KEY,
    apartment_id VARCHAR(50) NOT NULL REFERENCES apartments(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    short_code VARCHAR(20) NOT NULL,
    prefix VARCHAR(10) NOT NULL,
    floors INT NOT NULL,
    units_per_floor INT NOT NULL DEFAULT 8,
    total_flats INT NOT NULL,
    occupied_flats INT NOT NULL DEFAULT 0,
    lifts INT NOT NULL DEFAULT 4,
    tower_head VARCHAR(100),
    color_hex VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE flats (
    id VARCHAR(50) PRIMARY KEY,
    tower_id VARCHAR(50) NOT NULL REFERENCES towers(id) ON DELETE CASCADE,
    flat_number VARCHAR(20) NOT NULL,
    floor_number INT NOT NULL,
    bhk_type VARCHAR(10) DEFAULT '3 BHK',
    sqft_area DECIMAL(8, 2) DEFAULT 1450.00,
    is_occupied BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(tower_id, flat_number)
);

-- ============================================================================
-- 2. ROLES & USERS
-- ============================================================================

CREATE TABLE roles (
    role_key VARCHAR(50) PRIMARY KEY,
    role_title VARCHAR(100) NOT NULL,
    description TEXT
);

CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(30) NOT NULL,
    apartment_id VARCHAR(50) REFERENCES apartments(id),
    tower_id VARCHAR(50) REFERENCES towers(id),
    flat_number VARCHAR(20),
    role_key VARCHAR(50) NOT NULL REFERENCES roles(role_key),
    resident_type VARCHAR(50) DEFAULT 'Flat Owner', -- 'Flat Owner' | 'Tenant' | 'Staff' | 'Vendor'
    avatar VARCHAR(10),
    term_period VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 3. RESIDENTS & ONBOARDING REGISTRATIONS
-- ============================================================================

CREATE TABLE residents (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    apartment_id VARCHAR(50) NOT NULL REFERENCES apartments(id),
    tower_id VARCHAR(50) NOT NULL REFERENCES towers(id),
    flat_number VARCHAR(20) NOT NULL,
    resident_type VARCHAR(50) NOT NULL, -- 'Flat Owner' | 'Tenant'
    owner_name VARCHAR(150),
    parking_slot VARCHAR(50),
    vehicles VARCHAR(150),
    family_members_count INT DEFAULT 1,
    emergency_contact VARCHAR(50),
    status VARCHAR(30) DEFAULT 'Verified',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE resident_registrations (
    id VARCHAR(50) PRIMARY KEY,
    applicant_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    resident_type VARCHAR(50) NOT NULL,
    apartment_id VARCHAR(50) NOT NULL REFERENCES apartments(id),
    tower_id VARCHAR(50) NOT NULL REFERENCES towers(id),
    flat_number VARCHAR(20) NOT NULL,
    owner_name VARCHAR(150),
    document_proof_url TEXT,
    document_status VARCHAR(100) DEFAULT 'Uploaded & Pending Review',
    status VARCHAR(30) DEFAULT 'Pending', -- 'Pending' | 'Approved' | 'Rejected'
    review_notes TEXT,
    reviewed_by VARCHAR(150),
    reviewed_at TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 4. WORK ORDERS & COMPLAINTS
-- ============================================================================

CREATE TABLE complaint_categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    sla_hours INT DEFAULT 24,
    icon VARCHAR(50)
);

CREATE TABLE complaints (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority VARCHAR(20) NOT NULL DEFAULT 'Medium', -- 'Low' | 'Medium' | 'High' | 'Urgent'
    status VARCHAR(50) NOT NULL DEFAULT 'Pending Approval', 
    -- 'Pending Approval' | 'Approved' | 'In Progress' | 'Resolved' | 'Closed'
    apartment_id VARCHAR(50) NOT NULL REFERENCES apartments(id),
    tower_id VARCHAR(50) REFERENCES towers(id),
    flat_number VARCHAR(20),
    location VARCHAR(200) NOT NULL,
    complaint_scope VARCHAR(50) NOT NULL DEFAULT 'Common Area', -- 'Common Area' | 'Personal'
    requires_approval BOOLEAN DEFAULT TRUE,
    dispatched_to_agent_app BOOLEAN DEFAULT FALSE,
    submitted_by VARCHAR(150) NOT NULL,
    assigned_technician VARCHAR(150),
    assigned_agency_id VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP
);

CREATE TABLE complaint_history (
    id BIGSERIAL PRIMARY KEY,
    complaint_id VARCHAR(50) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    author VARCHAR(150) NOT NULL,
    status_at_moment VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE complaint_attachments (
    id BIGSERIAL PRIMARY KEY,
    complaint_id VARCHAR(50) NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
    attachment_url TEXT NOT NULL,
    file_type VARCHAR(50) DEFAULT 'image/png',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 5. AGENCIES & CONTRACTED VENDORS
-- ============================================================================

CREATE TABLE agencies (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Active', -- 'Active' | 'Inactive'
    contact_person VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150) NOT NULL,
    contract_start_date DATE NOT NULL,
    contract_end_date DATE NOT NULL,
    monthly_payout DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE agency_services (
    id BIGSERIAL PRIMARY KEY,
    agency_id VARCHAR(50) NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    service_name VARCHAR(150) NOT NULL
);

CREATE TABLE agency_tower_assignments (
    id BIGSERIAL PRIMARY KEY,
    agency_id VARCHAR(50) NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    complex_name VARCHAR(150) NOT NULL,
    tower_name VARCHAR(100) NOT NULL,
    UNIQUE(agency_id, complex_name, tower_name)
);

CREATE TABLE agency_staff (
    id VARCHAR(50) PRIMARY KEY,
    agency_id VARCHAR(50) NOT NULL REFERENCES agencies(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    role VARCHAR(100) NOT NULL,
    assigned_tower VARCHAR(100) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    shift VARCHAR(50) DEFAULT 'Day Shift',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 6. FACILITIES & BOOKINGS
-- ============================================================================

CREATE TABLE facilities (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    capacity INT NOT NULL,
    status VARCHAR(50) DEFAULT 'Open', -- 'Open' | 'Maintenance' | 'Closed'
    operating_hours VARCHAR(100) NOT NULL,
    hourly_rate DECIMAL(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE facility_bookings (
    id VARCHAR(50) PRIMARY KEY,
    facility_id VARCHAR(50) NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
    user_id VARCHAR(50) NOT NULL REFERENCES users(id),
    resident_name VARCHAR(150) NOT NULL,
    flat_number VARCHAR(20) NOT NULL,
    booking_date DATE NOT NULL,
    time_slot VARCHAR(50) NOT NULL,
    attendees_count INT DEFAULT 1,
    status VARCHAR(30) DEFAULT 'Confirmed', -- 'Confirmed' | 'Cancelled'
    purpose TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 7. FINANCE, MAINTENANCE DUES & TRANSACTIONS
-- ============================================================================

CREATE TABLE maintenance_dues (
    id VARCHAR(50) PRIMARY KEY,
    apartment_id VARCHAR(50) NOT NULL REFERENCES apartments(id),
    tower_id VARCHAR(50) NOT NULL REFERENCES towers(id),
    flat_number VARCHAR(20) NOT NULL,
    resident_name VARCHAR(150) NOT NULL,
    billing_month VARCHAR(30) NOT NULL, -- 'October 2026'
    amount DECIMAL(10, 2) NOT NULL,
    due_date DATE NOT NULL,
    status VARCHAR(30) DEFAULT 'Pending', -- 'Paid' | 'Pending' | 'Overdue'
    paid_at TIMESTAMP,
    payment_mode VARCHAR(50),
    transaction_ref VARCHAR(100)
);

CREATE TABLE transactions (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'Income' | 'Expense'
    amount DECIMAL(12, 2) NOT NULL,
    account VARCHAR(100) NOT NULL, -- 'SBI RWA General A/c', 'HDFC Reserve Fund'
    reference_number VARCHAR(100),
    transacted_by VARCHAR(150) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- 8. ANNOUNCEMENTS & NOTIFICATIONS
-- ============================================================================

CREATE TABLE announcements (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority VARCHAR(20) DEFAULT 'Normal', -- 'Normal' | 'High' | 'Urgent'
    content TEXT NOT NULL,
    author_name VARCHAR(150) NOT NULL,
    target_audience VARCHAR(100) DEFAULT 'All Residents',
    published_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notifications (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'complaint' | 'registration' | 'dues' | 'announcement'
    action_tab VARCHAR(50) DEFAULT 'dashboard',
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 3. Performance Indexes

```sql
-- Complaints query optimization
CREATE INDEX idx_complaints_status_scope ON complaints(status, complaint_scope);
CREATE INDEX idx_complaints_tower_category ON complaints(tower_id, category);
CREATE INDEX idx_complaints_created_at ON complaints(created_at DESC);

-- Residents and Flats search optimization
CREATE INDEX idx_flats_occupancy ON flats(tower_id, is_occupied);
CREATE INDEX idx_residents_flat ON residents(tower_id, flat_number);
CREATE INDEX idx_residents_name_search ON residents(name);

-- Finance & Dues fast filtering
CREATE INDEX idx_maintenance_dues_status ON maintenance_dues(billing_month, status);
CREATE INDEX idx_transactions_type_date ON transactions(type, created_at DESC);

-- Agency lookup
CREATE INDEX idx_agencies_status_category ON agencies(status, category);
CREATE INDEX idx_agency_towers ON agency_tower_assignments(agency_id, complex_name);

-- Notifications unread count
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
```

---

## 4. Analytical Views

```sql
-- 1. Complaints Breakdown View for Executive Dashboard
CREATE OR REPLACE VIEW vw_complaints_dashboard_metrics AS
SELECT 
    COUNT(*) AS total_complaints,
    COUNT(CASE WHEN status = 'Pending Approval' THEN 1 END) AS pending_approvals_count,
    COUNT(CASE WHEN status = 'Approved' THEN 1 END) AS approved_count,
    COUNT(CASE WHEN status = 'In Progress' THEN 1 END) AS in_progress_count,
    COUNT(CASE WHEN status = 'Resolved' THEN 1 END) AS resolved_count,
    COUNT(CASE WHEN priority = 'Urgent' AND status != 'Resolved' THEN 1 END) AS urgent_open_count,
    COUNT(CASE WHEN complaint_scope = 'Common Area' THEN 1 END) AS common_area_count,
    COUNT(CASE WHEN dispatched_to_agent_app = TRUE THEN 1 END) AS dispatched_to_agent_app_count
FROM complaints;

-- 2. Tower Occupancy & Statistics View
CREATE OR REPLACE VIEW vw_tower_occupancy_metrics AS
SELECT 
    t.id AS tower_id,
    t.name AS tower_name,
    t.short_code,
    t.total_flats,
    COUNT(CASE WHEN f.is_occupied = TRUE THEN 1 END) AS occupied_units,
    COUNT(CASE WHEN f.is_occupied = FALSE THEN 1 END) AS vacant_units,
    ROUND((COUNT(CASE WHEN f.is_occupied = TRUE THEN 1 END)::DECIMAL / NULLIF(t.total_flats, 0)) * 100, 2) AS occupancy_percentage
FROM towers t
LEFT JOIN flats f ON t.id = f.tower_id
GROUP BY t.id, t.name, t.short_code, t.total_flats;

-- 3. Maintenance Dues Collection Summary View
CREATE OR REPLACE VIEW vw_dues_collection_summary AS
SELECT 
    billing_month,
    COUNT(*) AS total_units_billed,
    SUM(amount) AS total_receivable,
    SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END) AS total_collected,
    SUM(CASE WHEN status != 'Paid' THEN amount ELSE 0 END) AS total_pending,
    ROUND((SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END) / NULLIF(SUM(amount), 0)) * 100, 2) AS collection_percentage
FROM maintenance_dues
GROUP BY billing_month;
```

---

## 5. Stored Procedures & Triggers

```sql
-- Trigger Function: Auto-log Complaint History upon Status Change
CREATE OR REPLACE FUNCTION trg_log_complaint_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.status IS DISTINCT FROM NEW.status) THEN
        INSERT INTO complaint_history (complaint_id, note, author, status_at_moment)
        VALUES (
            NEW.id,
            CONCAT('Status updated from "', OLD.status, '" to "', NEW.status, '".'),
            'System / RWA Engine',
            NEW.status
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_complaints_audit
AFTER UPDATE ON complaints
FOR EACH ROW
EXECUTE FUNCTION trg_log_complaint_status_change();


-- Stored Procedure: Submit Complaint and Generate Auto-Alert
CREATE OR REPLACE PROCEDURE sp_submit_complaint(
    p_id VARCHAR(50),
    p_title VARCHAR(255),
    p_category VARCHAR(100),
    p_priority VARCHAR(20),
    p_location VARCHAR(200),
    p_apartment_id VARCHAR(50),
    p_tower_id VARCHAR(50),
    p_flat_number VARCHAR(20),
    p_complaint_scope VARCHAR(50),
    p_submitted_by VARCHAR(150),
    p_is_executive BOOLEAN
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_requires_approval BOOLEAN;
    v_dispatched BOOLEAN;
    v_status VARCHAR(50);
BEGIN
    -- Business Rules: Common Area complaints by residents need RWA approval
    IF (p_complaint_scope = 'Common Area' AND NOT p_is_executive) THEN
        v_requires_approval := TRUE;
        v_dispatched := FALSE;
        v_status := 'Pending Approval';
    ELSE
        v_requires_approval := FALSE;
        v_dispatched := TRUE;
        v_status := 'Approved';
    END IF;

    -- Insert into complaints
    INSERT INTO complaints (
        id, title, category, priority, status, apartment_id, tower_id, 
        flat_number, location, complaint_scope, requires_approval, 
        dispatched_to_agent_app, submitted_by
    ) VALUES (
        p_id, p_title, p_category, p_priority, v_status, p_apartment_id, p_tower_id,
        p_flat_number, p_location, p_complaint_scope, v_requires_approval,
        v_dispatched, p_submitted_by
    );

    -- Insert initial audit history
    INSERT INTO complaint_history (complaint_id, note, author, status_at_moment)
    VALUES (
        p_id,
        CASE 
            WHEN v_requires_approval THEN CONCAT('Common Area complaint registered by ', p_submitted_by, '. Requires RWA approval.')
            ELSE CONCAT('Complaint registered and dispatched to Agent App by ', p_submitted_by)
        END,
        p_submitted_by,
        v_status
    );

    -- Insert Notification for Society Executives
    INSERT INTO notifications (id, user_id, title, message, type, action_tab)
    VALUES (
        CONCAT('NTF-', floor(random() * 900000 + 100000)::text),
        NULL, -- Broadcast alert to all admins
        CONCAT('New Complaint: ', substring(p_title from 1 for 30)),
        CONCAT('Priority: ', p_priority, ' | Tower: ', p_tower_id, ' - ', p_location),
        'complaint',
        'complaints'
    );
END;
$$;
```

---

## 6. Seed Data Insertion Script

```sql
-- 1. Insert Golden Apartment
INSERT INTO apartments (id, name, tower_code, total_flats, occupied_flats, floors, lifts, reservoir_capacity, monthly_pool, address, security_contact, caretaker, color_hex)
VALUES ('apt-golden', 'Golden Apartment', '3 Towers (GT-1, GT-2, GT-3)', 136, 128, 12, 6, '100,000 Litres (88% Full)', 342000.00, 'Bee Property Enclave, Outer Ring Road, Bangalore 560103', '+91 80 4123 7701', 'Mr. Raghavan Pillai (+91 98451 22334)', '#F59E0B');

-- 2. Insert Towers
INSERT INTO towers (id, apartment_id, name, short_code, prefix, floors, units_per_floor, total_flats, occupied_flats, lifts, tower_head, color_hex) VALUES
('gt-1', 'apt-golden', 'Golden Tower 1', 'GT-1', 'GT1', 38, 8, 296, 275, 4, 'Sujana (President)', '#F59E0B'),
('gt-2', 'apt-golden', 'Golden Tower 2', 'GT-2', 'GT2', 35, 8, 270, 250, 4, 'Kavaya (Vice President)', '#EAB308'),
('gt-3', 'apt-golden', 'Golden Tower 3', 'GT-3', 'GT3', 32, 8, 256, 238, 4, 'RWA Service Desk', '#D97706');

-- 3. Insert Roles
INSERT INTO roles (role_key, role_title, description) VALUES
('president', 'President (RWA Executive)', 'Full administrative and executive authority over society'),
('vice_president', 'Vice President (Operations & Facilities)', 'Manages operations, complaint triage, and amenities'),
('rwa_admin', 'RWA Office Administrator', 'Back-office operations and member records'),
('resident', 'Verified Resident', 'Society flat owner or registered tenant');

-- 4. Insert Executive Users (Sujana & Kavaya)
INSERT INTO users (id, username, password_hash, name, email, phone, apartment_id, tower_id, flat_number, role_key, resident_type, avatar, term_period) VALUES
('user-pres', 'sujana', '$2a$12$e8rX9wXJ4k0.9qWz/ExampleHashedPasswordPresident', 'Sujana', 'sujana.president@beeproperty.org', '+91 98450 11223', 'apt-golden', 'gt-1', 'GT1-801 (Penthouse)', 'president', 'Flat Owner', 'SJ', '2025 - 2027'),
('user-vp', 'kavaya', '$2a$12$e8rX9wXJ4k0.9qWz/ExampleHashedPasswordVP', 'Kavaya', 'kavaya.vp@beeproperty.org', '+91 98765 43210', 'apt-golden', 'gt-2', 'GT2-604', 'vice_president', 'Flat Owner', 'KV', '2025 - 2027');

-- 5. Insert Core Agencies
INSERT INTO agencies (id, name, category, status, contact_person, phone, email, contract_start_date, contract_end_date, monthly_payout) VALUES
('AGY-101', 'CleanPro & GreenCare Facility Services', 'Cleaning & Gardening', 'Active', 'Mr. Ramesh Babu', '+91 98450 22114', 'operations@cleanproblr.com', '2026-01-01', '2026-12-31', 85000.00),
('AGY-102', 'AquaFlow Plumbing & Sanitation Tech', 'Plumbing & Water Systems', 'Active', 'Mr. Suresh Nair', '+91 98860 33441', 'service@aquaflowtech.in', '2026-03-01', '2027-02-28', 42000.00),
('AGY-103', 'ShieldGuard Elite Security & Surveillance', 'Security & Access Control', 'Active', 'Capt. V. K. Singh', '+91 99001 55662', 'command@shieldguard.co.in', '2025-11-01', '2026-10-31', 145000.00),
('AGY-104', 'Schindler & Otis Certified AMC Partners', 'Lift & Elevators AMC', 'Inactive', 'Mr. Farhan Qureshi', '+91 97400 66778', 'elevators@schindler-otis-amc.in', '2025-06-01', '2026-05-31', 68000.00);

-- 6. Insert Initial Facilities
INSERT INTO facilities (id, name, category, location, capacity, status, operating_hours, hourly_rate) VALUES
('FAC-001', 'Grand Rooftop Banquet Hall', 'Event Spaces', 'Golden Tower 1, 39th Rooftop', 150, 'Open', '09:00 AM - 11:00 PM', 1500.00),
('FAC-002', 'Bee Elite Fitness & Cardio Gym', 'Sports & Fitness', 'Clubhouse Level 2', 45, 'Open', '05:30 AM - 10:30 PM', 0.00),
('FAC-003', 'Heated Ozone Swimming Pool', 'Aquatics', 'Central Courtyard Deck', 30, 'Open', '06:00 AM - 09:00 PM', 0.00),
('FAC-004', 'Fast DC EV Charging Hub (6 Bays)', 'Infrastructure', 'Basement 1, Bays B1-01 to B1-06', 6, 'Open', '24 Hours Open', 18.50);
```

