using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/superadmin")]
    public class SuperAdminController : ControllerBase
    {
        private readonly SuperAdminService _service;
        public SuperAdminController(SuperAdminService service) { _service = service; }

        [HttpPost("login")]
        public IActionResult Login([FromBody] SuperAdminLoginRequest req)
        {
            var sa = _service.Login(req.Email, req.Password);
            if (sa == null) return Unauthorized(new { message = "Invalid credentials" });
            return Ok(new
            {
                superAdminId = sa.getSuperAdminId(),
                name = sa.getName(),
                email = sa.getEmail(),
                role = "superadmin"
            });
        }

        [HttpGet("dashboard")]
        public IActionResult GetDashboard() => Ok(_service.GetPlatformAnalytics());

        [HttpGet("hospitals")]
        public IActionResult GetHospitals() =>
            Ok(_service.GetAllHospitals().Select(MapHospital));

        [HttpGet("hospitals/{id}")]
        public IActionResult GetHospital(int id)
        {
            var h = _service.GetHospitalById(id);
            return h == null ? NotFound() : Ok(MapHospital(h));
        }

        [HttpPost("hospitals")]
        public IActionResult CreateHospital([FromBody] HospitalDto req)
        {
            var h = ToHospital(req);
            h.setCreatedBySuperAdmin(true);
            h.setStatus("Active");
            int id = _service.CreateHospital(h);
            return Ok(new { hospitalId = id, message = "Hospital created" });
        }

        [HttpPut("hospitals/{id}")]
        public IActionResult UpdateHospital(int id, [FromBody] HospitalDto req)
        {
            var h = ToHospital(req);
            h.setHospitalId(id);
            _service.UpdateHospital(h);
            return Ok(new { message = "Hospital updated" });
        }

        [HttpPut("hospitals/{id}/status")]
        public IActionResult SetStatus(int id, [FromBody] StatusRequest req)
        {
            _service.SetHospitalStatus(id, req.Status);
            return Ok(new { message = "Status updated" });
        }

        [HttpDelete("hospitals/{id}")]
        public IActionResult DeleteHospital(int id)
        {
            _service.DeleteHospital(id);
            return Ok(new { message = "Hospital suspended" });
        }

        [HttpGet("hospitals/{id}/admins")]
        public IActionResult GetAdmins(int id) =>
            Ok(_service.GetAdminsForHospital(id).Select(x => new
            {
                adminId = x.admin.getAdminId(),
                name = x.admin.getName(),
                email = "",
                assignedAt = x.assignedAt.ToString("yyyy-MM-dd")
            }));

        [HttpGet("admins/unassigned")]
        public IActionResult GetUnassignedAdmins() =>
            Ok(_service.GetUnassignedAdmins().Select(a => new
            {
                adminId = a.getAdminId(),
                name = a.getName()
            }));

        [HttpPost("hospitals/{id}/assign-admin")]
        public IActionResult AssignAdmin(int id, [FromBody] AssignAdminRequest req)
        {
            _service.AssignAdminToHospital(id, req.AdminId, req.SuperAdminId);
            return Ok(new { message = "Admin assigned" });
        }

        [HttpDelete("hospitals/{id}/admins/{adminId}")]
        public IActionResult RemoveAdmin(int id, int adminId)
        {
            _service.RemoveAdminFromHospital(id, adminId);
            return Ok(new { message = "Admin removed" });
        }

        [HttpGet("requests")]
        public IActionResult GetRequests([FromQuery] string status = "all") =>
            Ok(_service.GetAllRequests(status).Select(MapRequest));

        [HttpGet("requests/{id}")]
        public IActionResult GetRequest(int id)
        {
            var r = _service.GetRequestById(id);
            return r == null ? NotFound() : Ok(MapRequest(r));
        }

        [HttpPost("requests/{id}/approve")]
        public async Task<IActionResult> Approve(int id, [FromBody] ApproveRequestBody req)
        {
            try
            {
                var result = await _service.ApproveRequest(
                    id, req.SuperAdminId, req.AdminName, req.AdminEmail, req.AdminPassword);
                return Ok(new
                {
                    hospitalId = result.HospitalId,
                    adminId = result.AdminId,
                    emailWarning = result.EmailWarning,
                    message = result.EmailWarning
                        ? "Hospital approved, but credentials email could not be sent."
                        : "Hospital approved and credentials sent."
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("requests/{id}/reject")]
        public IActionResult Reject(int id, [FromBody] RejectRequest req)
        {
            try
            {
                _service.RejectRequest(id, req.SuperAdminId, req.Reason);
                return Ok(new { message = "Request rejected" });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        private static object MapHospital(Hospital h) => new
        {
            hospitalId = h.getHospitalId(),
            name = h.getName(),
            address = h.getAddress(),
            city = h.getCity(),
            country = h.getCountry(),
            phone = h.getPhone(),
            email = h.getEmail(),
            licenseNumber = h.getLicenseNumber(),
            bedCapacity = h.getBedCapacity(),
            hospitalType = h.getHospitalType(),
            status = h.getStatus(),
            logoUrl = h.getLogoUrl(),
            createdAt = h.getCreatedAt().ToString("yyyy-MM-dd"),
            createdBySuperAdmin = h.getCreatedBySuperAdmin(),
            doctorCount = h.getDoctorCount(),
            patientCount = h.getPatientCount(),
            appointmentCount = h.getAppointmentCount(),
            totalRevenue = h.getTotalRevenue()
        };

        private static object MapRequest(HospitalRequest r) => new
        {
            requestId = r.getRequestId(),
            hospitalName = r.getHospitalName(),
            address = r.getAddress(),
            city = r.getCity(),
            country = r.getCountry(),
            phone = r.getPhone(),
            requesterEmail = r.getRequesterEmail(),
            requesterName = r.getRequesterName(),
            requesterCNIC = r.getRequesterCNIC(),
            licenseNumber = r.getLicenseNumber(),
            hospitalType = r.getHospitalType(),
            bedCapacity = r.getBedCapacity(),
            yearsOperating = r.getYearsOperating(),
            justification = r.getJustification(),
            status = r.getStatus(),
            rejectionReason = r.getRejectionReason(),
            reviewedAt = r.getReviewedAt()?.ToString("yyyy-MM-dd HH:mm"),
            submittedAt = r.getSubmittedAt().ToString("yyyy-MM-dd HH:mm"),
            daysAgo = r.getDaysAgo()
        };

        private static Hospital ToHospital(HospitalDto dto)
        {
            var h = new Hospital();
            h.setName(dto.Name);
            h.setAddress(dto.Address ?? "");
            h.setCity(dto.City ?? "");
            h.setCountry(dto.Country ?? "Pakistan");
            h.setPhone(dto.Phone ?? "");
            h.setEmail(dto.Email ?? "");
            h.setLicenseNumber(dto.LicenseNumber ?? "");
            h.setBedCapacity(dto.BedCapacity);
            h.setHospitalType(dto.HospitalType ?? "Private");
            h.setStatus(dto.Status ?? "Active");
            h.setLogoUrl(dto.LogoUrl ?? "");
            return h;
        }
    }

    public record SuperAdminLoginRequest(string Email, string Password);
    public record HospitalDto(string Name, string? Address, string? City, string? Country, string? Phone,
        string? Email, string LicenseNumber, int BedCapacity, string? HospitalType, string? Status, string? LogoUrl);
    public record StatusRequest(string Status);
    public record AssignAdminRequest(int AdminId, int SuperAdminId);
    public record ReviewRequest(int SuperAdminId);
    public record ApproveRequestBody(int SuperAdminId, string AdminName, string AdminEmail, string AdminPassword);
    public record RejectRequest(int SuperAdminId, string Reason);
}
