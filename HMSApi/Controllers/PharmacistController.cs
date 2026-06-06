using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/pharmacist")]
    public class PharmacistController : ControllerBase
    {
        private readonly PharmacistService _service;
        public PharmacistController(PharmacistService service) { _service = service; }

        // POST /api/pharmacist/login
        [HttpPost("login")]
        public IActionResult Login([FromBody] PharmLoginRequest req)
        {
            var ph = _service.Login(req.Email, req.Password);
            if (ph == null) return Unauthorized(new { message = "Invalid credentials or no hospital assigned." });
            return Ok(new
            {
                pharmacistId = ph.getPharmacistId(),
                name         = ph.getName(),
                email        = ph.getEmail(),
                hospitalId   = ph.getHospitalId(),
                hospitalName = ph.getHospitalName()
            });
        }

        // GET /api/pharmacist/inventory?hospitalId=
        [HttpGet("inventory")]
        public IActionResult GetInventory([FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var list = _service.GetInventory(hospitalId);
            return Ok(list.Select(m => new
            {
                medicineId = m.getMedicineId(),
                name       = m.getName(),
                quantity   = m.getQuantity(),
                price      = m.getPrice(),
                expiryDate = m.getExpiryDate().ToString("yyyy-MM-dd")
            }));
        }

        // POST /api/pharmacist/medicine
        [HttpPost("medicine")]
        public IActionResult AddMedicine([FromBody] MedicineRequest req)
        {
            if (req.HospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var m = new Medicine();
            m.setName(req.Name);
            m.setQuantity(req.Quantity);
            m.setPrice(req.Price);
            m.setExpiryDate(req.ExpiryDate);
            m.setHospitalId(req.HospitalId);
            bool ok = _service.AddMedicine(m);
            return ok ? Ok(new { message = "Medicine added" }) : BadRequest(new { message = "Failed to add" });
        }

        // PUT /api/pharmacist/medicine/{id}
        [HttpPut("medicine/{id}")]
        public IActionResult UpdateMedicine(int id, [FromBody] MedicineRequest req)
        {
            if (req.HospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var m = new Medicine();
            m.setMedicineId(id);
            m.setName(req.Name);
            m.setQuantity(req.Quantity);
            m.setPrice(req.Price);
            m.setExpiryDate(req.ExpiryDate);
            m.setHospitalId(req.HospitalId);
            bool ok = _service.UpdateMedicine(m);
            return ok ? Ok(new { message = "Medicine updated" }) : NotFound(new { message = "Medicine not found" });
        }

        // DELETE /api/pharmacist/medicine/{id}?hospitalId=
        [HttpDelete("medicine/{id}")]
        public IActionResult RemoveMedicine(int id, [FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            bool ok = _service.RemoveMedicine(id, hospitalId);
            return ok ? Ok(new { message = "Medicine removed" }) : NotFound(new { message = "Medicine not found" });
        }

        // GET /api/pharmacist/expiry-alerts?hospitalId=
        [HttpGet("expiry-alerts")]
        public IActionResult GetExpiryAlerts([FromQuery] int hospitalId, [FromQuery] int days = 30, [FromQuery] bool expiredOnly = false)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var alerts = _service.GetExpiryAlerts(hospitalId, days, expiredOnly);
            return Ok(alerts.Select(m => new
            {
                medicineId = m.getMedicineId(),
                name       = m.getName(),
                quantity   = m.getQuantity(),
                price      = m.getPrice(),
                expiryDate = m.getExpiryDate().ToString("yyyy-MM-dd")
            }));
        }

        // GET /api/pharmacist/expiry-count?hospitalId=
        [HttpGet("expiry-count")]
        public IActionResult GetExpiryCount([FromQuery] int hospitalId)
        {
            if (hospitalId <= 0)
                return BadRequest(new { message = "HospitalId is required" });
            var count = _service.GetExpiryAlertCount(hospitalId);
            return Ok(new { count });
        }
    }

    public record PharmLoginRequest(string Email, string Password);
    public record MedicineRequest(string Name, int Quantity, decimal Price, DateTime ExpiryDate, int HospitalId);
}
