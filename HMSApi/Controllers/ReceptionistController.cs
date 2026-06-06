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
            if (rec == null) return Unauthorized(new { message = "Invalid credentials or no hospital assigned." });
            return Ok(new
            {
                receptionistId = rec.getReceptionistId(),
                name           = rec.getName(),
                email          = rec.getEmail(),
                hospitalId     = rec.getHospitalId(),
                hospitalName   = rec.getHospitalName()
            });
        }

        // POST /api/receptionist/patient
        [HttpPost("patient")]
        public IActionResult CreatePatient([FromBody] CreatePatientRequest req)
        {
            if (req.HospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var p = new Patient();
            p.setName(req.Name);
            p.setEmail(req.Email);
            p.setPassword(req.Password);
            p.setPhone(req.Phone);
            p.setHospitalId(req.HospitalId);
            bool ok = _service.CreatePatientAccount(p);
            return ok ? Ok(new { message = "Patient account created" }) : BadRequest(new { message = "Failed. Email may exist." });
        }

        // POST /api/receptionist/appointment
        [HttpPost("appointment")]
        public IActionResult AddAppointment([FromBody] RecAppointmentRequest req)
        {
            var doctor = _doctorService.GetById(req.DoctorId);
            if (doctor == null) return BadRequest(new { message = "Doctor not found" });
            if (req.HospitalId > 0 && doctor.getHospitalId() != req.HospitalId)
                return BadRequest(new { message = "Doctor does not belong to this hospital" });

            var a = new Appointment();
            a.setDoctorId(req.DoctorId);
            a.setPatientId(req.PatientId);
            a.setPatientName(req.PatientName);
            a.setDate(req.Date);
            a.setNotes(req.Notes ?? "");
            a.setFee(doctor.getConsultationFee());
            if (req.HospitalId > 0) a.setHospitalId(req.HospitalId);
            bool ok = _service.AddAppointment(a);
            return ok ? Ok(new { message = "Appointment added" }) : BadRequest(new { message = "Failed" });
        }

        // GET /api/receptionist/doctors?hospitalId=
        [HttpGet("doctors")]
        public IActionResult GetDoctors([FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            return Ok(_doctorService.GetByHospital(hospitalId).Select(d => new
            {
                doctorId        = d.getDocId(),
                name            = d.getName(),
                specialty       = d.getSpecialty(),
                timings         = d.getAvailability(),
                consultationFee = d.getConsultationFee()
            }));
        }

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

        // GET /api/receptionist/appointments?hospitalId=
        [HttpGet("appointments")]
        public IActionResult GetAllAppointments([FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var list = _service.GetAppointmentsByHospital(hospitalId);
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

        // GET /api/receptionist/history/{patientId}?hospitalId=
        [HttpGet("history/{patientId}")]
        public IActionResult GetHistory(int patientId, [FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var list = _service.GetPatientHistory(patientId, hospitalId);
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

        // GET /api/receptionist/history?hospitalId=
        [HttpGet("history")]
        public IActionResult GetAllHistory([FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var list = _service.GetAllPatientHistory(hospitalId);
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
            if (req.HospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var h = new PatientHistory();
            h.setPatientId(req.PatientId);
            h.setDoctorId(req.DoctorId);
            h.setDate(req.Date);
            h.setDiagnosis(req.Diagnosis);
            h.setPrescription(req.Prescription);
            h.setHospitalId(req.HospitalId);
            bool ok = _service.AddPatientHistory(h);
            return ok ? Ok(new { message = "History added" }) : BadRequest(new { message = "Failed" });
        }
    }

    public record RecLoginRequest(string Email, string Password);
    public record CreatePatientRequest(string Name, string Email, string Password, string Phone, int HospitalId);
    public record RecAppointmentRequest(int DoctorId, int PatientId, string PatientName, DateTime Date, string? Notes, int HospitalId);
    public record AddHistoryRequest(int PatientId, int DoctorId, DateTime Date, string Diagnosis, string Prescription, int HospitalId);
    public record RecStatusRequest(string Status);
}
