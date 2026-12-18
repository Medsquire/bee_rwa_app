# BEE RWA Portal — End-to-End Backend API Call Flow Reference

This document maps every backend API call in `rwa_bee_application` from the **Starting File (UI / Entry)** → **Next File (`RwaContext` / Helper)** → **Next File (`rwaApi.js` Transport)** → **Target Backend Controller / Route** with exact **starting and ending line numbers (`Lstart–Lend`)**.

---

## 1. Environment Configuration & Two-Backend Architecture

| Layer | File | Line Start–End | Role & Active Targets |
| --- | --- | --- | --- |
| Env Config (`.env`) | `rwa_bee_application/.env` | `L1–L21` | Sets `VITE_WEB_APIS` (`http://bpm.runasp.net/` / `http://localhost:5286`) and `VITE_REST_APIS` (`https://bpm-backend-80wo.onrender.com` / `http://localhost:5000`) |
| Base URL Resolution | `rwa_bee_application/src/services/rwaApi.js` | `L7–L18` | Reads `REST_API_BASE` (`L7–L12`) and `WEB_API_BASE` (`L14–L18`) |
| App Entry | `rwa_bee_application/src/main.jsx` | `L1–L10` | Renders `<App />` |
| Root Shell & Routing | `rwa_bee_application/src/App.jsx` | `L44–L160` | Mounts `<LoginPage />` when unauthenticated (`L117–L134`) or `<Sidebar />` + `<Header />` + active page (`L54–L114`) |
| Node REST Entry | `bee_backend_server_1/src/app.js` | `L8–L90` | Configures CORS (`L25–L32`), mounts V1 router at `API_PREFIX` (`/api/v1`) (`L85`) |
| Node V1 Router Hub | `bee_backend_server_1/src/routes/v1/index.routes.js` | `L1–L27` | Mounts `/auth`, `/integrations`, `/service-requests`, `/agency`, `/work-orders`, `/technician`, `/gate-passes`, `/security`, `/push`, `/health` (`L15–L24`) |

### Transport Layer Flow (`rwaApi.js`)

| Responsibility | File | Line Start–End | Behavior |
| --- | --- | --- | --- |
| LocalStorage Token Helpers | `src/services/rwaApi.js` | `L31–L66` | `getAccessToken` (`L36–L38`), `getRefreshToken` (`L39–L41`), `setTokens` (`L42–L47`), `clearTokens` (`L48–L54`), `getStoredUser` / `setStoredUser` (`L55–L66`) |
| 401 Token Refresh | `src/services/rwaApi.js` | `L71–L100` | `attemptRefresh()` calls `POST ${REST_API_BASE}/api/v1/auth/refresh` (`L81–L85`), saves new token (`L89`), or fires `bee:auth-expired` (`L93`) |
| HTTP 201 Toast Event | `src/services/rwaApi.js` | `L104–L131` | `notifyCreated201()` dispatches `bee:created-201` (`L126–L130`) handled in `RwaContext.jsx` (`L148–L155`) |
| Node REST Fetcher | `src/services/rwaApi.js` | `L133–L193` | `restFetch(path, options)` attaches `x-client-id`, `x-client-secret`, `x-user-role`, `Authorization: Bearer` (`L139–L154`), dedupes GETs (`L157–L160`, `L188–L191`), retries once on 401 (`L169–L172`) |
| .NET SQL Web API Fetcher | `src/services/rwaApi.js` | `L195–L244` | `webFetch(path, options)` attaches `Authorization: Bearer` (`L202–L205`), dedupes concurrent GETs (`L213–L216`, `L239–L242`) |

---

## 2. Authentication & Profile Flows

| Action | Starting File (Line) | Next File: Context (Line) | Next File: `rwaApi.js` (Line) | HTTP & Endpoint | Backend Controller / Route (Line) |
| --- | --- | --- | --- | --- | --- |
| Sign In (Email or 10-digit Phone) | `src/pages/LoginPage.jsx` (`L34–L61`) | `src/context/RwaContext.jsx` `login` (`L669–L685`) | `rwaApi.login` (`L260–L280`) → `webFetch` (`L195–L244`) | `POST /api/Auth/login` (`WEB_API`) | `beeproperties.admin.webapi/Controllers/AuthController.cs` `L15` |
| Auto Token Refresh (on 401) | Any `restFetch` call (`L169–L172`) | — | `attemptRefresh` (`L71–L100`) | `POST /api/v1/auth/refresh` (`REST_API`) | `bee_backend_server_1/src/routes/v1/auth.routes.js` `L13` → `auth.controller.js` `L10` |
| Sign Out (Logout) | `src/components/Sidebar.jsx` (`L304–L333`) | `src/context/RwaContext.jsx` `logout` (`L687–L695`) | `rwaApi.logout` (`L295–L301`) → `restFetch` (`L133–L193`) | `POST /api/v1/auth/logout` (`REST_API`) | `bee_backend_server_1/src/routes/v1/auth.routes.js` `L14` → `auth.controller.js` `L21` |
| Change Password | `src/pages/UserProfile.jsx` (`L29–L57`) | *(Direct `rwaApi` call at `L46`)* | `rwaApi.changePassword` (`L287–L293`) → `webFetch` (`L195–L244`) | `POST /api/Auth/change-password` (`WEB_API`) | `beeproperties.admin.webapi/Controllers/AuthController.cs` `L87` |
| Session Expired Reset | `src/services/rwaApi.js` (`L76`, `L93`) | `src/context/RwaContext.jsx` `useEffect` (`L659–L666`) | `clearTokens()` (`L48–L54`) | Browser `bee:auth-expired` event | Frontend auth reset |

---

## 3. Initial App Hydration & 12s Polling (`RwaContext.loadLiveData`)

Triggered automatically on authentication and every `12000ms` while the tab is visible (`RwaContext.jsx` `L645–L656`), inside `loadLiveData` (`RwaContext.jsx` `L176–L643`) via `Promise.allSettled` (`L181–L219`):

| Hydrated Dataset | Starting Trigger (Line) | Context Call (`RwaContext.jsx` Line) | `rwaApi.js` Method (Line) | HTTP & Endpoint | Backend Controller / Route (Line) |
| --- | --- | --- | --- | --- | --- |
| Properties List | `RwaContext.jsx` (`L647`, `L650`) | `L201` → `L222–L235` | `getProperties` (`L430–L435`) | `GET /api/Property` | `PropertyController.cs` `L15` |
| Tower / Floor / Flat Hierarchy (per property) | `RwaContext.jsx` (`L231–L233`) | `fetchPropertyBlocksMap` (`propertyHierarchy.js` `L45–L63`) | `getPropertyBlocks` (`L463–L467`) | `GET /api/Property/{id}/blocks` | `PropertyController.cs` `L112` |
| Service Requests (10/page loop) | `RwaContext.jsx` (`L647`, `L650`) | `L202` → `L290–L368` | `getServiceRequests(1, 10)` (`L304–L321`) | `GET /api/v1/service-requests?page={p}&limit=10` | `service-request.routes.js` `L18` → `service-request.controller.js` `L42` |
| SQL Maintenance Tickets (10/page loop) | `RwaContext.jsx` (`L647`, `L650`) | `L203` → `L281–L411` | `getMaintenanceRequests({ page: 1, pageSize: 10 })` (`L402–L419`) | `GET /api/Maintenance?page={p}&pageSize=10` | `MaintenanceController.cs` `L15` |
| Agencies Directory | `RwaContext.jsx` (`L647`, `L650`) | `L204` → `L416–L430` | `getAgencies` (`L469–L474`) | `GET /api/Agency` | `AgencyController.cs` `L19` |
| Agency Full Detail (services, personnel) | `RwaContext.jsx` (`L419–L427`) | `agenciesRes.value.map(...)` | `getAgencyById` (`L476–L479`) | `GET /api/Agency/{id}` | `AgencyController.cs` `L48` |
| Dashboard KPI Metrics | `RwaContext.jsx` (`L647`, `L650`) | `L205` → `L442–L444` | `getDashboardMetrics` (`L488–L491`) | `GET /api/Dashboard/metrics` | `DashboardController.cs` `L13` |
| Residents & Flat ID Mapping | `RwaContext.jsx` (`L647`, `L650`) | `L206` → `L237–L248`, `L446–L481` | `getResidents` (`L493–L500`) | `GET /api/Property/residents` | `PortalController.cs` `L150` |
| Community Amenities | `RwaContext.jsx` (`L647`, `L650`) | `L207` → `L482–L484` | `getFacilities` (`L502–L507`) | `GET /api/Community/amenities` | `PortalController.cs` `L21` |
| Amenity / Event Bookings | `RwaContext.jsx` (`L647`, `L650`) | `L208` → `L485–L487` | `getBookings` (`L509–L514`) | `GET /api/Community/bookings` | `PortalController.cs` `L28` |
| Community Announcements (incl. Scheduled/Draft) | `RwaContext.jsx` (`L647`, `L650`) | `L209` → `L488–L490` | `getAnnouncements(..., { includeUnpublished: true })` (`L526–L534`) | `GET /api/Community/announcements?includeUnpublished=true` | `PortalController.cs` `L60` |
| RWA Notifications | `RwaContext.jsx` (`L647`, `L650`) | `L210` → `L491–L493` | `getNotifications` (`L556–L561`) | `GET /api/Auth/notifications?targetPortal=RWA` | `PortalController.cs` `L126` |
| Maintenance Dues & Paid Transactions | `RwaContext.jsx` (`L647`, `L650`) | `L211` → `L494–L506` | `getMaintenanceDues` (`L568–L575`) | `GET /api/Property/dues` | `PortalController.cs` `L325` |
| Finance Summary | `RwaContext.jsx` (`L647`, `L650`) | `L212` → `L507–L509` | `getFinanceSummary` (`L577–L583`) | `GET /api/Property/finance-summary` | `PortalController.cs` `L333` |
| Resident Registration Requests | `RwaContext.jsx` (`L647`, `L650`) | `L213` → `L510–L512` | `getRegistrationRequests` (`L590–L597`) | `GET /api/Property/registrations` | `PortalController.cs` `L367` |
| Flat Tenancies | `RwaContext.jsx` (`L647`, `L650`) | `L214` → `L513–L515` | `getFlatTenancies` (`L612–L622`) | `GET /api/Property/tenancies` | `PortalController.cs` `L177` |
| Agency Governance Members | `RwaContext.jsx` (`L647`, `L650`) | `L215` | `getGovernanceMembers` (`L629–L636`) | `GET /api/Agency/governance` | `PortalController.cs` `L401` |
| Portal Users | `RwaContext.jsx` (`L647`, `L650`) | `L216` → `L607–L621` | `getPortalUsers` (`L648–L652`) | `GET /api/Portal/users` | `PortalController.cs` `L425` |
| Service Categories (SQL Master) | `RwaContext.jsx` (`L647`, `L650`) | `L217` → `L431–L437` | `getServiceCategories` (`L654–L659`) | `GET /api/Settings/categories?status=Active` | `SettingsController.cs` `L15` |
| Issue Categories & Subcategories (SQL Master) | `RwaContext.jsx` (`L647`, `L650`) | `L218` → `L439–L441` | `getIssueCategories('Active')` (`L661–L666`) | `GET /api/Settings/issue-categories?status=Active` | `SettingsController.cs` `L28` |
| RWA Committee Hierarchy (per property) | `RwaContext.jsx` (`L538–L604`) | `propsRes.value.map(...)` | `getPropertyRwa` (`L442–L445`) | `GET /api/Property/{propertyId}/rwa` | `PropertyController.cs` `L319` |

---

## 4. Services / Service Request & Complaint Module

| User Action | Starting File (Line Start–End) | Next File: Context / Helper (Line) | Next File: `rwaApi.js` (Line) | HTTP & Endpoint | Backend Controller / Route (Line) |
| --- | --- | --- | --- | --- | --- |
| Fetch RWA Issue Categories (Fallback) | `src/pages/SubmitComplaint.jsx` (`L16–L28`) | — | `rwaApi.getIssueCategories('Active')` (`L661–L666`) | `GET /api/Settings/issue-categories?status=Active` | `SettingsController.cs` `L28` |
| Fetch Apartment Towers / Blocks | `src/pages/SubmitComplaint.jsx` (`L66–L115`) | `isBlockAccessible` (`propertyHierarchy.js` `L235–L247`) | `rwaApi.getPropertyBlocks(matchedApt.id)` (`L463–L467`) | `GET /api/Property/{propertyId}/blocks` | `PropertyController.cs` `L112` |
| Upload Service Request Attachments | `src/pages/SubmitComplaint.jsx` (`L224–L247`) | — | `rwaApi.uploadFile(item.file)` (`L669–L681`) | `POST /api/Upload` (`multipart/form-data`) | `UploadController.cs` `L49` |
| Create Service Request (`Raise Service Request`) | `src/pages/SubmitComplaint.jsx` (`L213–L288`, submit `L255`) | `src/context/RwaContext.jsx` `addComplaint` (`L698–L708`) | `rwaApi.createComplaint` (`L328–L365`) → `restFetch` (`L133–L193`) | `POST /api/v1/integrations/rwa/complaints` *(with `Idempotency-Key`)* | `integration.routes.js` `L39–L45` → `integration.controller.js` `L30` |
| View Services List (10/page UI + KPIs) | `src/pages/ComplaintList.jsx` (`L45–L906`) | `filterComplaintsByScope` (`propertyHierarchy.js` `L294–L320`) | Uses hydrated `complaints` from `loadLiveData` (`L202–L203`) | `GET /api/v1/service-requests?page={p}&limit=10` & `GET /api/Maintenance?page={p}&pageSize=10` | `service-request.routes.js` `L18` & `MaintenanceController.cs` `L15` |
| Approve Resident Common Area Request | `src/pages/ComplaintDetailsModal.jsx` (`L759–L765`) | `RwaContext.jsx` `updateComplaintStatus` (`L716–L717`) | `rwaApi.approveServiceRequest` (`L374–L379`) | `POST /api/v1/service-requests/{id}/approve` | `service-request.routes.js` `L51–L55` → `service-request.controller.js` `L119` |
| Reject Resident Common Area Request | `src/pages/ComplaintDetailsModal.jsx` (`L767–L772`) | `RwaContext.jsx` `updateComplaintStatus` (`L718–L719`) | `rwaApi.rejectServiceRequest` (`L381–L386`) | `POST /api/v1/service-requests/{id}/reject` | `service-request.routes.js` `L57–L61` → `service-request.controller.js` `L124` |
| Assign / Dispatch Complaint | `src/pages/ComplaintDetailsModal.jsx` (`L733–L742`) | `RwaContext.jsx` `updateComplaintStatus` (`L716–L717`) | `rwaApi.approveServiceRequest` (`L374–L379`) | `POST /api/v1/service-requests/{id}/approve` | `service-request.routes.js` `L51–L55` → `service-request.controller.js` `L119` |
| Resolve Service Request | `src/pages/ComplaintDetailsModal.jsx` (`L718–L727`) | `RwaContext.jsx` `updateComplaintStatus` (`L720–L721`) | `rwaApi.resolveServiceRequest` (`L367–L372`) | `POST /api/v1/service-requests/{id}/resolve` | `service-request.routes.js` `L78–L82` → `service-request.controller.js` `L139` |
| Reopen Service Request & Sync SQL Maintenance | `src/pages/ComplaintDetailsModal.jsx` (`L1462–L1471`) | `RwaContext.jsx` `updateComplaintStatus` (`L722–L728`) | `reopenServiceRequest` (`L395–L400`) + `updateMaintenanceStatus` (`L421–L427`) | `POST /api/v1/service-requests/{id}/reopen` & `PATCH /api/Maintenance/{id}/status` | `service-request.routes.js` `L90–L94` & `MaintenanceController.cs` `L103` |
| Verify, Close & Notify Resident | `src/pages/ComplaintDetailsModal.jsx` (`L1451–L1461`) | `RwaContext.jsx` `updateComplaintStatus` (`L729–L745`) | `closeServiceRequest` (`L388–L393`) + `updateMaintenanceStatus` (`L421–L427`) + `createNotification` (`L563–L566`) | `POST /api/v1/service-requests/{id}/close`, `PATCH /api/Maintenance/{id}/status`, `POST /api/Auth/notifications` | `service-request.routes.js` `L84–L88`, `MaintenanceController.cs` `L103`, `PortalController.cs` `L133` |

---

## 5. Residence & Resident Registration Module

| User Action | Starting File (Line Start–End) | Next File: Context / Helper (Line) | Next File: `rwaApi.js` (Line) | HTTP & Endpoint | Backend Controller / Route (Line) |
| --- | --- | --- | --- | --- | --- |
| Hydrate Missing Blocks (Directory View) | `src/pages/ResidentDirectory.jsx` (`L123–L135`) | `fetchPropertyBlocksMap` (`propertyHierarchy.js` `L45–L63`) | `rwaApi.getPropertyBlocks` (`L463–L467`) | `GET /api/Property/{propertyId}/blocks` | `PropertyController.cs` `L112` |
| Hydrate Missing Blocks (Add Resident Form) | `src/pages/ResidentRegistration.jsx` (`L64–L76`) | `fetchPropertyBlocksMap` (`propertyHierarchy.js` `L45–L63`) | `rwaApi.getPropertyBlocks` (`L463–L467`) | `GET /api/Property/{propertyId}/blocks` | `PropertyController.cs` `L112` |
| Submit New Resident Registration | `src/pages/ResidentRegistration.jsx` (`L211–L239`, call `L224`) | `RwaContext.jsx` `addRegistrationRequest` (`L825–L844`) | `rwaApi.createRegistrationRequest` (`L599–L605`) | `POST /api/Property/{propertyId}/registrations` | `PortalController.cs` `L376` (or `L375`) |

---

## 6. Users / RWA Hierarchy Module (`EmployeeDirectory.jsx` / `usersDirectory.jsx`)

| User Action | Starting File (Line Start–End) | Next File: Context / Helper (Line) | Next File: `rwaApi.js` (Line) | HTTP & Endpoint | Backend Controller / Route (Line) |
| --- | --- | --- | --- | --- | --- |
| Upload RWA Member Profile Image | `src/pages/EmployeeDirectory.jsx` (`L71–L99`, call `L88`) | — | `rwaApi.uploadFile(file)` (`L669–L681`) | `POST /api/Upload` (`multipart/form-data`) | `UploadController.cs` `L49` |
| Add RWA Member (+ Active Role Validation) | `src/pages/EmployeeDirectory.jsx` (`L526–L574`, call `L549`) | `RwaContext.jsx` `validateActiveRoleAgainstDb` (`L956–L978`) → `addCouncilUser` (`L980–L1034`) | `getPropertyRwa` (`L442–L445`) → `addRwaCommitteeMember` (`L447–L453`) | `GET /api/Property/{propertyId}/rwa` → `POST /api/Property/{propertyId}/rwa/committee` | `PropertyController.cs` `L319` → `L358` |
| Edit RWA Member / Toggle Active-Inactive (+ Validation) | `src/pages/EmployeeDirectory.jsx` (`L576–L594`, call `L587`) | `RwaContext.jsx` `validateActiveRoleAgainstDb` (`L956–L978`) → `updateCouncilUser` (`L1036–L1093`) | `getPropertyRwa` (`L442–L445`) → `updateRwaCommitteeMember` (`L455–L461`) | `GET /api/Property/{propertyId}/rwa` → `PUT /api/Property/{propertyId}/rwa/committee/{memberId}` | `PropertyController.cs` `L319` → `L372` |
| Delete Governance Member *(Context helper)* | — *(Delete UI removed per #42)* | `RwaContext.jsx` `deleteCouncilUser` (`L1095–L1103`) | `rwaApi.deleteGovernanceMember` (`L643–L646`) | `DELETE /api/Agency/governance/{memberId}` | `PortalController.cs` `L418` |

---

## 7. Announcements, Approvals, Agencies & Finance Modules

| User Action | Starting File (Line Start–End) | Next File: Context (Line) | Next File: `rwaApi.js` (Line) | HTTP & Endpoint | Backend Controller (Line) |
| --- | --- | --- | --- | --- | --- |
| Publish or Schedule Announcement | `src/pages/Announcements.jsx` (`L402–L415`) | `RwaContext.jsx` `addAnnouncement` (`L764–L798`) | `rwaApi.createAnnouncement` (`L536–L539`) | `POST /api/Community/announcements` | `PortalController.cs` `L67` |
| Publish Scheduled / Draft Announcement Immediately | `src/pages/Announcements.jsx` (`L1318`, `L1459`) | `RwaContext.jsx` `publishAnnouncementNow` (`L800–L811`) | `rwaApi.publishAnnouncementNow` (`L546–L549`) | `POST /api/Community/announcements/{id}/publish` | `PortalController.cs` `L100` |
| Delete Announcement | `src/pages/Announcements.jsx` (`L1358`, `L1473`) | `RwaContext.jsx` `deleteAnnouncement` (`L813–L823`) | `rwaApi.deleteAnnouncement` (`L551–L554`) | `DELETE /api/Community/announcements/{id}` | `PortalController.cs` `L116` |
| Approve Community Event Booking | `src/pages/RegistrationApprovals.jsx` (`L72–L81`, call `L76`) | `RwaContext.jsx` `updateBooking` (`L916–L928`) | `rwaApi.updateBooking` (`L521–L524`) | `PATCH /api/Community/bookings/{id}` | `PortalController.cs` `L53` |
| Reject Community Event Booking | `src/pages/RegistrationApprovals.jsx` (`L83–L96`, call `L87`) | `RwaContext.jsx` `updateBooking` (`L916–L928`) | `rwaApi.updateBooking` (`L521–L524`) | `PATCH /api/Community/bookings/{id}` | `PortalController.cs` `L53` |
| Approve / Reject Registration *(Context Helper)* | — *(Legacy tab removed per #53)* | `RwaContext.jsx` `updateRegistrationRequest` (`L846–L860`) | `rwaApi.reviewRegistrationRequest` (`L607–L610`) | `PATCH /api/Property/registrations/{regId}/review` | `PortalController.cs` `L391` |
| Review Flat Tenancy *(Context Helper)* | — *(Legacy tab removed per #53)* | `RwaContext.jsx` `reviewFlatTenancy` (`L870–L888`) | `rwaApi.reviewFlatTenancy` (`L624–L627`) | `PATCH /api/Property/tenancies/{tenancyId}/review` | `PortalController.cs` `L243` |
| Record Maintenance Due Payment | `src/pages/MaintenanceDues.jsx` (`L56–L66`, call `L60`) | `RwaContext.jsx` `recordMaintenancePayment` (`L934–L947`) | `rwaApi.payMaintenanceDue` (`L585–L588`) | `PATCH /api/Property/dues/{dueId}/pay` | `PortalController.cs` `L360` |
| View Agencies Directory | `src/pages/AgencyManagement.jsx` (`L1–L1053`) | Reads hydrated `agencies` (`RwaContext.jsx` `L204`, `L416–L430`) | `getAgencies` (`L469–L474`) + `getAgencyById` (`L476–L479`) | `GET /api/Agency` & `GET /api/Agency/{id}` | `AgencyController.cs` `L19`, `L48` |

---

## 8. Quick Call Chain Summary

```
UI Component / Page (.jsx)
   └─► useRwa() action in src/context/RwaContext.jsx
         └─► rwaApi.<method>() in src/services/rwaApi.js
               ├─► webFetch()  ──► .NET SQL Web API  (WEB_API_BASE /api/*)
               └─► restFetch() ──► Node REST API     (REST_API_BASE /api/v1/*)
```
