using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/patient")]
    public class PatientController : ControllerBase
    {
        private readonly PatientService _patientService;
        private readonly DoctorService _doctorService;

        public PatientController(PatientService patientService, DoctorService doctorService)
        {
            _patientService = patientService;
            _doctorService  = doctorService;
        }

        // POST /api/patient/signup
        [HttpPost("signup")]
        public IActionResult SignUp([FromBody] PatientSignUpRequest req)
        {
            var patient = new Patient();
            patient.setName(req.Name);
            patient.setEmail(req.Email);
            patient.setPassword(req.Password);
            patient.setPhone(req.Phone);
            if (req.HospitalId.HasValue && req.HospitalId.Value > 0)
                patient.setHospitalId(req.HospitalId.Value);

            bool success = _patientService.SignUp(patient);
            if (!success) return BadRequest(new { message = "Sign up failed. Email may already exist." });
            return Ok(new { message = "Account created successfully" });
        }

        // POST /api/patient/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] PatientLoginRequest req)
        {
            var patient = _patientService.Login(req.Email, req.Password);
            if (patient == null) return Unauthorized(new { message = "Invalid credentials" });
            return Ok(new
            {
                patientId  = patient.getPatientId(),
                name       = patient.getName(),
                email      = patient.getEmail(),
                phone      = patient.getPhone(),
                hospitalId = patient.getHospitalId() > 0 ? (int?)patient.getHospitalId() : null
            });
        }

        // POST /api/patient/book
        [HttpPost("book")]
        public IActionResult BookAppointment([FromBody] BookAppointmentRequest req)
        {
            // Auto-fetch the doctor's consultation fee — patients don't set their own fee
            var doctor = _doctorService.GetById(req.DoctorId);
            if (doctor == null) return BadRequest(new { message = "Doctor not found" });
            if (doctor.getHospitalId() <= 0)
                return BadRequest(new { message = "Doctor is not assigned to a hospital" });

            var appointment = new Appointment();
            appointment.setDoctorId(req.DoctorId);
            appointment.setPatientId(req.PatientId);
            appointment.setPatientName(req.PatientName);
            appointment.setDate(req.Date);
            appointment.setNotes(req.Notes ?? "");
            appointment.setFee(doctor.getConsultationFee());

            bool success = _patientService.BookAppointment(appointment);
            if (!success) return BadRequest(new { message = "Booking failed" });
            return Ok(new { message = "Appointment booked successfully" });
        }

        // PUT /api/patient/cancel/{appointmentId}/{patientId}
        [HttpPut("cancel/{appointmentId}/{patientId}")]
        public IActionResult CancelAppointment(int appointmentId, int patientId)
        {
            bool success = _patientService.CancelAppointment(appointmentId, patientId);
            if (!success) return BadRequest(new { message = "Cancellation failed" });
            return Ok(new { message = "Appointment cancelled" });
        }

        // GET /api/patient/appointments/{patientId}
        [HttpGet("appointments/{patientId}")]
        public IActionResult GetMyAppointments(int patientId)
        {
            var list = _patientService.GetMyAppointments(patientId);
            return Ok(list.Select(a => new
            {
                appointmentId = a.getAppointmentId(),
                doctorId      = a.getDoctorId(),
                patientName   = a.getPatientName(),
                date          = a.getDate().ToString("yyyy-MM-dd HH:mm"),
                status        = a.getStatus(),
                notes         = a.getNotes(),
                fee           = a.getFee()
            }));
        }

        // GET /api/patient/doctors?hospitalId=
        [HttpGet("doctors")]
        public IActionResult GetDoctors([FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var list = _doctorService.GetByHospital(hospitalId);
            return Ok(list.Select(d => new
            {
                doctorId        = d.getDocId(),
                name            = d.getName(),
                specialty       = d.getSpecialty(),
                timings         = d.getAvailability(),
                consultationFee = d.getConsultationFee(),
                hospitalId      = d.getHospitalId()
            }));
        }

        // GET /api/patient/doctor/{id}
        [HttpGet("doctor/{id}")]
        public IActionResult GetDoctor(int id)
        {
            var d = _doctorService.GetById(id);
            if (d == null) return NotFound();
            return Ok(new
            {
                doctorId        = d.getDocId(),
                name            = d.getName(),
                email           = d.getEmail(),
                specialty       = d.getSpecialty(),
                timings         = d.getAvailability(),
                consultationFee = d.getConsultationFee()
            });
        }

        // GET /api/patient/doctor/{id}/slots?date=YYYY-MM-DD
        [HttpGet("doctor/{id}/slots")]
        public IActionResult GetAvailableSlots(int id, [FromQuery] string date)
        {
            if (!DateTime.TryParse(date, out var parsedDate))
                return BadRequest(new { message = "Invalid date format. Use YYYY-MM-DD." });

            var bookedTimes = _doctorService.GetBookedTimes(id, parsedDate);
            return Ok(new { bookedSlots = bookedTimes });
        }
    }

    public record PatientSignUpRequest(string Name, string Email, string Password, string Phone, int? HospitalId = null);
    public record PatientLoginRequest(string Email, string Password);
    public record BookAppointmentRequest(int DoctorId, int PatientId, string PatientName, DateTime Date, string? Notes);
}
