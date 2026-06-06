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
            if (ph == null) return Unauthorized(new { message = "Invalid credentials" });
            return Ok(new
            {
                pharmacistId = ph.getPharmacistId(),
                name         = ph.getName(),
                email        = ph.getEmail()
            });
        }

        // GET /api/pharmacist/inventory
        [HttpGet("inventory")]
        public IActionResult GetInventory()
        {
            var list = _service.GetInventory();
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
            var m = new Medicine();
            m.setName(req.Name);
            m.setQuantity(req.Quantity);
            m.setPrice(req.Price);
            m.setExpiryDate(req.ExpiryDate);
            bool ok = _service.AddMedicine(m);
            return ok ? Ok(new { message = "Medicine added" }) : BadRequest(new { message = "Failed to add" });
        }

        // PUT /api/pharmacist/medicine/{id}
        [HttpPut("medicine/{id}")]
        public IActionResult UpdateMedicine(int id, [FromBody] MedicineRequest req)
        {
            var m = new Medicine();
            m.setMedicineId(id);
            m.setName(req.Name);
            m.setQuantity(req.Quantity);
            m.setPrice(req.Price);
            m.setExpiryDate(req.ExpiryDate);
            bool ok = _service.UpdateMedicine(m);
            return ok ? Ok(new { message = "Medicine updated" }) : NotFound(new { message = "Medicine not found" });
        }

        // DELETE /api/pharmacist/medicine/{id}
        [HttpDelete("medicine/{id}")]
        public IActionResult RemoveMedicine(int id)
        {
            bool ok = _service.RemoveMedicine(id);
            return ok ? Ok(new { message = "Medicine removed" }) : NotFound(new { message = "Medicine not found" });
        }

        // GET /api/pharmacist/expiry-alerts
        [HttpGet("expiry-alerts")]
        public IActionResult GetExpiryAlerts([FromQuery] int days = 30, [FromQuery] bool expiredOnly = false)
        {
            var alerts = _service.GetExpiryAlerts(days, expiredOnly);
            return Ok(alerts.Select(m => new
            {
                medicineId = m.getMedicineId(),
                name       = m.getName(),
                quantity   = m.getQuantity(),
                price      = m.getPrice(),
                expiryDate = m.getExpiryDate().ToString("yyyy-MM-dd")
            }));
        }

        // GET /api/pharmacist/expiry-count
        [HttpGet("expiry-count")]
        public IActionResult GetExpiryCount()
        {
            var count = _service.GetExpiryAlertCount();
            return Ok(new { count });
        }
    }

    public record PharmLoginRequest(string Email, string Password);
    public record MedicineRequest(string Name, int Quantity, decimal Price, DateTime ExpiryDate);
}
