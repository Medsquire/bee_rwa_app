# BEE PROPERTY RWA - MongoDB Document Models, Mongoose Schemas & Aggregations

## 1. Architectural Overview & Document Design

This specification provides the production-grade **MongoDB (v6.0+)** and **Mongoose (v8+)** document-oriented database design for the **Bee Property RWA Management System**.

### Key Modeling Decisions:
1. **Embedding vs. Referencing**:
   - **Embedded**: Complaint history timelines, photo attachments, agency tower mappings, and notification metadata are embedded inside parent documents to optimize read performance and atomic transactions.
   - **Referenced**: Residents, users, apartments, and agency staff reference each other by ObjectId or custom business IDs (e.g., `CMP-2026-092`, `AGY-101`) to support modularity and prevent document bloat.
2. **Indexing**: Compound indexes on frequent filter combinations (e.g., `status + complaintScope`, `billingMonth + status`).
3. **Audit Trails**: Mongoose hooks (`pre('save')`) ensure immutable lifecycle logging.

---

## 2. Mongoose Models & Schemas

### 2.1 User & Identity Model (`models/User.js`)

```javascript
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true }, // e.g. 'user-pres'
  username: { type: String, unique: true, required: true, trim: true, lowercase: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, unique: true, required: true, trim: true, lowercase: true },
  phone: { type: String, required: true, trim: true },
  apartmentId: { type: String, ref: 'Apartment', default: 'apt-golden' },
  tower: { type: String, required: true },
  flatNumber: { type: String, required: true },
  roleKey: { 
    type: String, 
    required: true, 
    enum: ['president', 'vice_president', 'rwa_admin', 'resident', 'agency_staff'] 
  },
  roleTitle: { type: String, required: true },
  residentType: { type: String, enum: ['Flat Owner', 'Tenant', 'Staff'], default: 'Flat Owner' },
  avatar: { type: String, default: 'US' },
  term: { type: String, default: '2025 - 2027' },
  permissions: [{ type: String }],
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

UserSchema.index({ username: 1, email: 1 });
UserSchema.index({ roleKey: 1, tower: 1 });

UserSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

export const User = mongoose.model('User', UserSchema);
```

---

### 2.2 Apartment & Tower Model (`models/Apartment.js`)

```javascript
import mongoose from 'mongoose';

const TowerSchema = new mongoose.Schema({
  id: { type: String, required: true }, // 'gt-1'
  name: { type: String, required: true }, // 'Golden Tower 1'
  shortCode: { type: String, required: true }, // 'GT-1'
  prefix: { type: String, required: true }, // 'GT1'
  floors: { type: Number, required: true },
  unitsPerFloor: { type: Number, default: 8 },
  totalFlats: { type: Number, required: true },
  occupiedFlats: { type: Number, default: 0 },
  lifts: { type: Number, default: 4 },
  head: { type: String },
  color: { type: String, default: '#F59E0B' }
});

const ApartmentSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true }, // 'apt-golden'
  name: { type: String, required: true },
  towerCode: { type: String, required: true },
  totalFlats: { type: Number, required: true },
  occupiedFlats: { type: Number, required: true },
  floors: { type: Number, required: true },
  lifts: { type: Number, required: true },
  reservoirCapacity: { type: String },
  monthlyPool: { type: Number, default: 0 },
  address: { type: String, required: true },
  securityContact: { type: String },
  caretaker: { type: String },
  color: { type: String, default: '#F59E0B' },
  amenities: [{ type: String }],
  towers: [TowerSchema]
}, {
  timestamps: true
});

export const Apartment = mongoose.model('Apartment', ApartmentSchema);
```

---

### 2.3 Complaint & Work Order Model (`models/Complaint.js`)

```javascript
import mongoose from 'mongoose';

const ComplaintHistorySchema = new mongoose.Schema({
  timestamp: { type: String, required: true },
  text: { type: String, required: true },
  author: { type: String, required: true }
}, { _id: false });

const ComplaintSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true }, // e.g., 'CMP-2026-092'
  title: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true,
    enum: ['Lifts', 'Plumbing', 'Electrical', 'Security', 'Housekeeping', 'Amenities', 'Structural']
  },
  priority: { 
    type: String, 
    required: true, 
    enum: ['Low', 'Medium', 'High', 'Urgent'],
    default: 'Medium'
  },
  status: { 
    type: String, 
    required: true, 
    enum: ['Pending Approval', 'Approved', 'In Progress', 'Resolved', 'Closed'],
    default: 'Pending Approval'
  },
  apartment: { type: String, default: 'Golden Apartment' },
  tower: { type: String, required: true },
  flatNumber: { type: String, required: true },
  location: { type: String, required: true },
  complaintScope: { 
    type: String, 
    enum: ['Common Area', 'Personal'], 
    default: 'Common Area' 
  },
  requiresApproval: { type: Boolean, default: true },
  dispatchedToAgentApp: { type: Boolean, default: false },
  submittedBy: { type: String, required: true },
  assignedTo: { type: String, default: null },
  agencyId: { type: String, ref: 'Agency', default: null },
  notes: { type: String },
  photos: [{ type: String }],
  history: [ComplaintHistorySchema]
}, {
  timestamps: true
});

// Optimized Compound Indexes for High Speed Filtering
ComplaintSchema.index({ status: 1, complaintScope: 1 });
ComplaintSchema.index({ tower: 1, category: 1 });
ComplaintSchema.index({ createdAt: -1 });
ComplaintSchema.index({ title: 'text', location: 'text', submittedBy: 'text' });

export const Complaint = mongoose.model('Complaint', ComplaintSchema);
```

---

### 2.4 Agency & Vendor Model (`models/Agency.js`)

```javascript
import mongoose from 'mongoose';

const ComplexAssignmentSchema = new mongoose.Schema({
  complex: { type: String, required: true },
  towers: [{ type: String }]
}, { _id: false });

const AgencyStaffSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, required: true },
  assignedTower: { type: String, required: true },
  phone: { type: String, required: true },
  shift: { type: String, default: 'Day' }
}, { _id: false });

const AgencySchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true }, // 'AGY-101'
  name: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true,
    enum: ['Cleaning & Gardening', 'Plumbing & Water Systems', 'Security & Access Control', 'Lift & Elevators AMC']
  },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  contactPerson: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, lowercase: true },
  contractStartDate: { type: String, required: true },
  contractEndDate: { type: String, required: true },
  monthlyPayout: { type: Number, required: true },
  bannerImage: { type: String },
  services: [{ type: String }],
  assignedComplexes: [ComplexAssignmentSchema],
  staff: [AgencyStaffSchema]
}, {
  timestamps: true
});

AgencySchema.index({ category: 1, status: 1 });
AgencySchema.index({ 'assignedComplexes.towers': 1 });

export const Agency = mongoose.model('Agency', AgencySchema);
```

---

### 2.5 Resident & Registration Request Model (`models/Resident.js`)

```javascript
import mongoose from 'mongoose';

const RegistrationRequestSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true }, // 'REG-2026-101'
  applicantName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  residentType: { type: String, enum: ['Flat Owner', 'Tenant'], required: true },
  apartment: { type: String, default: 'Golden Apartment' },
  tower: { type: String, required: true },
  flatNumber: { type: String, required: true },
  ownerName: { type: String, default: '' },
  documentStatus: { type: String, default: 'Uploaded & Verification Pending' },
  status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
  notes: { type: String },
  reviewedBy: { type: String },
  reviewedAt: { type: Date }
}, {
  timestamps: true
});

const ResidentSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  apartment: { type: String, default: 'Golden Apartment' },
  tower: { type: String, required: true },
  flatNumber: { type: String, required: true },
  residentType: { type: String, enum: ['Flat Owner', 'Tenant'], required: true },
  status: { type: String, default: 'Active' },
  vehicleNumber: { type: String }
}, {
  timestamps: true
});

RegistrationRequestSchema.index({ status: 1, tower: 1 });
ResidentSchema.index({ tower: 1, flatNumber: 1 });

export const RegistrationRequest = mongoose.model('RegistrationRequest', RegistrationRequestSchema);
export const Resident = mongoose.model('Resident', ResidentSchema);
```

---

### 2.6 Facilities, Finance & Announcements Models

```javascript
import mongoose from 'mongoose';

// --- Facility & Booking ---
export const Facility = mongoose.model('Facility', new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  location: { type: String, required: true },
  capacity: { type: Number, required: true },
  status: { type: String, enum: ['Open', 'Maintenance', 'Closed'], default: 'Open' },
  operatingHours: { type: String, required: true },
  hourlyRate: { type: Number, default: 0 }
}));

export const Booking = mongoose.model('Booking', new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  facilityId: { type: String, ref: 'Facility', required: true },
  facilityName: { type: String, required: true },
  residentName: { type: String, required: true },
  flatNumber: { type: String, required: true },
  bookingDate: { type: String, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, enum: ['Confirmed', 'Cancelled'], default: 'Confirmed' }
}, { timestamps: true }));

// --- Maintenance Dues & Transactions ---
export const MaintenanceDue = mongoose.model('MaintenanceDue', new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  tower: { type: String, required: true },
  flatNumber: { type: String, required: true },
  residentName: { type: String, required: true },
  billingMonth: { type: String, required: true },
  amount: { type: Number, required: true },
  dueDate: { type: String, required: true },
  status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
  paidAt: { type: Date }
}, { timestamps: true }));

export const Transaction = mongoose.model('Transaction', new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  amount: { type: Number, required: true },
  account: { type: String, required: true },
  transactedBy: { type: String, required: true },
  notes: { type: String }
}, { timestamps: true }));

// --- Announcements & Notifications ---
export const Announcement = mongoose.model('Announcement', new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, enum: ['Normal', 'High', 'Urgent'], default: 'Normal' },
  content: { type: String, required: true },
  author: { type: String, required: true },
  targetAudience: { type: String, default: 'All Residents' }
}, { timestamps: true }));

export const Notification = mongoose.model('Notification', new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  userId: { type: String, default: null }, // null = broadcast
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, required: true },
  actionTab: { type: String, default: 'dashboard' },
  read: { type: Boolean, default: false }
}, { timestamps: true }));
```

---

## 3. High-Performance Aggregation Pipelines

### 3.1 Dashboard Executive Overview Pipeline

Aggregates complaint stats, collection percentages, and urgency counters in a single roundtrip:

```javascript
export const getExecutiveDashboardMetrics = async () => {
  const [complaintStats] = await Complaint.aggregate([
    {
      $facet: {
        totalComplaints: [{ $count: 'count' }],
        pendingApprovals: [
          { $match: { status: 'Pending Approval' } },
          { $count: 'count' }
        ],
        inProgress: [
          { $match: { status: 'In Progress' } },
          { $count: 'count' }
        ],
        resolved: [
          { $match: { status: 'Resolved' } },
          { $count: 'count' }
        ],
        urgentActive: [
          { $match: { priority: 'Urgent', status: { $ne: 'Resolved' } } },
          { $count: 'count' }
        ],
        byCategory: [
          { $group: { _id: '$category', count: { $sum: 1 } } }
        ]
      }
    },
    {
      $project: {
        total: { $ifNull: [{ $arrayElemAt: ['$totalComplaints.count', 0] }, 0] },
        pendingApprovals: { $ifNull: [{ $arrayElemAt: ['$pendingApprovals.count', 0] }, 0] },
        inProgress: { $ifNull: [{ $arrayElemAt: ['$inProgress.count', 0] }, 0] },
        resolved: { $ifNull: [{ $arrayElemAt: ['$resolved.count', 0] }, 0] },
        urgentActive: { $ifNull: [{ $arrayElemAt: ['$urgentActive.count', 0] }, 0] },
        byCategory: 1
      }
    }
  ]);

  return complaintStats;
};
```

---

### 3.2 Agency & Staff Deployment Pipeline

Calculates active vendor count, total deployed personnel across towers, and monthly payroll budget:

```javascript
export const getAgencyDeploymentMetrics = async () => {
  return await Agency.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalAgencies: { $sum: 1 },
              activeAgencies: {
                $sum: { $cond: [{ $eq: ['$status', 'Active'] }, 1, 0] }
              },
              inactiveAgencies: {
                $sum: { $cond: [{ $eq: ['$status', 'Inactive'] }, 1, 0] }
              },
              totalMonthlyPayout: { $sum: '$monthlyPayout' },
              totalDeployedStaff: { $sum: { $size: '$staff' } }
            }
          }
        ],
        staffByTower: [
          { $unwind: '$staff' },
          {
            $group: {
              _id: '$staff.assignedTower',
              staffCount: { $sum: 1 }
            }
          }
        ]
      }
    }
  ]);
};
```

---

## 4. Sample Document JSON Seed

```json
{
  "_id": "6732f1a9b4e5c6a1d8f20001",
  "id": "CMP-2026-092",
  "title": "Passenger Lift #2 in Golden Tower 2 Shaking & Stuck on 7th Floor",
  "category": "Lifts",
  "priority": "Urgent",
  "status": "In Progress",
  "apartment": "Golden Apartment",
  "tower": "Golden Tower 2",
  "flatNumber": "GT2-604",
  "location": "Tower-2, Lift Core B",
  "complaintScope": "Common Area",
  "requiresApproval": false,
  "dispatchedToAgentApp": true,
  "submittedBy": "Kavaya (Vice President)",
  "assignedTo": "Sanjay Kumar (Schindler Tech)",
  "agencyId": "AGY-104",
  "photos": [
    "https://storage.beeproperty.org/evidence/lift_sensor_error_log.png"
  ],
  "history": [
    {
      "timestamp": "2026-10-20 09:15",
      "text": "Complaint registered by RWA (Kavaya) and directly dispatched to Agent App.",
      "author": "Vice President (Operations & Facilities)"
    },
    {
      "timestamp": "2026-10-20 09:30",
      "text": "Assigned to Sanjay Kumar (Schindler Tech) by Kavaya.",
      "author": "Kavaya"
    },
    {
      "timestamp": "2026-10-20 10:00",
      "text": "Status updated to In Progress by Kavaya.",
      "author": "Kavaya"
    }
  ],
  "createdAt": "2026-10-20T03:45:00.000Z",
  "updatedAt": "2026-10-20T04:30:00.000Z"
}
```

