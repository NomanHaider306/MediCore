using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/receptionist")]
    public class ReceptionistController : ControllerBase
    {
        private readonly ReceptionistService _service;
        private readonly DoctorService _doctorService;
        public ReceptionistController(ReceptionistService service, DoctorService doctorService)
        {
            _service = service;
            _doctorService = doctorService;
        }

        // POST /api/receptionist/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] RecLoginRequest req)
        {
            var rec = _service.Login(req.Email, req.Password);
            if (rec == null) return Unauthorized(new { message = "Invalid credentials" });
            return Ok(new
            {
                receptionistId = rec.getReceptionistId(),
                name           = rec.getName(),
                email          = rec.getEmail()
            });
        }

        // POST /api/receptionist/patient
        [HttpPost("patient")]
        public IActionResult CreatePatient([FromBody] CreatePatientRequest req)
        {
            var p = new Patient();
            p.setName(req.Name);
            p.setEmail(req.Email);
            p.setPassword(req.Password);
            p.setPhone(req.Phone);
            bool ok = _service.CreatePatientAccount(p);
            return ok ? Ok(new { message = "Patient account created" }) : BadRequest(new { message = "Failed. Email may exist." });
        }

        // POST /api/receptionist/appointment
        [HttpPost("appointment")]
        public IActionResult AddAppointment([FromBody] RecAppointmentRequest req)
        {
            var doctor = _doctorService.GetById(req.DoctorId);
            if (doctor == null) return BadRequest(new { message = "Doctor not found" });

            var a = new Appointment();
            a.setDoctorId(req.DoctorId);
            a.setPatientId(req.PatientId);
            a.setPatientName(req.PatientName);
            a.setDate(req.Date);
            a.setNotes(req.Notes ?? "");
            a.setFee(doctor.getConsultationFee());
            bool ok = _service.AddAppointment(a);
            return ok ? Ok(new { message = "Appointment added" }) : BadRequest(new { message = "Failed" });
        }

        // GET /api/receptionist/doctors
        [HttpGet("doctors")]
        public IActionResult GetDoctors() =>
            Ok(_doctorService.GetAll().Select(d => new
            {
                doctorId        = d.getDocId(),
                name            = d.getName(),
                specialty       = d.getSpecialty(),
                timings         = d.getAvailability(),
                consultationFee = d.getConsultationFee()
            }));

        // PUT /api/receptionist/cancel/{appointmentId}
        [HttpPut("cancel/{appointmentId}")]
        public IActionResult CancelAppointment(int appointmentId)
        {
            bool ok = _service.CancelAppointment(appointmentId);
            return ok ? Ok(new { message = "Appointment cancelled" }) : NotFound(new { message = "Not found" });
        }

        // PUT /api/receptionist/appointment/{id}/status
        [HttpPut("appointment/{id}/status")]
        public IActionResult UpdateStatus(int id, [FromBody] RecStatusRequest req)
        {
            bool ok = _service.UpdateAppointmentStatus(id, req.Status);
            return ok ? Ok(new { message = "Status updated" }) : NotFound(new { message = "Appointment not found" });
        }

        // GET /api/receptionist/appointments
        [HttpGet("appointments")]
        public IActionResult GetAllAppointments()
        {
            var list = _service.GetAllAppointments();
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

        // GET /api/receptionist/history/{patientId}
        [HttpGet("history/{patientId}")]
        public IActionResult GetHistory(int patientId)
        {
            var list = _service.GetPatientHistory(patientId);
            return Ok(list.Select(h => new
            {
                historyId    = h.getHistoryId(),
                patientId    = h.getPatientId(),
                doctorId     = h.getDoctorId(),
                date         = h.getDate().ToString("yyyy-MM-dd"),
                diagnosis    = h.getDiagnosis(),
                prescription = h.getPrescription()
            }));
        }

        // GET /api/receptionist/history  — all patient history records
        [HttpGet("history")]
        public IActionResult GetAllHistory()
        {
            var list = _service.GetAllPatientHistory();
            return Ok(list.Select(h => new
            {
                historyId    = h.getHistoryId(),
                patientId    = h.getPatientId(),
                doctorId     = h.getDoctorId(),
                date         = h.getDate().ToString("yyyy-MM-dd"),
                diagnosis    = h.getDiagnosis(),
                prescription = h.getPrescription()
            }));
        }

        // POST /api/receptionist/history
        [HttpPost("history")]
        public IActionResult AddHistory([FromBody] AddHistoryRequest req)
        {
            var h = new PatientHistory();
            h.setPatientId(req.PatientId);
            h.setDoctorId(req.DoctorId);
            h.setDate(req.Date);
            h.setDiagnosis(req.Diagnosis);
            h.setPrescription(req.Prescription);
            bool ok = _service.AddPatientHistory(h);
            return ok ? Ok(new { message = "History added" }) : BadRequest(new { message = "Failed" });
        }
    }

    public record RecLoginRequest(string Email, string Password);
    public record CreatePatientRequest(string Name, string Email, string Password, string Phone);
    public record RecAppointmentRequest(int DoctorId, int PatientId, string PatientName, DateTime Date, string? Notes);
    public record AddHistoryRequest(int PatientId, int DoctorId, DateTime Date, string Diagnosis, string Prescription);
    public record RecStatusRequest(string Status);
}
