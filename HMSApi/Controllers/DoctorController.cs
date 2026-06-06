using HMSApi.Hubs;
using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/doctor")]
    public class DoctorController : ControllerBase
    {
        private readonly DoctorService _service;
        private readonly IHubContext<AppointmentHub> _hubContext;

        public DoctorController(DoctorService service, IHubContext<AppointmentHub> hubContext)
        {
            _service = service;
            _hubContext = hubContext;
        }

        // POST /api/doctor/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest req)
        {
            var doc = _service.Login(req.Email, req.Password);
            if (doc == null) return Unauthorized(new { message = "Invalid credentials" });
            return Ok(new
            {
                doctorId    = doc.getDocId(),
                name        = doc.getName(),
                email       = doc.getEmail(),
                specialty   = doc.getSpecialty(),
                timings     = doc.getAvailability(),
                hospitalId  = doc.getHospitalId()
            });
        }

        // GET /api/doctor/appointments/{doctorId}
        [HttpGet("appointments/{doctorId}")]
        public IActionResult GetAppointments(int doctorId)
        {
            var list = _service.GetAppointments(doctorId);
            return Ok(list.Select(a => new
            {
                appointmentId = a.getAppointmentId(),
                doctorId      = a.getDoctorId(),
                patientId     = a.getPatientId(),
                patientName   = a.getPatientName(),
                date          = a.getDate().ToString("yyyy-MM-dd HH:mm"),
                status        = a.getStatus(),
                notes         = a.getNotes(),
                fee           = a.getFee()
            }));
        }

        // PUT /api/doctor/appointment/status
        [HttpPut("appointment/status")]
        public async Task<IActionResult> UpdateStatus([FromBody] UpdateStatusRequest req)
        {
            _service.UpdateAppointmentStatus(req.AppointmentId, req.Status);

            await _hubContext.Clients.Group("receptionist").SendAsync("AppointmentUpdated", new
            {
                appointmentId = req.AppointmentId,
                status = req.Status,
                updatedAt = DateTime.Now
            });
            await _hubContext.Clients.Group($"doctor-{req.DoctorId}").SendAsync("AppointmentUpdated", new
            {
                appointmentId = req.AppointmentId,
                status = req.Status,
                updatedAt = DateTime.Now
            });

            return Ok(new { message = "Status updated and broadcasted." });
        }

        // PUT /api/doctor/appointment/{id}/notes
        [HttpPut("appointment/{id}/notes")]
        public IActionResult UpdateNotes(int id, [FromBody] UpdateNotesRequest req)
        {
            _service.UpdateAppointmentNotes(id, req.Notes);
            return Ok(new { message = "Notes saved" });
        }

        // PUT /api/doctor/timings
        [HttpPut("timings")]
        public IActionResult UpdateTimings([FromBody] UpdateTimingsRequest req)
        {
            _service.UpdateTimings(req.DoctorId, req.Timings);
            return Ok(new { message = "Timings updated" });
        }

        // GET /api/doctor/stats/{doctorId}
        [HttpGet("stats/{doctorId}")]
        public IActionResult GetStats(int doctorId)
        {
            int total = _service.GetTotalAppointments(doctorId);
            return Ok(new { totalAppointments = total });
        }
    }

    public record LoginRequest(string Email, string Password);
    public record UpdateStatusRequest(int AppointmentId, int DoctorId, string Status);
    public record UpdateNotesRequest(string Notes);
    public record UpdateTimingsRequest(int DoctorId, string Timings);
}
