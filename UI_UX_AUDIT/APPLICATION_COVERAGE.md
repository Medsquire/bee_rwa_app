# Application Coverage & Traceability Matrix

Comprehensive inventory of all functional modules, pages, subpages, dialogs, drawers, forms, tables, charts, responsive states, and role-based contexts evaluated during the Bee Property RWA Portal UI/UX audit.

---

## 1. Global Navigation & Layout Shell

| Component / Area | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Branding Sidebar** | Left sticky sidebar (`260px`) with Bee Property website logo, brand header, navigation menu items, badge counters, user card, and logout button | Desktop, Tablet, Mobile | `04-dashboard.png`, `42-dashboard-tablet-768px.png`, `40-dashboard-mobile-390px.png` |
| **Top Navigation Bar** | Header displaying current page title (medium weight, larger font), Light/Dark mode toggle, Notification Bell with live unread badge, and Admin user profile pill | Light & Dark Mode | `04-dashboard.png`, `05-header-notifications-dropdown.png`, `38-dashboard-dark-mode.png` |
| **Notification Drawer** | Floating dropdown anchored beneath the bell icon with category badges, relative timestamps, unread markers, and direct record navigation links | Active Open State | `05-header-notifications-dropdown.png` |
| **Theme System** | Global theme controller applying CSS custom properties (`--bg-page`, `--card-bg`, `--text-primary`, `--border-color`) immediately across all surfaces | Light vs Dark | `04-dashboard.png`, `38-dashboard-dark-mode.png` |
| **Toast Feedback** | Floating bottom-right animated toast notification with semantic status icons (`CheckCircle2`, `AlertCircle`, `Info`) | Success Toast | `04-dashboard.png` |

---

## 2. Authentication & Onboarding Module

| Screen / Feature | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Login Gateway** | Split-screen portal featuring aerial evening architectural photo and dark glassmorphism card | Default Empty | `01-login.png` |
| **Login Error Feedback** | Inline amber/red alert banner displayed upon empty or invalid credential submission | Validation Error | `02-login-validation.png` |
| **Password Recovery** | Centered modal dialog for requesting password reset instructions to registered email | Active Modal | `03-login-forgot-password-modal.png` |
| **Mobile Login** | Responsive viewport (390px) where background photo hides cleanly, giving 100% focus to login card | Mobile 390px | `39-login-mobile-390px.png` |
| **Resident Registration** | Public / Resident onboarding form with tower, floor, flat selectors, document uploads, and agreement | Default Form | `09-resident-registration-form.png` |
| **Registration Validation** | Field-level error highlights on delinquent inputs with specific contextual warning captions | Error State | `10-resident-registration-validation.png` |

---

## 3. Executive Dashboard & Governance

| Screen / Feature | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Executive Overview** | Central dashboard with 5 slim-border metric cards, resolution donut chart, category bar chart, and recent tickets | Light Theme | `04-dashboard.png` |
| **Dark Theme Dashboard** | High-contrast dark navy surfaces with crisp white typography and preserved semantic badge colors | Dark Theme | `38-dashboard-dark-mode.png` |
| **Large Display Dashboard** | Full HD (1920x1080) desktop layout testing horizontal expansion, card balancing, and typography | Desktop 1920px | `43-dashboard-desktop-1920px.png` |
| **Tablet Dashboard** | 768px portrait tablet viewport evaluating grid column wrapping and card alignment | Tablet 768px | `42-dashboard-tablet-768px.png` |
| **Mobile Dashboard** | 390px mobile viewport evaluating sidebar behavior, metric card stacking, and content width | Mobile 390px | `40-dashboard-mobile-390px.png` |
| **User Profile Dossier** | Executive identity card with avatar initials, role badge, apartment assignment, and role switcher | View & Switcher | `36-user-profile.png` |
| **System Settings** | Association preferences: Light/Dark mode, Email/SMS/Sound notification toggles, and data reset | Active Form | `37-settings-page.png` |

---

## 4. Resident Management & Approvals Module

| Screen / Feature | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Residence Grid View** | Tower & Floor-wise hierarchical view with occupancy stats, floor level selector, and unit rows | Active Grid | `06-residence-directory-grid.png` |
| **Residence List View** | Flat-by-flat tabular directory with resident names, types, contact numbers, and parking slot numbers | Tabular List | `07-residence-directory-list.png` |
| **Resident Profile Modal** | Detailed popup dossier with contact details, parking allocation, tower level, and KYC stamp | Active Modal | `08-resident-details-modal.png` |
| **Approvals Queue** | Governance queue for verifying new resident ownership and tenancy applications with counts | Pending Queue | `11-registration-approvals.png` |
| **Application Audit Modal** | Modal dialog displaying uploaded title deeds / lease agreements, KYC proof, and audit notes | Active Modal | `12-registration-approval-modal.png` |

---

## 5. Maintenance & Complaint Management Module

| Screen / Feature | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Complaints Board** | Work orders console with 4 tower/common scope cards, single-word category pills, and ticket table | Default Board | `13-complaints-list.png` |
| **Complaint Action Modal** | Full ticket details, verified photo evidence box, problem description, location mapping, and dispatch | Active Modal | `14-complaint-details-modal.png` |
| **Live SLA Stepper** | Visual 5-step lifecycle progress stepper from submission to closure with guaranteed response SLA | Stepper Modal | `15-complaint-tracking-modal.png` |
| **Log Ticket Form** | Defect submission form with severity radio cards, tower/area picker, and photo uploader | Default Form | `16-submit-complaint-form.png` |
| **Ticket Form Validation** | Field validation alerts on missing title, location, and short description (<15 chars) | Error State | `17-submit-complaint-validation.png` |
| **Mobile Complaints** | Mobile 390px viewport testing table horizontal scroll and action button accessibility | Mobile 390px | `41-complaints-mobile-390px.png` |

---

## 6. Facility Management, Vendors & Staff Module

| Screen / Feature | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Property Monitoring** | Building infrastructure dashboard: 3 Towers specifications, reservoir capacity, and leadership contacts | Default View | `18-property-monitoring.png` |
| **Agencies Directory** | Vendor contractor cards with compact top metric cards matching Dashboard dimensions | Directory View | `19-agencies-directory.png` |
| **Agency Services Modal** | Scope of work checklist, staff count, field lead contact, and Active/Inactive status toggle | Active Modal | `20-agency-services-modal.png` |
| **Users / Staff Directory** | Council leaders, facility staff, security guards, and technician role-filtered directory | Role Tabs | `21-users-directory.png` |
| **Add Member Modal** | Popup dialog for adding new committee representatives, security guards, or technicians | Active Modal | `22-users-add-modal.png` |
| **Facilities Catalog** | Shared amenities directory (Clubhouse, Pool, Gym, Courts) with operating hours and rules | Catalog View | `27-facilities-overview.png` |
| **Facility Status Modal** | Maintenance mode toggle with public downtime reason broadcast textarea | Active Modal | `28-facility-maintenance-modal.png` |
| **Slot Booking Form** | Calendar date selector, available slot pills (booked slots disabled), and participant counter | Booking Form | `29-facility-booking-form.png` |
| **My Bookings Ledger** | Confirmed reservation passes with QR code placeholder and cancellation action | Active Passes | `30-my-bookings-list.png` |

---

## 7. Community Communication & Financials Module

| Screen / Feature | Description | State Evaluated | Screenshot Reference |
|---|---|---|---|
| **Announcements Board** | Bulletin board with calendar date strip, today auto-selection, urgency badges, and search | Active Feed | `23-announcements-board.png` |
| **Broadcast Notice Modal** | Notice composer with broadcast date, urgency level, target tower selector, and body textarea | Active Modal | `24-announcement-post-modal.png` |
| **Notice Details Modal** | Full-text bulletin modal with formatted paragraphs, publisher stamp, and attachment links | Reading Modal | `25-announcement-details-modal.png` |
| **Notifications Center** | Full-width alerts hub with All, Unread, Read filter tabs and inline "Mark read" buttons | Full Screen | `26-notifications-center.png` |
| **Finance Dashboard** | Treasury dashboard: INR collections, expenses, surplus, category breakdown cards, and bar chart | Financial View | `31-finance-dashboard.png` |
| **Maintenance Dues Table** | Flat-by-flat billing ledger, collection percentage bar, overdue defaulter highlights, and cashiering | Tabular Ledger | `32-maintenance-dues-table.png` |
| **Record Payment Modal** | Cashiering popup with pre-filled outstanding dues, payment mode selector, and receipt generator | Active Modal | `33-maintenance-record-payment-modal.png` |
| **Transactions Ledger** | General accounting journal tracking receipts, vendor vouchers, reference IDs, and export options | Journal Table | `34-transactions-ledger.png` |
| **Add Transaction Modal** | Expense voucher and income entry modal with category selector and bank reference input | Active Modal | `35-transactions-add-modal.png` |

---

## 8. Summary of Coverage

- **Total Screens / Unique Views Discovered:** 43
- **Total Screenshots Captured & Linked:** 43
- **Total Functional Modules Inspected:** 8 modules covering 100% of application capabilities
- **Total Interactive Components Tested:** 95+ (buttons, inputs, selects, radios, checkboxes, modals, drawers, tabs, steppers, date pickers, theme toggles, and charts)
- **Blocked / Inaccessible Screens:** 0 (all screens and states were successfully exercised)

