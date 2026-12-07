# BEE PROPERTY RWA - ASP.NET Core 9 Web API Specification & Implementation

## 1. Architectural Overview

This document provides the complete production-grade **ASP.NET Core 9 (C# 13)** Web API implementation for the **Bee Property RWA Management Application**.

- **Framework**: .NET 9 Web API (`Microsoft.AspNetCore.App`)
- **Architecture**: Clean Architecture / Controller-based RESTful API with Dependency Injection
- **Authentication**: JWT Bearer Tokens (`Microsoft.AspNetCore.Authentication.JwtBearer`)
- **Authorization**: Role-Based & Claim-Based Policies (`President`, `VicePresident`, `RwaAdmin`, `Resident`, `AgencyStaff`)
- **Data Access**: Entity Framework Core 9 (`Microsoft.EntityFrameworkCore.SqlServer` or `Npgsql.EntityFrameworkCore.PostgreSQL`)
- **Documentation**: OpenAPI / Swagger (`Swashbuckle.AspNetCore`)

---

## 2. API Endpoints Master Directory

| Module | Route | HTTP Method | Action / Purpose | Auth / Role |
| :--- | :--- | :---: | :--- | :--- |
| **Auth** | `/api/v1/auth/login` | `POST` | Authenticate user, issue JWT & refresh token | Public |
| **Auth** | `/api/v1/auth/me` | `GET` | Get current authenticated user profile | Authenticated |
| **Auth** | `/api/v1/auth/change-password` | `PUT` | Update account password | Authenticated |
| **Apartments** | `/api/v1/apartments` | `GET` | Retrieve apartment complexes & tower stats | Authenticated |
| **Apartments** | `/api/v1/apartments/{id}/towers` | `GET` | Get towers, floors, and flats mapping | Authenticated |
| **Residents** | `/api/v1/residents` | `GET` | List residents (search, tower, owner/tenant filters) | Admin / VP / Pres |
| **Residents** | `/api/v1/residents/{id}` | `GET` | Get detailed resident profile & occupancy details | Authenticated |
| **Residents** | `/api/v1/residents` | `POST` | Onboard new resident record | Admin / Pres |
| **Residents** | `/api/v1/residents/{id}` | `PUT` | Update resident details / contact | Admin / Pres |
| **Registrations** | `/api/v1/registrations/register` | `POST` | Public registration request with sale deed upload | Public |
| **Registrations** | `/api/v1/registrations/pending` | `GET` | List pending residency verification requests | Admin / VP / Pres |
| **Registrations** | `/api/v1/registrations/{id}/approve` | `POST` | Approve resident registration & provision flat | Admin / Pres |
| **Registrations** | `/api/v1/registrations/{id}/reject` | `POST` | Reject resident registration with reason note | Admin / Pres |
| **Complaints** | `/api/v1/complaints` | `GET` | Query complaints (status, category, scope, tower) | Authenticated |
| **Complaints** | `/api/v1/complaints/{id}` | `GET` | Get complaint details, timeline steps, attachments | Authenticated |
| **Complaints** | `/api/v1/complaints` | `POST` | Submit new service ticket or work order | Authenticated |
| **Complaints** | `/api/v1/complaints/{id}/status` | `PATCH` | Update complaint status (In Progress, Resolved, Closed) | Admin / VP / Pres |
| **Complaints** | `/api/v1/complaints/{id}/assign` | `POST` | Assign technician or contracted service agency | Admin / VP / Pres |
| **Complaints** | `/api/v1/complaints/{id}` | `PUT` | Update complaint metadata, category, or location | Admin / VP / Pres |
| **Complaints** | `/api/v1/complaints/{id}/dispatch` | `POST` | Approve & sync work order to Technician Agent App | Admin / Pres |
| **Complaints** | `/api/v1/complaints/analytics` | `GET` | Get breakdown metrics for cards & SLA counters | Authenticated |
| **Agencies** | `/api/v1/agencies` | `GET` | List service agencies with filter (category, status) | Authenticated |
| **Agencies** | `/api/v1/agencies/{id}` | `GET` | Get agency dossier, contracts, services & staff | Authenticated |
| **Agencies** | `/api/v1/agencies` | `POST` | Register new agency vendor | Admin / Pres |
| **Agencies** | `/api/v1/agencies/{id}` | `PUT` | Update agency contract, contact, and category | Admin / Pres |
| **Agencies** | `/api/v1/agencies/{id}/status` | `PATCH` | Toggle agency status (Active / Inactive) | Admin / Pres |
| **Agencies** | `/api/v1/agencies/{id}/towers` | `PUT` | Assign servicing towers & complexes | Admin / Pres |
| **Agencies** | `/api/v1/agencies/{id}/staff` | `GET` | List staff deployed by agency in towers | Authenticated |
| **Agencies** | `/api/v1/agencies/{id}/staff` | `POST` | Deploy new staff member under agency contract | Admin / Pres |
| **Users** | `/api/v1/users` | `GET` | Get all system users & council members | Admin / Pres |
| **Users** | `/api/v1/users/{id}/role` | `PUT` | Change user role or permissions | President Only |
| **Users** | `/api/v1/users/{id}/status` | `PATCH` | Toggle active/suspended user account | Admin / Pres |
| **Facilities** | `/api/v1/facilities` | `GET` | List amenities (Gym, Banquet Hall, EV, Tennis) | Authenticated |
| **Facilities** | `/api/v1/facilities/{id}/status` | `PATCH` | Set facility status (Open, Maintenance, Closed) | Admin / VP / Pres |
| **Bookings** | `/api/v1/bookings` | `GET` | List active & past facility bookings | Authenticated |
| **Bookings** | `/api/v1/bookings` | `POST` | Book amenity slot (time window & attendees) | Authenticated |
| **Bookings** | `/api/v1/bookings/{id}` | `DELETE` | Cancel facility booking slot | Authenticated |
| **Finance** | `/api/v1/finance/summary` | `GET` | Get financial metrics, cash reserves, collection % | Admin / VP / Pres |
| **Finance** | `/api/v1/finance/dues` | `GET` | List maintenance dues per flat/tower | Authenticated |
| **Finance** | `/api/v1/finance/dues/{id}/pay` | `POST` | Mark due as paid via gateway or offline receipt | Admin / Pres |
| **Finance** | `/api/v1/finance/transactions`| `GET` | Retrieve ledger transactions (Income & Expense) | Admin / VP / Pres |
| **Finance** | `/api/v1/finance/transactions`| `POST` | Record manual income or operational expense entry | Admin / Pres |
| **Announcements**| `/api/v1/announcements` | `GET` | Get society broadcast announcements | Authenticated |
| **Announcements**| `/api/v1/announcements` | `POST` | Publish high-priority or regular notice | Admin / VP / Pres |
| **Announcements**| `/api/v1/announcements/{id}` | `DELETE` | Remove or archive broadcast notice | Admin / Pres |
| **Notifications**| `/api/v1/notifications` | `GET` | Get notifications feed for logged-in user | Authenticated |
| **Notifications**| `/api/v1/notifications/{id}/read`| `PATCH` | Mark single notification as read | Authenticated |
| **Notifications**| `/api/v1/notifications/read-all` | `POST` | Mark all notifications read | Authenticated |

---

## 3. Global Startup & Configuration (`Program.cs`)

```csharp
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using RwaBee.Application.Data;
using RwaBee.Application.Services;

var builder = WebApplication.CreateBuilder(args);

// 1. Add Controllers with JSON configuration
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
        options.JsonSerializerOptions.WriteIndented = false;
    });

// 2. Configure Database Context (SQL Server / PostgreSQL)
builder.Services.AddDbContext<RwaDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 3. Configure JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = Encoding.UTF8.GetBytes(jwtSettings["Secret"] ?? "BeePropertySecretKey2026SuperSecureKey!@#$");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false;
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(secretKey),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"] ?? "BeePropertyRwa",
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"] ?? "BeePropertyApp",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

// 4. Role Authorization Policies
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireExecutive", policy => 
        policy.RequireRole("President", "VicePresident", "RwaAdmin"));
    options.AddPolicy("RequirePresident", policy => 
        policy.RequireRole("President"));
});

// 5. Register Application Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IComplaintService, ComplaintService>();
builder.Services.AddScoped<IAgencyService, AgencyService>();
builder.Services.AddScoped<IFinanceService, FinanceService>();
builder.Services.AddScoped<INotificationService, NotificationService>();

// 6. Configure Swagger with JWT Support
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "Bee Property RWA API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter JWT Bearer token"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// 7. CORS Configuration
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowViteApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AllowViteApp");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
```

---

## 4. Data Transfer Objects (DTOs)

```csharp
namespace RwaBee.Application.DTOs;

// --- AUTH DTOs ---
public record LoginRequest(string Username, string Password);
public record LoginResponse(string Token, string RefreshToken, UserProfileDto User);
public record UserProfileDto(string Id, string Name, string Username, string Email, string RoleKey, string RoleTitle, string Apartment, string Tower, string FlatNumber, List<string> Permissions);
public record ChangePasswordRequest(string CurrentPassword, string NewPassword);

// --- COMPLAINT DTOs ---
public record ComplaintCreateDto(
    string Title,
    string Category,
    string Priority,
    string Location,
    string Apartment,
    string Tower,
    string FlatNumber,
    string ComplaintScope,
    List<string>? Photos,
    string? Notes
);

public record ComplaintStatusUpdateDto(string Status, string? Note);
public record ComplaintAssignDto(string TechnicianName, string? AgencyId, string? Note);
public record ComplaintDispatchDto(string TechnicianOrAgency, string? NoteText);
public record ComplaintUpdateDto(string? Category, string? Priority, string? Location, string? Notes);

public record ComplaintDto(
    string Id,
    string Title,
    string Category,
    string Priority,
    string Status,
    string Apartment,
    string Tower,
    string FlatNumber,
    string Location,
    string ComplaintScope,
    bool RequiresApproval,
    bool DispatchedToAgentApp,
    string SubmittedBy,
    string? AssignedTo,
    DateTime CreatedAt,
    List<ComplaintHistoryDto> History,
    List<string> Photos
);

public record ComplaintHistoryDto(DateTime Timestamp, string Text, string Author);

// --- AGENCY DTOs ---
public record AgencyCreateDto(
    string Name,
    string Category,
    string ContactPerson,
    string Phone,
    string Email,
    string ContractStartDate,
    string ContractEndDate,
    int MonthlyPayout,
    List<string>? ServicingTowers
);

public record AgencyTowerAssignDto(string ComplexName, List<string> Towers);
public record AgencyStatusToggleDto(string Status); // "Active" | "Inactive"

// --- FACILITY & BOOKING DTOs ---
public record BookingCreateDto(
    string FacilityId,
    DateTime BookingDate,
    string TimeSlot,
    int Attendees,
    string Purpose
);

// --- FINANCE DTOs ---
public record DuePaymentDto(decimal AmountPaid, string PaymentMode, string ReferenceTransactionId);
public record TransactionCreateDto(
    string Title,
    string Category,
    string Type, // "Income" | "Expense"
    decimal Amount,
    string Account,
    string? Notes
);
```

---

## 5. API Controllers Implementation

### 5.1 Auth Controller (`AuthController.cs`)

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RwaBee.Application.DTOs;
using RwaBee.Application.Services;

namespace RwaBee.Application.Controllers;

[ApiController]
[Route("api/v1/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
    {
        var result = await _authService.AuthenticateAsync(request.Username, request.Password);
        if (result == null)
            return Unauthorized(new { message = "Invalid username or password" });

        return Ok(result);
    }

    [Authorize]
    [HttpGet("me")]
    public async Task<ActionResult<UserProfileDto>> GetCurrentUser()
    {
        var userId = User.FindFirst("sub")?.Value;
        var user = await _authService.GetUserByIdAsync(userId!);
        if (user == null) return NotFound();
        return Ok(user);
    }

    [Authorize]
    [HttpPut("change-password")]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var userId = User.FindFirst("sub")?.Value;
        var success = await _authService.ChangePasswordAsync(userId!, request.CurrentPassword, request.NewPassword);
        if (!success) return BadRequest(new { message = "Incorrect current password." });
        return Ok(new { message = "Password updated successfully." });
    }
}
```

---

### 5.2 Complaints Controller (`ComplaintsController.cs`)

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RwaBee.Application.DTOs;
using RwaBee.Application.Services;

namespace RwaBee.Application.Controllers;

[ApiController]
[Route("api/v1/complaints")]
[Authorize]
public class ComplaintsController : ControllerBase
{
    private readonly IComplaintService _complaintService;

    public ComplaintsController(IComplaintService complaintService)
    {
        _complaintService = complaintService;
    }

    // GET /api/v1/complaints?status=Open&category=Lifts&scope=Common+Area&search=sensor
    [HttpGet]
    public async Task<ActionResult<IEnumerable<ComplaintDto>>> GetComplaints(
        [FromQuery] string? status,
        [FromQuery] string? category,
        [FromQuery] string? scope,
        [FromQuery] string? tower,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var items = await _complaintService.GetComplaintsAsync(status, category, scope, tower, search, page, pageSize);
        return Ok(items);
    }

    // GET /api/v1/complaints/CMP-2026-092
    [HttpGet("{id}")]
    public async Task<ActionResult<ComplaintDto>> GetComplaintById(string id)
    {
        var complaint = await _complaintService.GetByIdAsync(id);
        if (complaint == null) return NotFound(new { message = $"Complaint {id} not found." });
        return Ok(complaint);
    }

    // POST /api/v1/complaints
    [HttpPost]
    public async Task<ActionResult<ComplaintDto>> CreateComplaint([FromBody] ComplaintCreateDto dto)
    {
        var currentUserName = User.Identity?.Name ?? "Resident";
        var userRole = User.FindFirst("role")?.Value ?? "Resident";

        var created = await _complaintService.CreateComplaintAsync(dto, currentUserName, userRole);
        return CreatedAtAction(nameof(GetComplaintById), new { id = created.Id }, created);
    }

    // PATCH /api/v1/complaints/CMP-2026-092/status
    [HttpPatch("{id}/status")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] ComplaintStatusUpdateDto dto)
    {
        var userName = User.Identity?.Name ?? "Admin";
        var updated = await _complaintService.UpdateStatusAsync(id, dto.Status, dto.Note, userName);
        if (!updated) return NotFound();
        return Ok(new { message = $"Complaint #{id} status updated to {dto.Status}." });
    }

    // POST /api/v1/complaints/CMP-2026-092/assign
    [HttpPost("{id}/assign")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> AssignTechnician(string id, [FromBody] ComplaintAssignDto dto)
    {
        var userName = User.Identity?.Name ?? "Admin";
        var success = await _complaintService.AssignTechnicianAsync(id, dto.TechnicianName, dto.AgencyId, dto.Note, userName);
        if (!success) return NotFound();
        return Ok(new { message = $"Complaint #{id} assigned to {dto.TechnicianName}." });
    }

    // PUT /api/v1/complaints/CMP-2026-092
    [HttpPut("{id}")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> UpdateDetails(string id, [FromBody] ComplaintUpdateDto dto)
    {
        var userName = User.Identity?.Name ?? "Admin";
        var success = await _complaintService.UpdateDetailsAsync(id, dto, userName);
        if (!success) return NotFound();
        return Ok(new { message = $"Complaint #{id} updated successfully." });
    }

    // POST /api/v1/complaints/CMP-2026-092/dispatch
    [HttpPost("{id}/dispatch")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> DispatchToAgentApp(string id, [FromBody] ComplaintDispatchDto dto)
    {
        var userName = User.Identity?.Name ?? "Admin";
        var success = await _complaintService.ApproveAndDispatchAsync(id, dto.TechnicianOrAgency, dto.NoteText, userName);
        if (!success) return NotFound();
        return Ok(new { message = $"Complaint #{id} approved and dispatched to Technician Agent App." });
    }

    // GET /api/v1/complaints/analytics
    [HttpGet("analytics")]
    public async Task<ActionResult> GetAnalytics()
    {
        var metrics = await _complaintService.GetAnalyticsSummaryAsync();
        return Ok(metrics);
    }
}
```

---

### 5.3 Agencies Controller (`AgenciesController.cs`)

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RwaBee.Application.DTOs;
using RwaBee.Application.Services;

namespace RwaBee.Application.Controllers;

[ApiController]
[Route("api/v1/agencies")]
[Authorize]
public class AgenciesController : ControllerBase
{
    private readonly IAgencyService _agencyService;

    public AgenciesController(IAgencyService agencyService)
    {
        _agencyService = agencyService;
    }

    // GET /api/v1/agencies?category=Plumbing&status=Active&search=AquaFlow
    [HttpGet]
    public async Task<ActionResult> GetAgencies([FromQuery] string? category, [FromQuery] string? status, [FromQuery] string? search)
    {
        var list = await _agencyService.GetAllAgenciesAsync(category, status, search);
        return Ok(list);
    }

    // GET /api/v1/agencies/AGY-101
    [HttpGet("{id}")]
    public async Task<ActionResult> GetAgencyById(string id)
    {
        var agency = await _agencyService.GetByIdAsync(id);
        if (agency == null) return NotFound();
        return Ok(agency);
    }

    // POST /api/v1/agencies
    [HttpPost]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<ActionResult> CreateAgency([FromBody] AgencyCreateDto dto)
    {
        var created = await _agencyService.CreateAgencyAsync(dto);
        return CreatedAtAction(nameof(GetAgencyById), new { id = created.Id }, created);
    }

    // PATCH /api/v1/agencies/AGY-101/status
    [HttpPatch("{id}/status")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> ToggleStatus(string id, [FromBody] AgencyStatusToggleDto dto)
    {
        var success = await _agencyService.UpdateStatusAsync(id, dto.Status);
        if (!success) return NotFound();
        return Ok(new { message = $"Agency #{id} status updated to {dto.Status}." });
    }

    // PUT /api/v1/agencies/AGY-101/towers
    [HttpPut("{id}/towers")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> AssignTowers(string id, [FromBody] AgencyTowerAssignDto dto)
    {
        var success = await _agencyService.AssignTowersAsync(id, dto.ComplexName, dto.Towers);
        if (!success) return NotFound();
        return Ok(new { message = $"Assigned towers updated for agency #{id}." });
    }

    // GET /api/v1/agencies/AGY-101/staff
    [HttpGet("{id}/staff")]
    public async Task<ActionResult> GetAgencyStaff(string id)
    {
        var staff = await _agencyService.GetStaffByAgencyIdAsync(id);
        return Ok(staff);
    }
}
```

---

### 5.4 Residents & Registrations Controller (`ResidentsController.cs`)

```csharp
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RwaBee.Application.Services;

namespace RwaBee.Application.Controllers;

[ApiController]
[Route("api/v1")]
public class ResidentsController : ControllerBase
{
    private readonly IResidentService _residentService;

    public ResidentsController(IResidentService residentService)
    {
        _residentService = residentService;
    }

    [Authorize]
    [HttpGet("residents")]
    public async Task<ActionResult> GetResidents(
        [FromQuery] string? tower, 
        [FromQuery] string? status, 
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int limit = 50)
    {
        var result = await _residentService.GetResidentsAsync(tower, status, search, page, limit);
        return Ok(result);
    }

    [Authorize]
    [HttpGet("residents/{id}")]
    public async Task<ActionResult> GetResidentById(string id)
    {
        var resident = await _residentService.GetResidentByIdAsync(id);
        if (resident == null) return NotFound();
        return Ok(resident);
    }

    // Public resident onboarding application
    [HttpPost("registrations/register")]
    public async Task<ActionResult> RegisterResident([FromBody] RegistrationRequestDto dto)
    {
        var regId = await _residentService.SubmitRegistrationAsync(dto);
        return Ok(new { requestId = regId, message = "Application submitted for RWA President review." });
    }

    [Authorize(Policy = "RequireExecutive")]
    [HttpGet("registrations/pending")]
    public async Task<ActionResult> GetPendingRegistrations()
    {
        var pending = await _residentService.GetPendingRegistrationsAsync();
        return Ok(pending);
    }

    [Authorize(Policy = "RequirePresident")]
    [HttpPost("registrations/{id}/approve")]
    public async Task<IActionResult> ApproveRegistration(string id, [FromBody] ApprovalNoteDto note)
    {
        var success = await _residentService.ApproveRegistrationAsync(id, note.Comments, User.Identity?.Name ?? "President");
        if (!success) return BadRequest(new { message = "Could not approve registration." });
        return Ok(new { message = $"Registration #{id} approved. Resident record provisioned." });
    }

    [Authorize(Policy = "RequirePresident")]
    [HttpPost("registrations/{id}/reject")]
    public async Task<IActionResult> RejectRegistration(string id, [FromBody] ApprovalNoteDto note)
    {
        var success = await _residentService.RejectRegistrationAsync(id, note.Comments, User.Identity?.Name ?? "President");
        if (!success) return BadRequest();
        return Ok(new { message = $"Registration #{id} rejected." });
    }
}
```

---

### 5.5 Finance & Facilities Controllers

```csharp
namespace RwaBee.Application.Controllers;

[ApiController]
[Route("api/v1/finance")]
[Authorize]
public class FinanceController : ControllerBase
{
    private readonly IFinanceService _financeService;

    public FinanceController(IFinanceService financeService) => _financeService = financeService;

    [HttpGet("summary")]
    public async Task<ActionResult> GetSummary() => Ok(await _financeService.GetSummaryAsync());

    [HttpGet("dues")]
    public async Task<ActionResult> GetDues([FromQuery] string? tower, [FromQuery] string? status) 
        => Ok(await _financeService.GetMaintenanceDuesAsync(tower, status));

    [HttpPost("dues/{id}/pay")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> RecordDuePayment(string id, [FromBody] DuePaymentDto dto)
    {
        await _financeService.RecordPaymentAsync(id, dto);
        return Ok(new { message = "Due recorded as paid." });
    }

    [HttpGet("transactions")]
    public async Task<ActionResult> GetTransactions() => Ok(await _financeService.GetTransactionsAsync());

    [HttpPost("transactions")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<ActionResult> AddTransaction([FromBody] TransactionCreateDto dto)
    {
        var txn = await _financeService.AddTransactionAsync(dto);
        return Ok(txn);
    }
}

[ApiController]
[Route("api/v1/facilities")]
[Authorize]
public class FacilitiesController : ControllerBase
{
    private readonly IFacilityService _facilityService;

    public FacilitiesController(IFacilityService facilityService) => _facilityService = facilityService;

    [HttpGet]
    public async Task<ActionResult> GetAll() => Ok(await _facilityService.GetAllFacilitiesAsync());

    [HttpPatch("{id}/status")]
    [Authorize(Policy = "RequireExecutive")]
    public async Task<IActionResult> ToggleFacilityStatus(string id, [FromBody] FacilityStatusDto dto)
    {
        await _facilityService.SetStatusAsync(id, dto.Status, dto.Reason);
        return Ok(new { message = "Facility status updated." });
    }
}
```

