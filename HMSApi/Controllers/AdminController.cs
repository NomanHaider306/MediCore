using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/admin")]
    public class AdminController : ControllerBase
    {
        private readonly AdminService _service;
        public AdminController(AdminService service) { _service = service; }

        // POST /api/admin/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] AdminLoginRequest req)
        {
            var admin = _service.Login(req.Name, req.Password);
            if (admin == null) return Unauthorized(new { message = "Invalid admin credentials" });
            return Ok(new { adminId = admin.getAdminId(), name = admin.getName() });
        }

        // ── Doctors ──────────────────────────────────────────────
        // GET /api/admin/doctors
        [HttpGet("doctors")]
        public IActionResult GetDoctors() =>
            Ok(_service.GetAllDoctors().Select(d => new
            {
                doctorId        = d.getDocId(),
                name            = d.getName(),
                email           = d.getEmail(),
                specialty       = d.getSpecialty(),
                timings         = d.getAvailability(),
                consultationFee = d.getConsultationFee()
            }));

        // POST /api/admin/doctor
        [HttpPost("doctor")]
        public IActionResult AddDoctor([FromBody] AddDoctorRequest req)
        {
            var d = new Doctor();
            d.setName(req.Name);
            d.setEmail(req.Email);
            d.setPassword(req.Password);
            d.setSpecialty(req.Specialty);
            d.setAvailability(req.Timings);
            d.setConsultationFee(req.ConsultationFee);
            bool ok = _service.AddDoctor(d);
            return ok ? Ok(new { message = "Doctor added" }) : BadRequest(new { message = "Failed to add doctor" });
        }

        // DELETE /api/admin/doctor/{id}
        [HttpDelete("doctor/{id}")]
        public IActionResult RemoveDoctor(int id)
        {
            bool ok = _service.RemoveDoctor(id);
            return ok ? Ok(new { message = "Doctor removed" }) : NotFound(new { message = "Doctor not found" });
        }

        // ── Pharmacists ──────────────────────────────────────────
        // GET /api/admin/pharmacists
        [HttpGet("pharmacists")]
        public IActionResult GetPharmacists() =>
            Ok(_service.GetAllPharmacists().Select(p => new
            {
                pharmacistId = p.getPharmacistId(),
                name         = p.getName(),
                email        = p.getEmail()
            }));

        // POST /api/admin/pharmacist
        [HttpPost("pharmacist")]
        public IActionResult AddPharmacist([FromBody] AddStaffRequest req)
        {
            var p = new Pharmacist();
            p.setName(req.Name);
            p.setEmail(req.Email);
            p.setPassword(req.Password);
            bool ok = _service.AddPharmacist(p);
            return ok ? Ok(new { message = "Pharmacist added" }) : BadRequest(new { message = "Failed" });
        }

        // DELETE /api/admin/pharmacist/{id}
        [HttpDelete("pharmacist/{id}")]
        public IActionResult RemovePharmacist(int id)
        {
            bool ok = _service.RemovePharmacist(id);
            return ok ? Ok(new { message = "Pharmacist removed" }) : NotFound();
        }

        // ── Receptionists ────────────────────────────────────────
        // GET /api/admin/receptionists
        [HttpGet("receptionists")]
        public IActionResult GetReceptionists() =>
            Ok(_service.GetAllReceptionists().Select(r => new
            {
                receptionistId = r.getReceptionistId(),
                name           = r.getName(),
                email          = r.getEmail()
            }));

        // POST /api/admin/receptionist
        [HttpPost("receptionist")]
        public IActionResult AddReceptionist([FromBody] AddStaffRequest req)
        {
            var rec = new Receptionist();
            rec.setName(req.Name);
            rec.setEmail(req.Email);
            rec.setPassword(req.Password);
            bool ok = _service.AddReceptionist(rec);
            return ok ? Ok(new { message = "Receptionist added" }) : BadRequest(new { message = "Failed" });
        }

        // DELETE /api/admin/receptionist/{id}
        [HttpDelete("receptionist/{id}")]
        public IActionResult RemoveReceptionist(int id)
        {
            bool ok = _service.RemoveReceptionist(id);
            return ok ? Ok(new { message = "Receptionist removed" }) : NotFound();
        }

        // ── Revenue ───────────────────────────────────────────────
        // GET /api/admin/revenue
        [HttpGet("revenue")]
        public IActionResult GetRevenue() => Ok(_service.GetRevenueReport());

        // GET /api/admin/analytics
        [HttpGet("analytics")]
        public IActionResult GetAnalytics()
        {
            var data = _service.GetRevenueAnalytics();
            return Ok(data);
        }
    }

    public record AdminLoginRequest(string Name, string Password);
    public record AddDoctorRequest(string Name, string Email, string Password, string Specialty, string Timings, decimal ConsultationFee = 100.00m);
    public record AddStaffRequest(string Name, string Email, string Password);
}
