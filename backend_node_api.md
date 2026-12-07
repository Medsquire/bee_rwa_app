# BEE PROPERTY RWA - Node.js / Express REST API Specification & Implementation

## 1. Architectural Overview

This document provides the complete production-grade **Node.js / Express.js (v4/v5)** backend implementation for the **Bee Property RWA Management Application**.

- **Runtime**: Node.js (v20+ LTS)
- **Framework**: Express.js with Modular MVC / Router-Controller-Service pattern
- **Security**: JWT Authentication (`jsonwebtoken`), Password Hashing (`bcryptjs`), CORS (`cors`), Security Headers (`helmet`)
- **Validation**: Request body schema validation (`zod` / `joi`)
- **Logging**: `morgan` & `winston`

---

## 2. Master Route Catalog

| Module | Route Endpoint | HTTP Method | Action / Purpose | Auth / Role |
| :--- | :--- | :---: | :--- | :--- |
| **Auth** | `/api/v1/auth/login` | `POST` | User login & JWT token generation | Public |
| **Auth** | `/api/v1/auth/me` | `GET` | Fetch authenticated user context | Authenticated |
| **Auth** | `/api/v1/auth/change-password` | `PUT` | Update current account password | Authenticated |
| **Apartments** | `/api/v1/apartments` | `GET` | List societies, towers, floor layout & amenities | Authenticated |
| **Apartments** | `/api/v1/apartments/:id/towers` | `GET` | Get towers breakdown & occupancy count | Authenticated |
| **Residents** | `/api/v1/residents` | `GET` | Search residents by name, flat, tower, status | Authenticated |
| **Residents** | `/api/v1/residents/:id` | `GET` | Resident dossier (ownership, vehicle, contact) | Authenticated |
| **Residents** | `/api/v1/residents` | `POST` | Direct resident creation | Admin / President |
| **Residents** | `/api/v1/residents/:id` | `PUT` | Update resident details | Admin / President |
| **Registrations** | `/api/v1/registrations/register` | `POST` | Public registration with deed/Aadhar proof | Public |
| **Registrations** | `/api/v1/registrations/pending` | `GET` | List pending residency requests for review | Executive RWA |
| **Registrations** | `/api/v1/registrations/:id/approve` | `POST` | Approve application & assign flat ownership | President Only |
| **Registrations** | `/api/v1/registrations/:id/reject` | `POST` | Reject application with reason | President Only |
| **Complaints** | `/api/v1/complaints` | `GET` | Query maintenance tickets (status, scope, category)| Authenticated |
| **Complaints** | `/api/v1/complaints/:id` | `GET` | Get single complaint ticket details & timeline | Authenticated |
| **Complaints** | `/api/v1/complaints` | `POST` | Submit new maintenance work order | Authenticated |
| **Complaints** | `/api/v1/complaints/:id/status` | `PATCH` | Update status (In Progress, Resolved, Closed) | Executive RWA |
| **Complaints** | `/api/v1/complaints/:id/assign` | `POST` | Assign technician or service contractor | Executive RWA |
| **Complaints** | `/api/v1/complaints/:id` | `PUT` | Modify complaint details / location | Executive RWA |
| **Complaints** | `/api/v1/complaints/:id/dispatch` | `POST` | Approve common area ticket & dispatch to Agent | Executive RWA |
| **Agencies** | `/api/v1/agencies` | `GET` | Get contracted agencies (category, status, query) | Authenticated |
| **Agencies** | `/api/v1/agencies/:id` | `GET` | Get single agency details, contracts & services | Authenticated |
| **Agencies** | `/api/v1/agencies` | `POST` | Onboard new service provider agency | Executive RWA |
| **Agencies** | `/api/v1/agencies/:id` | `PUT` | Update agency contacts, SLA, or payout | Executive RWA |
| **Agencies** | `/api/v1/agencies/:id/status` | `PATCH` | Toggle status (Active / Inactive) | Executive RWA |
| **Agencies** | `/api/v1/agencies/:id/towers` | `PUT` | Assign servicing towers to agency | Executive RWA |
| **Agencies** | `/api/v1/agencies/:id/staff` | `GET` | Get deployed staff members for agency | Authenticated |
| **Users** | `/api/v1/users` | `GET` | Council members & staff user accounts | Executive RWA |
| **Users** | `/api/v1/users/:id/role` | `PUT` | Modify user role or council privileges | President Only |
| **Facilities** | `/api/v1/facilities` | `GET` | List amenities (Gym, Hall, EV Bay, Tennis) | Authenticated |
| **Facilities** | `/api/v1/facilities/:id/status` | `PATCH` | Toggle operational status (Open / Maintenance) | Executive RWA |
| **Bookings** | `/api/v1/bookings` | `GET` | List facility bookings & schedule | Authenticated |
| **Bookings** | `/api/v1/bookings` | `POST` | Book amenity slot | Authenticated |
| **Bookings** | `/api/v1/bookings/:id` | `DELETE` | Cancel amenity booking | Authenticated |
| **Finance** | `/api/v1/finance/summary` | `GET` | Budget, reserve fund, maintenance collections | Executive RWA |
| **Finance** | `/api/v1/finance/dues` | `GET` | Flat-wise maintenance dues | Authenticated |
| **Finance** | `/api/v1/finance/dues/:id/pay` | `POST` | Mark maintenance dues paid | Executive RWA |
| **Finance** | `/api/v1/finance/transactions` | `GET` | Financial ledger records (Income/Expense) | Executive RWA |
| **Announcements**| `/api/v1/announcements` | `GET` | Society broadcast notices | Authenticated |
| **Announcements**| `/api/v1/announcements` | `POST` | Publish notice to residents | Executive RWA |
| **Announcements**| `/api/v1/announcements/:id` | `DELETE` | Delete or archive announcement | Executive RWA |
| **Notifications**| `/api/v1/notifications` | `GET` | User notification alerts | Authenticated |
| **Notifications**| `/api/v1/notifications/:id/read`| `PATCH` | Mark alert as read | Authenticated |
| **Notifications**| `/api/v1/notifications/read-all`| `POST` | Mark all alerts read | Authenticated |

---

## 3. Server Entry Point (`server.js`)

```javascript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';

// Import Route Handlers
import authRoutes from './routes/auth.routes.js';
import apartmentRoutes from './routes/apartment.routes.js';
import residentRoutes from './routes/resident.routes.js';
import registrationRoutes from './routes/registration.routes.js';
import complaintRoutes from './routes/complaint.routes.js';
import agencyRoutes from './routes/agency.routes.js';
import facilityRoutes from './routes/facility.routes.js';
import bookingRoutes from './routes/booking.routes.js';
import financeRoutes from './routes/finance.routes.js';
import announcementRoutes from './routes/announcement.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import userRoutes from './routes/user.routes.js';

import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middlewares
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// API V1 Route Mounts
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/apartments', apartmentRoutes);
app.use('/api/v1/residents', residentRoutes);
app.use('/api/v1/registrations', registrationRoutes);
app.use('/api/v1/complaints', complaintRoutes);
app.use('/api/v1/agencies', agencyRoutes);
app.use('/api/v1/facilities', facilityRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/finance', financeRoutes);
app.use('/api/v1/announcements', announcementRoutes);
app.use('/api/v1/notifications', notificationRoutes);
app.use('/api/v1/users', userRoutes);

// Root Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'Bee Property RWA API', timestamp: new Date() });
});

// Centralized Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 RWA Bee Backend API listening on port ${PORT}`);
});
```

---

## 4. Authentication & Authorization Middleware (`middleware/auth.js`)

```javascript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'BeePropertySecretKey2026SuperSecureKey!@#$';

export const verifyJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authentication required. No Bearer token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, username, name, roleKey, tower, flatNumber }
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.roleKey)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Requires one of [${allowedRoles.join(', ')}] role privileges.`
      });
    }
    next();
  };
};
```

---

## 5. Complaints Routes & Controller

### 5.1 `routes/complaint.routes.js`

```javascript
import express from 'express';
import {
  getComplaints,
  getComplaintById,
  createComplaint,
  updateStatus,
  assignTechnician,
  updateDetails,
  dispatchToAgentApp,
  getComplaintAnalytics
} from '../controllers/complaint.controller.js';
import { verifyJWT, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyJWT);

router.get('/', getComplaints);
router.get('/analytics', getComplaintAnalytics);
router.get('/:id', getComplaintById);
router.post('/', createComplaint);

// Executive Actions
router.patch('/:id/status', requireRole('president', 'vice_president', 'rwa_admin'), updateStatus);
router.post('/:id/assign', requireRole('president', 'vice_president', 'rwa_admin'), assignTechnician);
router.put('/:id', requireRole('president', 'vice_president', 'rwa_admin'), updateDetails);
router.post('/:id/dispatch', requireRole('president', 'vice_president', 'rwa_admin'), dispatchToAgentApp);

export default router;
```

### 5.2 `controllers/complaint.controller.js`

```javascript
import { ComplaintService } from '../services/complaint.service.js';

export const getComplaints = async (req, res, next) => {
  try {
    const { status, category, scope, tower, search, page = 1, limit = 50 } = req.query;
    const result = await ComplaintService.findFiltered({
      status, category, scope, tower, search,
      page: parseInt(page),
      limit: parseInt(limit)
    });
    res.status(200).json({ success: true, data: result.items, total: result.total });
  } catch (err) {
    next(err);
  }
};

export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await ComplaintService.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({ success: false, message: `Complaint #${req.params.id} not found.` });
    }
    res.status(200).json({ success: true, data: complaint });
  } catch (err) {
    next(err);
  }
};

export const createComplaint = async (req, res, next) => {
  try {
    const { title, category, priority, location, apartment, tower, flatNumber, complaintScope, photos, notes } = req.body;
    
    // Auto-calculate approval requirements: Common Area complaints by residents need RWA approval
    const isCommonArea = complaintScope === 'Common Area' || !complaintScope;
    const isExecutive = ['president', 'vice_president', 'rwa_admin'].includes(req.user.roleKey);
    
    const requiresApproval = isCommonArea && !isExecutive;
    const dispatchedToAgentApp = isExecutive;
    const initialStatus = requiresApproval ? 'Pending Approval' : 'Approved';

    const newTicket = await ComplaintService.create({
      title, category, priority: priority || 'Medium',
      location: location || 'General Area',
      apartment: apartment || 'Golden Apartment',
      tower: tower || req.user.tower,
      flatNumber: flatNumber || req.user.flatNumber,
      complaintScope: complaintScope || 'Common Area',
      requiresApproval,
      dispatchedToAgentApp,
      status: initialStatus,
      submittedBy: `${req.user.name} (${req.user.flatNumber || 'RWA Office'})`,
      photos: photos || [],
      history: [{
        timestamp: new Date().toISOString(),
        text: requiresApproval 
          ? `Common Area complaint registered by ${req.user.name}. Requires RWA approval before moving to Agent App.`
          : `Complaint registered by ${req.user.name} and approved.`,
        author: req.user.roleTitle || 'Resident'
      }]
    });

    res.status(201).json({ success: true, data: newTicket });
  } catch (err) {
    next(err);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    const updated = await ComplaintService.updateStatus(id, status, note, req.user.name);
    res.status(200).json({ success: true, message: `Status updated to ${status}`, data: updated });
  } catch (err) {
    next(err);
  }
};

export const assignTechnician = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { technicianName, agencyId, note } = req.body;
    const updated = await ComplaintService.assign(id, technicianName, agencyId, note, req.user.name);
    res.status(200).json({ success: true, message: `Assigned to ${technicianName}`, data: updated });
  } catch (err) {
    next(err);
  }
};

export const dispatchToAgentApp = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { technicianOrAgency, noteText } = req.body;
    const dispatched = await ComplaintService.dispatchToAgent(id, technicianOrAgency, noteText, req.user.name);
    res.status(200).json({ success: true, message: `Complaint #${id} dispatched to Agent App.`, data: dispatched });
  } catch (err) {
    next(err);
  }
};

export const getComplaintAnalytics = async (req, res, next) => {
  try {
    const stats = await ComplaintService.getAnalytics();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
};
```

---

## 6. Agencies Routes & Controller

### 6.1 `routes/agency.routes.js`

```javascript
import express from 'express';
import {
  getAgencies,
  getAgencyById,
  createAgency,
  updateAgencyStatus,
  assignTowers,
  getAgencyStaff
} from '../controllers/agency.controller.js';
import { verifyJWT, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyJWT);

router.get('/', getAgencies);
router.get('/:id', getAgencyById);
router.get('/:id/staff', getAgencyStaff);

// Executive Management
router.post('/', requireRole('president', 'vice_president', 'rwa_admin'), createAgency);
router.patch('/:id/status', requireRole('president', 'vice_president', 'rwa_admin'), updateAgencyStatus);
router.put('/:id/towers', requireRole('president', 'vice_president', 'rwa_admin'), assignTowers);

export default router;
```

### 6.2 `controllers/agency.controller.js`

```javascript
import { AgencyService } from '../services/agency.service.js';

export const getAgencies = async (req, res, next) => {
  try {
    const { category, status, search } = req.query;
    const agencies = await AgencyService.findAll({ category, status, search });
    res.status(200).json({ success: true, count: agencies.length, data: agencies });
  } catch (err) {
    next(err);
  }
};

export const getAgencyById = async (req, res, next) => {
  try {
    const agency = await AgencyService.findById(req.params.id);
    if (!agency) return res.status(404).json({ success: false, message: 'Agency not found' });
    res.status(200).json({ success: true, data: agency });
  } catch (err) {
    next(err);
  }
};

export const createAgency = async (req, res, next) => {
  try {
    const newAgency = await AgencyService.create(req.body);
    res.status(201).json({ success: true, data: newAgency });
  } catch (err) {
    next(err);
  }
};

export const updateAgencyStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'Active' | 'Inactive'
    const updated = await AgencyService.updateStatus(id, status);
    res.status(200).json({ success: true, message: `Agency #${id} status changed to ${status}`, data: updated });
  } catch (err) {
    next(err);
  }
};

export const assignTowers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { complexName, towers } = req.body;
    const updated = await AgencyService.updateTowerAssignments(id, complexName, towers);
    res.status(200).json({ success: true, message: 'Tower assignments updated successfully', data: updated });
  } catch (err) {
    next(err);
  }
};

export const getAgencyStaff = async (req, res, next) => {
  try {
    const staff = await AgencyService.getStaff(req.params.id);
    res.status(200).json({ success: true, count: staff.length, data: staff });
  } catch (err) {
    next(err);
  }
};
```

---

## 7. Registrations & Approvals Controller

```javascript
import { ResidentService } from '../services/resident.service.js';

export const submitResidentRegistration = async (req, res, next) => {
  try {
    const { applicantName, email, phone, residentType, apartment, tower, flatNumber, documentUrl, notes } = req.body;
    const newRequest = await ResidentService.createRegistrationRequest({
      applicantName, email, phone, residentType,
      apartment: apartment || 'Golden Apartment',
      tower, flatNumber,
      documentStatus: documentUrl ? 'Uploaded & Verification Pending' : 'Pending Upload',
      status: 'Pending',
      notes
    });
    res.status(201).json({ success: true, requestId: newRequest.id, message: 'Application submitted for RWA review.' });
  } catch (err) {
    next(err);
  }
};

export const approveRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const resident = await ResidentService.approveRegistration(id, notes, req.user.name);
    res.status(200).json({ success: true, message: `Application ${id} approved and resident profile provisioned.`, resident });
  } catch (err) {
    next(err);
  }
};

export const rejectRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    await ResidentService.rejectRegistration(id, reason, req.user.name);
    res.status(200).json({ success: true, message: `Application ${id} rejected.` });
  } catch (err) {
    next(err);
  }
};
```

---

## 8. Finance, Dues & Transactions Endpoints

```javascript
// routes/finance.routes.js
import express from 'express';
import { verifyJWT, requireRole } from '../middleware/auth.js';
import {
  getFinanceSummary,
  getMaintenanceDues,
  recordDuePayment,
  getTransactions,
  recordTransaction
} from '../controllers/finance.controller.js';

const router = express.Router();
router.use(verifyJWT);

router.get('/summary', requireRole('president', 'vice_president', 'rwa_admin'), getFinanceSummary);
router.get('/dues', getMaintenanceDues);
router.post('/dues/:id/pay', requireRole('president', 'vice_president', 'rwa_admin'), recordDuePayment);
router.get('/transactions', requireRole('president', 'vice_president', 'rwa_admin'), getTransactions);
router.post('/transactions', requireRole('president', 'vice_president', 'rwa_admin'), recordTransaction);

export default router;
```

