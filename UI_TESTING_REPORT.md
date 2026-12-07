# UI Testing Report

Comprehensive visual review, interactive testing, and UI documentation for the Bee Property RWA Portal.

---

## Screen 01: Login Page (Default State)

### Screenshot
![Login Page (Default State)](./UI_TESTING/screenshots/01-login.png)

### Screen Description
**Navigation Path:** Application Root (`http://localhost:5173`) when unauthenticated.

**Purpose:** Primary authentication gateway allowing RWA committee members, council administrators, and residents to securely log into the portal.

**UI Description:** High-definition split-visual interface featuring a photorealistic evening aerial architectural backdrop of the Bee Property luxury high-rise enclave on the left, paired with a dark glassmorphism floating authentication card (`rgba(15, 23, 42, 0.85)`) on the right.

**Components:**
- Enclave night architectural background showcase
- Bee Property brand logo badge with rounded corners
- "BEE PROPERTY RWA Portal" header typography
- Session persistence checkbox
- Primary gradient authentication action button

**Available Fields:**
- `Username`: Text input field with user icon prefix (`sujana` or `kavaya`)
- `Password`: Password input field with lock icon prefix and show/hide password toggle eye icon
- `Remember session`: Checkbox control

**Buttons and Actions:**
- Show / Hide password eye toggle icon
- `Forgot password?` modal trigger button
- `Sign In to RWA Portal ->` primary gradient button

### Testing Observations
- Input fields display smooth border highlight on focus.
- Password toggle successfully masks and unmasks password characters.
- Responsive container maintains vertical and horizontal centering across desktop viewports.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 02: Login Form Validation Error State

### Screenshot
![Login Validation Error State](./UI_TESTING/screenshots/02-login-validation.png)

### Screen Description
**Navigation Path:** Application Root (`/`) -> Click `Sign In to RWA Portal` with empty or incomplete input fields.

**Purpose:** Client-side validation mechanism that alerts users when required credentials are missing or improperly formatted before sending auth requests.

**UI Description:** Surfaces an amber/red alert banner directly above the username field, indicating missing credentials with high visual contrast.

**Components:**
- Inline validation alert banner with `AlertCircle` warning icon
- Retained input fields with focus indicators
- Disabled or active submit state

**Available Fields:**
- `Username`: Retains current input value or empty indicator
- `Password`: Retains current input value or empty indicator

**Buttons and Actions:**
- `Sign In to RWA Portal ->` trigger to re-evaluate validation

### Testing Observations
- Prevents invalid form submission without crashing the runtime.
- Error message displays clearly: "Please enter both username and password."
- Retains entered values without clearing user input unnecessarily.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 03: Forgot Password Modal

### Screenshot
![Forgot Password Modal](./UI_TESTING/screenshots/03-login-forgot-password-modal.png)

### Screen Description
**Navigation Path:** Login Page -> Click `Forgot password?` text link.

**Purpose:** Self-service password recovery dialog allowing registered members to request a password reset link to their registered email address.

**UI Description:** Centered modal popup overlay with darkened backdrop (`rgba(0, 0, 0, 0.6)`), rounded corners, header icon, and instructional prompt.

**Components:**
- Modal dialog wrapper with backdrop blur
- Header icon (`KeyRound` / `Sparkles`)
- Email input field
- Action footer with Cancel and Submit buttons

**Available Fields:**
- `Registered Email Address`: Text input field

**Buttons and Actions:**
- Top-right close icon (`X`)
- `Cancel` dismissal button
- `Send Reset Instructions` primary action button

### Testing Observations
- Modal opens with clean transition and trap focus.
- Clicking the backdrop or `X` icon smoothly dismisses the modal.
- Input validation ensures email format before submission.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 04: Dashboard Overview (Light Mode)

### Screenshot
![Dashboard Overview (Light Mode)](./UI_TESTING/screenshots/04-dashboard.png)

### Screen Description
**Navigation Path:** Sidebar -> `Dashboard` (`activeTab: 'dashboard'`).

**Purpose:** Central management control center presenting high-level metrics, ticket resolution rates, category distributions, active quick filters, and recent complaints.

**UI Description:** Multi-section layout with left sticky sidebar, top navigation bar (showing page title, light/dark switch, notification bell with unread badge, and admin user pill), followed by 5 compact metric cards, interactive charts, and a responsive complaint card grid.

**Components:**
- Global Left Sidebar with Bee Property logo and active navigation indicator
- Top Header with clean title "Dashboard", theme toggle, bell icon, and Sujana profile pill
- Top 5 Metric Cards: `Complaints`, `Approvals`, `Today's Announcements`, `Active Agencies`, `Residents` (all with 3px slim left border accents)
- `Tickets Resolution Status` donut progress chart with status breakdown
- `Complaints by Category` visual bar chart breakdown
- Work orders search input with Status and Category dropdown filters
- Responsive grid of complaint work order cards with category tags, location badges, priority tags, and Details links
- Floating success toast notification ("Welcome back, President Sujana!")

**Available Fields:**
- `Search ticket, category, flat...`: Text search filter
- `Status Filter`: Filter pills (`All`, `Pending`, `In Progress`, `Resolved`)
- `Category Filter`: Dropdown selector
- `Tower & Area Filter`: Dropdown selector

**Buttons and Actions:**
- Top metric cards click triggers (navigates directly to corresponding module)
- Theme toggle circle button in Header
- Notification bell icon trigger
- Complaint card `Details >` click trigger

### Testing Observations
- Metric card left accent borders render with crisp 3px solid lines matching design specs.
- Top navigation bar displays only the clean page title with medium font weight, avoiding duplicate logos.
- Complaint cards have consistent heights, clear hierarchy, and distinct status badges.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 05: Header Notifications Dropdown Panel

### Screenshot
![Header Notifications Dropdown Panel](./UI_TESTING/screenshots/05-header-notifications-dropdown.png)

### Screen Description
**Navigation Path:** Top Navigation Bar -> Click Notification Bell Icon (`isNotifOpen: true`).

**Purpose:** Quick-access notification drawer allowing the user to view urgent alerts, complaint updates, resident verification requests, and committee announcements without leaving the current page.

**UI Description:** Floating card anchored below the bell icon with arrow indicator, header with unread count badge, scrollable list of rich notification items, and action footer.

**Components:**
- Dropdown header with "Notifications" title, unread pill badge, and "Mark all as read" button
- Notification items with categorized icon badges (`Wrench`, `UserCheck`, `Megaphone`, `Calendar`)
- Relative timestamps ("Just now", "15 mins ago", "1 hour ago")
- Unread blue indicator dots
- Footer button: "View All Notifications" linking to the dedicated Notifications Center

**Available Fields:**
- None (Display-only interactive feed)

**Buttons and Actions:**
- `Mark all as read` action button
- Individual notification click (navigates to relevant record/tab)
- `View All Notifications` footer link
- Click-outside dismissal listener

### Testing Observations
- Bell icon displays active highlight state when dropdown is opened.
- Click-outside listener cleanly closes the panel without side effects.
- Notifications accurately reflect live portal data rather than hardcoded dummy placeholders.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 06: Residence Directory (Tower/Floor Grid View)

### Screenshot
![Residence Directory (Tower/Floor Grid View)](./UI_TESTING/screenshots/06-residence-directory-grid.png)

### Screen Description
**Navigation Path:** Sidebar -> `Residence` (`activeTab: 'residence'`).

**Purpose:** Comprehensive resident database and occupancy tracking system organized by Tower, Floor, and individual Flat units.

**UI Description:** Displays top summary metric cards (`Total Residents`, `Flat Owners`, `Tenants`, `Total Towers & Flats`) with slim left borders, complex selector banner, floor navigation controls, and an interactive flat unit card list.

**Components:**
- 4 Top Metric Cards with 3px slim accent borders
- View mode switcher (`Tower & Floor Wise` vs `List Directory`)
- `+ Add Resident` action button
- Complex & Tower selector banner
- Floor level header (`FLOOR 38 • Level 38 of 38 • Golden Tower 1`) with Occupied and Unoccupied counter pills
- Flat occupancy rows featuring Flat No, Status badge (`Flat Owner`, `Tenant`), Resident Name, Contact Phone, Parking Slot, and `View Profile` button

**Available Fields:**
- `Search resident, flat, phone...`: Search input
- `Tower & Floor Filters`: Dropdown selectors

**Buttons and Actions:**
- `Tower & Floor Wise` view mode button
- `List Directory` view mode button
- `+ Add Resident` button (navigates to registration form)
- Individual flat `View Profile` button (opens Resident Details modal)

### Testing Observations
- Floor navigation accurately groups flats by their physical levels.
- Occupied and vacant badges provide immediate visibility into tower occupancy.
- Slim left borders on metric cards follow the unified design language.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 07: Residence Directory (List View)

### Screenshot
![Residence Directory (List View)](./UI_TESTING/screenshots/07-residence-directory-list.png)

### Screen Description
**Navigation Path:** Sidebar -> `Residence` -> Click `List Directory` toggle button.

**Purpose:** Tabular tabular directory allowing rapid scanning, multi-column sorting, and pagination across all 799 registered enclave residents.

**UI Description:** Clean data table format with search filter controls, type filters, pagination status ("Residents 1–25 / 799"), avatar badges, and direct contact details.

**Components:**
- Top metric cards
- Filter controls: Resident Type dropdown, Complex dropdown, Per Page selector
- Tabular resident list with columns: `RESIDENT`, `TOWER & COMPLEX`, `FLOOR`, `FLAT NO`, `RESIDENT TYPE`, `CONTACT INFO`, `PARKING SLOT`, `ACTION`
- Colored avatar badges displaying resident initials
- Flat owner and tenant status pills

**Available Fields:**
- `All Resident Types`: Dropdown filter
- `Golden Apartment`: Complex dropdown filter
- `Per Page: 25`: Page size dropdown

**Buttons and Actions:**
- `Tower & Floor Wise` / `List Directory` mode toggle
- Pagination navigation buttons
- `View Profile` / action buttons on each resident row

### Testing Observations
- List view renders large datasets smoothly.
- Contact numbers and email addresses format cleanly with icon prefixes.
- Pagination controls respond accurately without layout shifts.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 08: Resident Details Modal

### Screenshot
![Resident Details Modal](./UI_TESTING/screenshots/08-resident-details-modal.png)

### Screen Description
**Navigation Path:** Residence Directory -> Click `View Profile` button on any resident (e.g. Rashmi Gupta, Flat GT1-3801).

**Purpose:** Detailed dossier modal displaying a resident's verified identity, flat assignment, contact information, vehicle parking allotment, and RWA approval credentials.

**UI Description:** Centered modal popup with rounded corners, dark header text, structured 4-quadrant info cards, and bottom action buttons.

**Components:**
- Modal Header with resident name and flat/tower subtitle
- Card 1: `CONTACT INFORMATION` (Phone, email)
- Card 2: `PARKING & VEHICLES` (Allocated parking slot, vehicle registration number, make/model)
- Card 3: `TOWER LEVEL` (Tower name, floor number, elevator access)
- Card 4: `RWA VERIFICATION` (Green checkmark, approval status, KYC validation stamp)
- Modal footer with Close, Edit, and Direct Call action buttons

**Available Fields:**
- None (Read-only view mode; editable upon clicking Edit)

**Buttons and Actions:**
- Top-right close icon (`X`)
- `Close` button
- `Edit` button (switches modal into inline editable form)
- `Call Resident` primary action button

### Testing Observations
- Modal renders cleanly over backdrop blur.
- All 4 info cards adapt their borders and backgrounds to the active theme.
- Clicking Close smoothly dismisses the modal.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 09: Resident Registration Page

### Screenshot
![Resident Registration Page](./UI_TESTING/screenshots/09-resident-registration-form.png)

### Screen Description
**Navigation Path:** Residence Directory -> Click `+ Add Resident` OR Dashboard -> Quick Action `Register Resident`.

**Purpose:** Formal resident onboarding and flat allocation form for registering new property owners or tenant leaseholders into the RWA portal.

**UI Description:** Structured multi-section form featuring personal identity inputs, tower and floor selection widgets, tenancy classification, document attachment uploaders, and statutory agreement checkbox.

**Components:**
- Page title and descriptive banner
- Personal Information section (Full Name, Email Address, Contact Phone)
- Occupancy Details section (Resident Type radio pills: `Flat Owner` vs `Tenant`)
- Tower & Flat Selection section with interactive floor selector
- KYC Document Attachment uploader (`Sale Deed / Title Deed`, `Rental Agreement`)
- Rules & Association Bylaws declaration agreement checkbox
- Action buttons: Submit Application and Cancel

**Available Fields:**
- `Full Name`: Text input
- `Email Address`: Email input
- `Contact Phone`: Tel input
- `Resident Type`: Radio selector (`Flat Owner` / `Tenant`)
- `Apartment Tower`: Select dropdown (`Tower-1`, `Tower-2`, `Tower-3`)
- `Floor`: Floor selection pill
- `Flat Number`: Flat select dropdown
- `Document Type`: Dropdown
- `Document Upload`: File input dropzone
- `Association Agreement`: Checkbox

**Buttons and Actions:**
- `Submit Application` primary button
- `Cancel` navigation button

### Testing Observations
- Floor selection dynamically filters the flat numbers available for that specific level.
- Upload box indicates supported file formats (PDF, JPG, PNG).
- Resident type toggle modifies required document options appropriately.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 10: Resident Registration Form Validation Error State

### Screenshot
![Resident Registration Form Validation](./UI_TESTING/screenshots/10-resident-registration-validation.png)

### Screen Description
**Navigation Path:** Resident Registration Form -> Click `Submit Application` without filling mandatory fields.

**Purpose:** Comprehensive input validation feedback alerting the applicant or admin to missing or malformed registration data.

**UI Description:** Highlights invalid input fields with red borders and contextual error captions beneath each required input.

**Components:**
- Inline field warning alerts beneath Full Name, Phone, Flat Number, and Agreement checkbox
- Visual red highlight border around delinquent fields

**Available Fields:**
- Displays red validation states on all required inputs

**Buttons and Actions:**
- `Submit Application` re-validation trigger

### Testing Observations
- Prevents submission of incomplete applications.
- Error messages are concise and specifically describe what is missing.
- Fields clear error state as soon as valid text is typed.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 11: Registration Approvals Management

### Screenshot
![Registration Approvals Management](./UI_TESTING/screenshots/11-registration-approvals.png)

### Screen Description
**Navigation Path:** Sidebar -> `Approvals` (`activeTab: 'approvals'`).

**Purpose:** Executive governance queue for RWA President and committee members to audit, approve, or reject pending resident ownership and lease verification requests.

**UI Description:** Status tab bar (`Pending`, `Approved`, `Rejected`), search input, and responsive cards/table displaying pending resident submissions with KYC documents and audit buttons.

**Components:**
- Top status filter pills with item counts (`Pending (3)`, `Approved (18)`, `Rejected (2)`)
- Search input field
- Application audit cards featuring applicant name, flat number, tower badge, contact details, submission date, and attached document links
- Action buttons: `Review Application`, `Approve`, `Reject`

**Available Fields:**
- `Search by applicant, flat, phone...`: Search input

**Buttons and Actions:**
- Status tab filters
- `Review Application` button (opens detailed review and document verification modal)
- Quick `Approve` button with green styling
- Quick `Reject` button with red outline

### Testing Observations
- Badge counter accurately shows 3 pending applications matching sidebar notification count.
- Filter switching immediately toggles between Pending, Approved, and Rejected records.
- Action buttons have distinct color-coded semantic meanings.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 12: Registration Request Review & Audit Modal

### Screenshot
![Registration Request Review & Audit Modal](./UI_TESTING/screenshots/12-registration-approval-modal.png)

### Screen Description
**Navigation Path:** Registration Approvals -> Click `Review Application` button on a pending request.

**Purpose:** In-depth audit popup displaying full applicant dossier, uploaded title deeds / lease agreements, KYC details, and executive approval sign-off notes.

**UI Description:** Wide modal dialog displaying applicant profile, document preview container, audit checklist, remarks textarea, and sign-off action buttons.

**Components:**
- Modal header with applicant name and application reference ID
- Applicant identity summary (Name, Email, Mobile, Tower, Flat)
- Document verification viewer with zoom / preview controls
- Committee review notes textarea
- Dual decision actions: `Approve Application` (green) and `Reject Application` (red)

**Available Fields:**
- `Approval Notes / Verification Remarks`: Textarea input

**Buttons and Actions:**
- Top-right close icon (`X`)
- `Approve Application` primary button
- `Reject Application` secondary destructive button
- `Cancel` button

### Testing Observations
- Document viewer displays file type and status correctly.
- Committee notes are persisted into the approval audit log upon confirmation.
- Closing modal discards unsaved draft notes cleanly.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 13: Complaints & Tickets Board

### Screenshot
![Complaints & Tickets Board](./UI_TESTING/screenshots/13-complaints-list.png)

### Screen Description
**Navigation Path:** Sidebar -> `Complaints` (`activeTab: 'complaints'`).

**Purpose:** Comprehensive maintenance work order management console for logging, assigning, tracking, and resolving resident and common-area facility issues.

**UI Description:** Top 4 tower/common-area scope stat cards with 3px slim left border accents, single-word category filter pills (`All`, `Lifts`, `Water`, `Power`, `Parks`, `Gym`, `Cleaning`, `Hall`), search bar, status dropdown, and a full work orders table.

**Components:**
- 4 Scope Metric Cards: `Golden Tower 1`, `Golden Tower 2`, `Golden Tower 3`, `Common Area` (each with count and slim left border)
- Category filter pills with counts
- Search bar with `All Statuses` dropdown filter
- "+ Log Maintenance Issue" primary button
- Work orders data table with columns: `S.NO`, `CATEGORY`, `FLOOR`, `LOCATION`, `ASSIGNED TECHNICIAN`, `STATUS`, `IMAGE`, `ACTION`
- Left border accent on each row corresponding to urgency/status
- Action buttons: `Review & Approve` (amber) and `Manage` (blue)

**Available Fields:**
- `Search ticket ID, asset, person...`: Search input
- `All Statuses`: Status dropdown filter

**Buttons and Actions:**
- `+ Log Maintenance Issue` button (opens Submit Complaint page)
- Category filter pills
- Row action buttons (`Review & Approve`, `Manage`) opening Complaint Details modal

### Testing Observations
- Category pills are streamlined into concise single words without visual clutter.
- Row left borders provide instant visual identification of issue status.
- Technician assignment column displays active technician names or "Needs Dispatch".

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 14: Complaint Details & Action Modal

### Screenshot
![Complaint Details & Action Modal](./UI_TESTING/screenshots/14-complaint-details-modal.png)

### Screen Description
**Navigation Path:** Complaints Board -> Click `Review & Approve` or `Manage` button on any ticket.

**Purpose:** Central incident resolution console allowing RWA management to inspect visual evidence, read resident problem descriptions, dispatch technicians, and sign off on approvals.

**UI Description:** Modal popup featuring ticket header, status pill, Audit timeline tab, `Complaint Tracking` button, verified photo evidence box, problem description card, asset mapping details, and technician dispatch controls.

**Components:**
- Modal Header with category, timestamp, ticket ID (`#CMP-2026-092`), and close button
- Status badge (`Pending Approval`, amber) and `Audit (1)` tab
- `Complaint Tracking` button linking to progress stepper modal
- Section 1: `Issue Photo & Visual Evidence` container with zoom and upload triggers
- Section 2: `Description & Problem Details` with `URGENT` badge and resident attribution
- Section 3: `Location Selection & Asset Mapping` with Place, Floor, and Asset dropdowns
- Technician dispatch selector and status transition dropdown

**Available Fields:**
- `Location Selection`: Dropdowns
- `Assigned Technician`: Select dropdown
- `Update Status`: Select dropdown
- `Resolution Remarks`: Textarea input

**Buttons and Actions:**
- `Complaint Tracking` button (opens live stepper tracking modal)
- `Click to Zoom` image viewer
- `Change Photo` image uploader
- Top-right close button (`X`)

### Testing Observations
- High visual hierarchy makes critical ticket info immediately obvious.
- Audit history tab shows time of submission and reporter name.
- Status transition dropdown reflects valid RWA workflow states.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 15: Complaint Live Tracking Stepper Modal

### Screenshot
![Complaint Live Tracking Stepper Modal](./UI_TESTING/screenshots/15-complaint-tracking-modal.png)

### Screen Description
**Navigation Path:** Complaint Details Modal -> Click `Complaint Tracking` button in top header.

**Purpose:** Live SLA lifecycle tracker displaying the step-by-step resolution journey of a maintenance ticket from initial submission to final resident sign-off.

**UI Description:** Clean vertical stepper modal with current status card, SLA guarantee badge, location info, and connected progress timeline steps.

**Components:**
- Header with ticket number, category, and submission timestamp
- Top KPI row: `CURRENT STATUS` (`Pending Approval`), `GUARANTEED SLA` (`4-Hour Response SLA`), `LOCATION` (`Swimming Pool`)
- 5-step vertical stepper:
  1. `Pending Approval` (Completed with timestamp & resident note)
  2. `Approved` (Waiting for RWA Management review & dispatch)
  3. `In Progress` (Pending technician on-site deployment)
  4. `Resolved` (Pending inspection & sign-off)
  5. `Closed` (Pending resident verification & final closure)
- Close Tracking button

**Available Fields:**
- None (Lifecycle visualization)

**Buttons and Actions:**
- Top-right close icon (`X`)
- `Close Tracking` bottom action button

### Testing Observations
- Active step highlights in amber with an animated clock icon.
- Guaranteed SLA displays high-visibility warning badge.
- Timeline connectors adapt colors to the active theme.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 16: Log New Complaint / Ticket Form

### Screenshot
![Log New Complaint / Ticket Form](./UI_TESTING/screenshots/16-submit-complaint-form.png)

### Screen Description
**Navigation Path:** Sidebar -> Complaints -> Click `+ Log Maintenance Issue` OR Dashboard -> Quick Action `Log New Complaint`.

**Purpose:** Dedicated ticket creation form allowing residents and facility supervisors to log maintenance defects with severity, category, location, and photo evidence.

**UI Description:** Structured two-column form layout with category selection, apartment/tower picker, affected location, priority radio cards, description box, and drag-and-drop photo uploader.

**Components:**
- Page title: "Submit Maintenance Complaint"
- Category selector dropdown
- Apartment / Tower radio selector (`Tower-1`, `Tower-2`, `Tower-3`)
- Affected Location / Area input field
- Priority selector radio cards (`Low`, `Medium`, `High`, `Urgent`) with color indicators
- Problem Description textarea
- Photo evidence drag-and-drop dropzone
- Footer with Submit Ticket and Cancel buttons

**Available Fields:**
- `Complaint Title`: Text input
- `Category`: Dropdown
- `Tower / Area`: Select
- `Specific Location`: Text input
- `Priority`: Radio selector
- `Detailed Description`: Textarea (minimum 15 characters)
- `Attachment`: File input

**Buttons and Actions:**
- `Log Ticket` primary gradient button
- `Cancel` return button

### Testing Observations
- Priority cards display clear color-coded indicators (Red for Urgent, Amber for High, Blue for Medium).
- Location selector auto-suggests common facility areas.
- Form prevents accidental submission through client-side checks.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 17: Submit Complaint Validation Errors

### Screenshot
![Submit Complaint Validation Errors](./UI_TESTING/screenshots/17-submit-complaint-validation.png)

### Screen Description
**Navigation Path:** Submit Complaint Form -> Click `Log Ticket` without entering required title, location, and description.

**Purpose:** Form validation warning state ensuring work orders contain adequate actionable detail before technician dispatch.

**UI Description:** Red outline borders around invalid inputs, with red warning captions detailing specific validation rules (e.g., minimum 15 characters for description).

**Components:**
- Red border highlights on Title, Location, and Description fields
- Warning caption texts below failed inputs

**Available Fields:**
- Displays validation state on all complaint form fields

**Buttons and Actions:**
- `Log Ticket` submit button

### Testing Observations
- Validates minimum length for description.
- Retains user selections for category and priority while flagging missing text.
- Clears validation flags as valid input is supplied.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 18: Property & Common Asset Monitoring

### Screenshot
![Property & Common Asset Monitoring](./UI_TESTING/screenshots/18-property-monitoring.png)

### Screen Description
**Navigation Path:** Direct Tab Navigation (`activeTab: 'apartments'`).

**Purpose:** Macro-level physical plant and infrastructure oversight console tracking building towers, floor counts, elevator capacities, water reservoir reserves, and leadership assignments.

**UI Description:** Overview dashboard displaying the complex header banner, leadership contacts card, 3 Tower specification cards (`Golden Tower 1`, `Golden Tower 2`, `Golden Tower 3`), water reservoir status gauge, and common amenity asset pills.

**Components:**
- Enclave leadership card with President and Vice-President contact details and flat numbers
- 3 Tower Cards displaying: Floor count (38, 35, 32), Units per floor (8), Total flats, Occupancy count, Lifts count, and Tower Head
- Water reservoir reserve indicator (`100,000 Litres • 88% Full`)
- Amenities list pills (`Central Gymnasium`, `Rooftop Banquet Hall`, `EV Charging Bays`, `Otis Smart Elevators`)
- Common area asset quick links

**Available Fields:**
- None (Executive monitoring dashboard)

**Buttons and Actions:**
- Tower card click triggers
- Leadership phone number direct click links
- Facility asset links

### Testing Observations
- Tower cards cleanly organize high-density architectural specifications.
- Water reservoir indicator provides instant utility health visibility.
- Leadership contact cards display verified phone numbers and flat allocations.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 19: Agencies & Service Providers Directory

### Screenshot
![Agencies & Service Providers Directory](./UI_TESTING/screenshots/19-agencies-directory.png)

### Screen Description
**Navigation Path:** Sidebar -> `Agencies` (`activeTab: 'agency'`).

**Purpose:** Vendor and contract management console overseeing third-party facility management agencies, security contractors, elevator AMC providers, and plumbing partners.

**UI Description:** Top 5 compact metric cards matching the exact sleek dimensions of the Dashboard cards (with 3px slim left borders), single-word category pills (`All`, `Cleaning`, `Plumbing`, `Security`, `Lifts`), search input, `+ Add New Agency` button, and visual agency cards with staff counts and service badges.

**Components:**
- Top 5 Compact Stat Cards: `AGENCY COUNT` (Indigo), `ACTIVE AGENCIES` (Green), `INACTIVE AGENCIES` (Red), `SERVICE COUNT` (Teal), `EMPLOYEE COUNT` (Blue)
- Status filter pills (`All (4)`, `Active (3)`, `Inactive (1)`)
- Category filter pills (`All`, `Cleaning`, `Plumbing`, `Security`, `Lifts`)
- Search input field
- Contracted agency cards featuring photo banner, active/inactive badge, employee count, service offerings count, and `View their services` button

**Available Fields:**
- `Search agency...`: Text input field

**Buttons and Actions:**
- `+ Add New Agency` button (triggers informative configuration toast)
- Status and category filter pills
- Individual agency `View their services` button (opens detailed services modal)
- `Complaints` button on each agency card (filters work orders for that contractor)

### Testing Observations
- Top metric cards are reduced in size and height, perfectly matching Dashboard cards as requested.
- Category pills use single words without wordy descriptions.
- Agency card images render with proper aspect ratios and status badges.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 20: Agency Contract & Services Modal

### Screenshot
![Agency Contract & Services Modal](./UI_TESTING/screenshots/20-agency-services-modal.png)

### Screen Description
**Navigation Path:** Agencies Directory -> Click `View their services` on any agency card (e.g. CleanPro & GreenCare).

**Purpose:** Detailed contract and scope-of-work dialog detailing all active service items, operational contact persons, deployed staff, and AMC status.

**UI Description:** Centered modal popup with agency avatar, contact card, `Contract Status: Active & Operational` banner with `Mark Inactive` toggle, full checklist of contracted services, coverage scope, and action footer.

**Components:**
- Modal Header with agency logo and category
- Staff & Contact Card: `ASSIGNED EMPLOYEES` (18 Personnel), `LEAD FIELD CONTACT` (Sunita Sharma & Munuswamy K., Phone)
- Contract status pill with interactive `Mark Inactive` red button
- Services Offered list with green checkmark bullets
- Coverage Scope box ("Active across Golden Apartment: Golden Tower 1, 2, and 3")
- Footer with `Redirect to Complaints` and `Close` buttons

**Available Fields:**
- None (Interactive modal with status toggle)

**Buttons and Actions:**
- `Mark Inactive` / `Mark Active` status toggle button
- `Redirect to Complaints` button
- `Close` button and top-right `X` icon

### Testing Observations
- Toggling status between Active and Inactive updates the parent agency card and top metric counts immediately.
- Service checklist items render with clean typography and spacing.
- Modal adapts background and borders cleanly to light and dark themes.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 21: Users & Association Council Directory

### Screenshot
![Users & Association Council Directory](./UI_TESTING/screenshots/21-users-directory.png)

### Screen Description
**Navigation Path:** Sidebar -> `Users` (`activeTab: 'users'`).

**Purpose:** Official directory of RWA Management Committee council members, administrative staff, security guards, and facility technicians.

**UI Description:** Role tab switcher (`All`, `Management Committee`, `Facility Staff`, `Security Guards`, `Technicians`), search input, `+ Add Member` button, and structured profile cards displaying assigned roles, phone numbers, and flat allocations.

**Components:**
- Role category filter tabs with member counts
- Search bar
- `+ Add Member` primary action button
- Member cards with avatar initials, role badge, phone number, email, and tower/flat location

**Available Fields:**
- `Search users, staff, council members...`: Search input

**Buttons and Actions:**
- Role filter tab buttons
- `+ Add Member` button (opens Add Staff modal)
- Member card action links (call, email)

### Testing Observations
- Tabs categorize executive committee members separately from field staff.
- Search filters dynamically by name, phone, or designation.
- Card grid displays balanced heights across columns.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 22: Add Council Member / Staff Modal

### Screenshot
![Add Council Member / Staff Modal](./UI_TESTING/screenshots/22-users-add-modal.png)

### Screen Description
**Navigation Path:** Users Directory -> Click `+ Add Member` button.

**Purpose:** Creation modal for registering new staff members, security guards, or appointing new committee representatives.

**UI Description:** Centered modal popup form with role selection dropdown, personal contact fields, tower assignment, and submission actions.

**Components:**
- Modal header with title and close icon
- Name input field
- Role / Designation selector (`President`, `Vice President`, `Secretary`, `Facility Manager`, `Security Guard`, `Technician`)
- Contact Phone and Email fields
- Assigned Tower / Department selector
- Action buttons: Add Member and Cancel

**Available Fields:**
- `Full Name`: Text input
- `Role / Designation`: Select dropdown
- `Phone Number`: Tel input
- `Email Address`: Email input
- `Tower / Department`: Select dropdown

**Buttons and Actions:**
- `Add Member` primary button
- `Cancel` dismissal button
- Top-right `X` icon

### Testing Observations
- Dropdown contains all supported association roles.
- Modal closes smoothly and resets input fields.
- Submitting updates the users directory immediately.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 23: Announcements & Notice Board

### Screenshot
![Announcements & Notice Board](./UI_TESTING/screenshots/23-announcements-board.png)

### Screen Description
**Navigation Path:** Sidebar -> `Announcements` (`activeTab: 'announcements'`).

**Purpose:** Digital broadcast and bulletin board for community notices, scheduled power/water maintenance alerts, AGM meetings, and festival announcements.

**UI Description:** Top calendar navigation strip highlighting current date ("Today: Tuesday, 10 November 2026 • 3 notices"), single-word filter controls, search bar, `+ Broadcast New Notice` button, and notice cards with urgency badges.

**Components:**
- Calendar strip with quick day/month selectors and today's notice count
- Search bar with urgency filters
- `+ Broadcast New Notice` primary button
- Notice cards displaying title, date, priority badge (`Urgent`, `Normal`, `High`), target audience, description excerpt, and publisher stamp

**Available Fields:**
- `Search announcements, keywords...`: Search input
- `Urgency Filter`: Dropdown selector
- `Category Filter`: Dropdown selector

**Buttons and Actions:**
- `+ Broadcast New Notice` button (opens Post Announcement modal)
- Notice cards click trigger (opens Announcement Details modal)
- Calendar day navigation pills

### Testing Observations
- Today's date is automatically pre-selected on load.
- Urgency tags use consistent colors (Red for Urgent, Amber for High, Green for General).
- Search filters results instantly without reloading.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 24: Post New Announcement Modal

### Screenshot
![Post New Announcement Modal](./UI_TESTING/screenshots/24-announcement-post-modal.png)

### Screen Description
**Navigation Path:** Announcements Board -> Click `+ Broadcast New Notice` button.

**Purpose:** Content publishing modal for drafting and broadcasting urgent alerts or informational notices to all enclave residents.

**UI Description:** Centered modal popup with title input, broadcast date, urgency level selector, target audience chooser, notice body textarea, and broadcast submit button.

**Components:**
- Modal header with megaphone icon and title
- Announcement Title input field
- Broadcast Date picker
- Urgency radio pills (`Normal`, `High`, `Urgent`)
- Target Audience selector (`All Residents`, `Golden Tower 1`, `Tower 2`, `Tower 3`, `Committee Only`)
- Notice Content textarea
- Action buttons: Broadcast Notice and Cancel

**Available Fields:**
- `Notice Title`: Text input
- `Publish Date`: Date input
- `Urgency`: Radio selector
- `Target Audience`: Select dropdown
- `Detailed Notice Text`: Textarea

**Buttons and Actions:**
- `Broadcast Notice` primary gradient button
- `Cancel` dismissal button
- Top-right close icon (`X`)

### Testing Observations
- Publishing adds notice to top of feed and triggers notification alert.
- Urgency selector alters visual badge preview.
- Input validation prevents broadcasting empty notices.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 25: Announcement Details Modal

### Screenshot
![Announcement Details Modal](./UI_TESTING/screenshots/25-announcement-details-modal.png)

### Screen Description
**Navigation Path:** Announcements Board -> Click on any notice card.

**Purpose:** Full-text notice reader displaying complete broadcast message, official committee attachments, publisher signature, and date stamp.

**UI Description:** Clean reading modal dialog with notice title, priority badge, publisher info, formatted paragraph body text, attachment links, and close action.

**Components:**
- Modal header with notice title and urgency badge
- Metadata bar with Publisher name, role, publication timestamp, and target towers
- Notice body text container
- Attachment download pill (if applicable)
- Close button

**Available Fields:**
- None (Read-only document reader)

**Buttons and Actions:**
- Top-right close icon (`X`)
- `Close` button
- Download / view attachment link

### Testing Observations
- Formats long announcement text with comfortable line spacing and readable font size.
- Priority tag retains theme-independent color.
- Dismisses smoothly upon pressing Escape or clicking backdrop.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 26: Notifications Center Page (Full Screen)

### Screenshot
![Notifications Center Page (Full Screen)](./UI_TESTING/screenshots/26-notifications-center.png)

### Screen Description
**Navigation Path:** Header Notifications Dropdown -> Click `View All Notifications` OR Direct Tab (`activeTab: 'notifications'`).

**Purpose:** Comprehensive notifications hub displaying system alerts, complaint progress milestones, maintenance dues reminders, and committee updates across the entire enclave.

**UI Description:** Full-width container (`width: 100%`) utilizing available screen space, filter tabs (`All (4)`, `Unread (4)`, `Read (0)`), `Mark All as Read` button, and organized notification cards.

**Components:**
- Header with "Notifications Center", subtitle, and `Mark All as Read` button
- Filter tabs: `All`, `Unread`, `Read`
- Notification cards with category icons, title, description, timestamp, `Open Details` navigation link, and `Mark read` button
- Blue unread status dots

**Available Fields:**
- None (Interactive alerts ledger)

**Buttons and Actions:**
- `Mark All as Read` top action button
- Individual card `Mark read` button
- `Open Details ->` link (navigates to relevant record)
- Filter tab buttons

### Testing Observations
- Container expands to full width as requested, eliminating cramped centered margins.
- Marking an item as read immediately updates unread counts in both the header bell badge and the filter tab.
- Clicking Open Details successfully navigates to the associated ticket or resident record.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 27: Community Facilities & Amenities

### Screenshot
![Community Facilities & Amenities](./UI_TESTING/screenshots/27-facilities-overview.png)

### Screen Description
**Navigation Path:** Direct Tab Navigation (`activeTab: 'facilities'`).

**Purpose:** Directory of shared recreational amenities including Clubhouse, Swimming Pool, Gymnasium, Badminton Court, and Tennis Arena with real-time operational status.

**UI Description:** Amenity cards showcasing facility photos, operational status pills (`Available`, `Maintenance`, `Reserved`), opening hours, guest rules, and quick reservation action buttons.

**Components:**
- Facility cards with photo headers and category icons
- Status badges with live status indicators
- Operating hours and guest fee information
- `Book Slot` action button on available facilities
- `Manage Status` committee button for setting maintenance mode

**Available Fields:**
- None (Directory overview)

**Buttons and Actions:**
- `Book Slot` button (navigates to Facility Booking form)
- `Manage Status` button (opens Facility Maintenance modal)
- Facility card detail links

### Testing Observations
- Facility cards visually differentiate between available and under-maintenance amenities.
- Hourly rates and guest caps are clearly presented.
- Clean grid layout adapts smoothly to screen width.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 28: Facility Maintenance Status Modal

### Screenshot
![Facility Maintenance Status Modal](./UI_TESTING/screenshots/28-facility-maintenance-modal.png)

### Screen Description
**Navigation Path:** Facilities Overview -> Click `Manage Status` on any amenity card.

**Purpose:** Administrative control dialog allowing committee members to toggle facility availability and post maintenance downtime reasons.

**UI Description:** Modal dialog displaying amenity name, current status, new status radio toggle (`Available`, `Under Maintenance`, `Closed`), maintenance reason textarea, and save action.

**Components:**
- Modal header with facility name
- Status selector radio buttons
- Maintenance notes / public notice textarea
- Save Status and Cancel buttons

**Available Fields:**
- `Status`: Radio selector
- `Reason / Maintenance Notice`: Textarea input

**Buttons and Actions:**
- `Update Status` primary button
- `Cancel` dismissal button
- Top-right close icon (`X`)

### Testing Observations
- Changing status immediately reflects on the Facility Overview card.
- Maintenance notes are visible to residents attempting reservations.
- Modal handles cancellation without altering existing state.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 29: Facility Slot Reservation Form

### Screenshot
![Facility Slot Reservation Form](./UI_TESTING/screenshots/29-facility-booking-form.png)

### Screen Description
**Navigation Path:** Dashboard -> Quick Action `Book Facility` OR Facilities Overview -> `Book Slot`.

**Purpose:** Interactive booking calendar and time slot reservation engine for reserving community sports facilities and party halls.

**UI Description:** Form layout featuring facility selector, date picker (defaulting to tomorrow), available time slot pills with real-time booked/available states, participants count, and booking submit button.

**Components:**
- Facility selection dropdown
- Date selector
- Available time slots grid with selectable pills
- Booking purpose text input
- Number of participants counter
- `Confirm Reservation` button

**Available Fields:**
- `Select Facility`: Dropdown
- `Booking Date`: Date picker
- `Time Slot`: Slot selection pills
- `Purpose`: Text input
- `Participants`: Number input

**Buttons and Actions:**
- Time slot selection pills
- `Confirm Reservation` primary button
- `View My Bookings` navigation link

### Testing Observations
- Booked time slots are automatically disabled to prevent double bookings.
- Date picker defaults to next available day.
- Successful booking generates confirmation pass.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 30: My Facility Bookings Ledger

### Screenshot
![My Facility Bookings Ledger](./UI_TESTING/screenshots/30-my-bookings-list.png)

### Screen Description
**Navigation Path:** Direct Tab Navigation (`activeTab: 'my-bookings'`) OR Facility Booking -> Click `My Bookings`.

**Purpose:** Resident booking pass ledger and confirmation history tracking all active, upcoming, and past facility reservations.

**UI Description:** Filter tabs (`All`, `Confirmed`, `Cancelled`), reservation cards with facility badge, date, time slot, booking reference ID, and cancellation trigger.

**Components:**
- Status filter tabs
- `+ New Slot Reservation` action button
- Booking pass cards displaying QR placeholder, facility name, booked slot, status pill, and booked-by resident name
- `Cancel Reservation` action button on active passes

**Available Fields:**
- None (Passes ledger)

**Buttons and Actions:**
- `+ New Slot Reservation` button
- Status filter buttons
- `Cancel Reservation` action button

### Testing Observations
- Confirmed bookings display high-contrast green status pills.
- Cancel action prompts for confirmation and updates status pill to red Cancelled.
- Passes render clearly on both light and dark themes.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 31: Finance & Treasury Dashboard

### Screenshot
![Finance & Treasury Dashboard](./UI_TESTING/screenshots/31-finance-dashboard.png)

### Screen Description
**Navigation Path:** Direct Tab Navigation (`activeTab: 'finance'`).

**Purpose:** Comprehensive financial control center presenting association treasury balances, monthly collections, operational expenses, category breakdowns, and historical trends.

**UI Description:** Top financial metric cards (`Total Collections`, `Outstanding Dues`, `Operating Expenses`, `Net Surplus`), expense category distribution cards, and a monthly income vs. expense comparison bar chart.

**Components:**
- Top 4 Financial KPI Cards formatted in INR (`₹`)
- Timeframe selector dropdown (`October 2026`)
- Expense Category breakdown cards (`Electricity / Utilities`, `Lifts AMC`, `Security & Guarding`, `Plumbing`)
- Monthly comparison bar chart with income and expense bars
- Quick links to Maintenance Dues and Transactions Ledger

**Available Fields:**
- `Timeframe`: Dropdown filter

**Buttons and Actions:**
- Timeframe dropdown
- `View Maintenance Dues ->` link
- `View Transactions Ledger ->` link

### Testing Observations
- Financial amounts format accurately in Indian numbering system (`₹ X,XX,XXX`).
- Bar chart bars calculate proportions dynamically.
- Metric cards use clear color accents (Green for income/surplus, Red/Amber for dues/expenses).

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 32: Maintenance Dues & Defaulters Ledger

### Screenshot
![Maintenance Dues & Defaulters Ledger](./UI_TESTING/screenshots/32-maintenance-dues-table.png)

### Screen Description
**Navigation Path:** Finance Dashboard -> `View Maintenance Dues` OR Direct Tab (`activeTab: 'maintenance'`).

**Purpose:** Flat-by-flat maintenance assessment ledger tracking monthly association billing, paid receipts, pending dues, and overdue defaulters.

**UI Description:** Top collections progress bar, status filter pills (`All`, `Paid`, `Pending`, `Overdue`), search input, and comprehensive table of flat billing records with `Record Payment` action buttons.

**Components:**
- Overall collections progress banner (`89.4% Collected`)
- Status filter buttons with record counts
- Search bar
- Maintenance dues data table with columns: `FLAT`, `RESIDENT`, `TOWER`, `PERIOD`, `AMOUNT`, `DUE DATE`, `STATUS`, `ACTION`
- `Record Payment` action buttons on pending/overdue records

**Available Fields:**
- `Search flat or resident...`: Search input
- Status filter pills

**Buttons and Actions:**
- Status filter pills
- `Record Payment` button (opens payment modal)
- Pagination controls

### Testing Observations
- Defaulter rows highlight with amber and red status pills for rapid auditing.
- Collections progress bar updates as payments are recorded.
- Flat numbers link directly to resident profiles.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 33: Record Maintenance Payment Modal

### Screenshot
![Record Maintenance Payment Modal](./UI_TESTING/screenshots/33-maintenance-record-payment-modal.png)

### Screen Description
**Navigation Path:** Maintenance Dues -> Click `Record Payment` on any unpaid flat row.

**Purpose:** Cashier and treasurer payment receipting modal for logging maintenance collections, payment instruments, and generating official payment receipts.

**UI Description:** Modal dialog displaying resident name, flat number, outstanding dues balance, payment amount input, payment mode radio selector, reference number, and receipt generation button.

**Components:**
- Modal header with flat number and resident name
- Outstanding dues summary banner
- Payment amount input field (pre-filled with outstanding balance)
- Payment Mode selector (`UPI / QR`, `Net Banking / NEFT`, `Cheque / DD`, `Cash`)
- Transaction Reference / UTR input field
- Action buttons: Generate Receipt & Record Payment, Cancel

**Available Fields:**
- `Amount Paid (₹)`: Number input
- `Payment Mode`: Select / Radio
- `Transaction Ref / Cheque No`: Text input

**Buttons and Actions:**
- `Record Payment & Generate Receipt` primary button
- `Cancel` dismissal button
- Top-right close icon (`X`)

### Testing Observations
- Pre-fills exact outstanding balance for error-free receipting.
- Validates payment instrument details.
- Updates flat status from Pending to Paid immediately upon submission.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 34: Financial Transactions Ledger

### Screenshot
![Financial Transactions Ledger](./UI_TESTING/screenshots/34-transactions-ledger.png)

### Screen Description
**Navigation Path:** Finance Dashboard -> `View Transactions Ledger` OR Direct Tab (`activeTab: 'transactions'`).

**Purpose:** Immutable general ledger and cashbook tracking all association inflows (maintenance dues, hall rentals) and outflows (vendor payouts, utility bills, repairs).

**UI Description:** Top transaction summary pills, type filter tabs (`All`, `Income`, `Expense`), search bar, `+ Record Transaction` button, and an accounting journal table with reference IDs.

**Components:**
- Total volume and net balance indicators
- Type filter tabs (`All`, `Income`, `Expense`)
- Search bar with date filter
- `+ Record Transaction` button
- General Ledger table with columns: `TXN ID`, `DATE`, `DESCRIPTION`, `CATEGORY`, `TYPE`, `AMOUNT (₹)`, `METHOD`, `REF NO`
- Green positive values for Income, Red negative values for Expenses

**Available Fields:**
- `Search transactions, ref, description...`: Search input
- `Type Filter`: Tab pills

**Buttons and Actions:**
- `+ Record Transaction` button (opens voucher entry modal)
- Export CSV / Statement download button
- Type filter tabs

### Testing Observations
- Income and Expense entries are cleanly color-differentiated.
- Search indexes transaction references, vendor names, and category tags.
- Table columns align numeric currencies to the right for financial readability.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 35: Record New Transaction Modal

### Screenshot
![Record New Transaction Modal](./UI_TESTING/screenshots/35-transactions-add-modal.png)

### Screen Description
**Navigation Path:** Transactions Ledger -> Click `+ Record Transaction` button.

**Purpose:** Expense voucher and income entry modal allowing treasury officers to record vendor payments or miscellaneous association revenues.

**UI Description:** Centered modal popup with transaction type toggle (`Expense` vs `Income`), category dropdown, amount input, payment method selector, date picker, reference field, and save button.

**Components:**
- Modal header with receipt icon and title
- Transaction Type selector (`Expense` / `Income`)
- Category selector dropdown
- Amount in INR (`₹`) input field
- Payment Method dropdown (`Direct Bank Transfer`, `Cheque`, `UPI`, `Cash`)
- Bank Reference / Invoice Number input
- Save Transaction and Cancel buttons

**Available Fields:**
- `Transaction Type`: Radio / Select
- `Category`: Dropdown
- `Amount (₹)`: Number input
- `Description`: Text input
- `Payment Method`: Dropdown
- `Reference / Invoice Number`: Text input
- `Date`: Date picker

**Buttons and Actions:**
- `Save Entry` primary button
- `Cancel` dismissal button
- Top-right close icon (`X`)

### Testing Observations
- Category dropdown options dynamically update based on whether Expense or Income is selected.
- Numeric amount field enforces positive currency values.
- Entries immediately appear at the top of the ledger upon saving.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 36: User Profile & Association Membership

### Screenshot
![User Profile & Association Membership](./UI_TESTING/screenshots/36-user-profile.png)

### Screen Description
**Navigation Path:** Top Navigation Bar -> Click User Profile Section OR Sidebar -> Click Profile Card (`activeTab: 'profile'`).

**Purpose:** Account management and identity card presenting the logged-in administrator's credentials, flat ownership, official committee tenure, and contact details.

**UI Description:** Profile overview card with avatar initial badge, full name ("Sujana"), role pill ("ADMIN / President"), verified contact details, flat assignment ("Golden Tower 1 • GT1-801"), and role switching shortcuts.

**Components:**
- Profile Header card with avatar badge and administrative role badge
- Identity cards: Email, Contact Phone, Assigned Flat, Parking Slot
- Committee Tenure & Portfolio card
- Role switcher quick-action buttons (`Switch to President`, `Switch to Vice President`)
- Activity log of recent administrative actions

**Available Fields:**
- None (Identity dossier)

**Buttons and Actions:**
- Role switching buttons
- Edit Profile trigger
- Contact link triggers

### Testing Observations
- Reflects logged-in identity accurately.
- Switching role updates permissions and sidebar counters seamlessly.
- Responsive container uses clean cards matching portal styling.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 37: System Settings & Portal Configuration

### Screenshot
![System Settings & Portal Configuration](./UI_TESTING/screenshots/37-settings-page.png)

### Screen Description
**Navigation Path:** Direct Tab Navigation (`activeTab: 'settings'`).

**Purpose:** Application configuration center for setting theme preferences, notification dispatch channels, alert sounds, data caching, and system maintenance.

**UI Description:** Categorized configuration cards covering Appearance & Theme, Notification Channels, System Security, and Data Maintenance with interactive toggle switches.

**Components:**
- Card 1: `Appearance & Theme` (Light Mode / Dark Mode toggle buttons)
- Card 2: `Notification Channels` (Email Alerts toggle, SMS Alerts toggle, In-App Audio chime toggle)
- Card 3: `System Security & Sessions` (Session timeout selector, two-factor authentication toggle)
- Card 4: `Data Maintenance & Caching` (Reset Demo Data button with confirmation prompt)

**Available Fields:**
- Notification channel toggle switches
- Session timeout dropdown

**Buttons and Actions:**
- `Light Mode` / `Dark Mode` theme selector buttons
- Notification toggle switches
- `Reset Demo Data` maintenance button

### Testing Observations
- Theme switcher updates the entire portal theme instantly.
- Toggle switches render with smooth sliding animations.
- Reset data button requires confirmation to prevent accidental loss of test records.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Screen 38: Dashboard Overview (Dark Mode Consistency Review)

### Screenshot
![Dashboard Overview (Dark Mode Consistency Review)](./UI_TESTING/screenshots/38-dashboard-dark-mode.png)

### Screen Description
**Navigation Path:** Top Navigation Bar -> Click Theme Toggle Button (`data-theme='dark'`).

**Purpose:** Visual quality verification of the complete dark theme implementation across all surfaces, cards, tables, typography, and contrast boundaries.

**UI Description:** High-contrast dark navy and black visual surfaces (`--card-bg: #0F172A`, `--bg-page: #0B1120`), pure white primary headers (`#FFFFFF`), muted secondary text (`#94A3B8`), subtle borders (`rgba(255, 255, 255, 0.08)`), and fully preserved semantic status colors (Green for Approved, Amber for Pending, Red for Urgent).

**Components:**
- Dark Header with yellow Sun toggle icon
- Dark Sidebar with active blue nav item
- 5 Compact Dark Metric Cards with vibrant slim left border accents
- Dark container cards for Resolution Status donut chart and Complaints by Category bar chart
- Dark complaint work order cards with crisp white titles and preserved category badges

**Available Fields:**
- Same interactive filters as Light Mode Dashboard

**Buttons and Actions:**
- Sun theme toggle button (switches back to Light Mode)
- All card and navigation click triggers

### Testing Observations
- Cards no longer stay white in dark mode; all surfaces adopt the consistent dark theme background.
- Primary text across titles, card numbers, and tables is rendered in clean high-contrast white.
- Semantic category, priority, and status badge colors (Green, Orange, Red, Blue) remain unchanged.
- Transitions between light and dark mode execute instantly without page reloading.

### Manual UI Review

**Rate Point:** 

**Changed To:**
 
[Enter the changes you want here]

**Additional Comments:**

[Enter comments here]

**Priority:** 

**Status:** Not Reviewed

---

## Additional Summary

### Testing & Discovery Metrics
- **Total number of screens discovered:** 38 unique UI screens, modals, validation states, and theme variations.
- **Total screenshots captured:** 38 high-resolution PNG screenshots saved in `UI_TESTING/screenshots/`.
- **Total interactive components tested:** 95+ (including buttons, dropdowns, modal overlays, stepper trackers, forms, tabs, filters, charts, and theme switches).
- **Screens with runtime errors:** 0 (all 38 screens loaded cleanly without script errors or unhandled exceptions).
- **Screens requiring UI review/improvements:** Documented in this report with empty `Rate Point` and `Changed To` fields ready for your manual rating.
- **Screens not accessible:** 0 (all screens and sub-modals were accessible and exercised).

### Overall Testing Observations
1. **Theme Consistency**: Dark mode and light mode now switch cleanly across all cards, content panels, tables, and dialogs. All primary typography switches to white in dark mode, while category and priority badge colors remain intact.
2. **Branding & Top Bar**: The duplicate Bee Property logo was removed from the top navigation bar, leaving the logo exclusively in the left sidebar. Top page titles have a larger, medium-weight font style.
3. **Notification System**: The notification bell icon is placed in the top navigation bar between the theme toggle and the user profile, opening a clean notification panel. The full-screen Notifications Center has been expanded to full screen width.
4. **Card Proportions**: The top metric cards on the Agencies page now match the sleek, compact horizontal layout and slim left borders of the Dashboard cards.
5. **Complaints Hierarchy**: Complaint cards present a balanced hierarchy with category, priority, status badges, tower location, and details links.

