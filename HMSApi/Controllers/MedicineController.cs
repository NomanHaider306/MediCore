using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api/medicine")]
    public class MedicineController : ControllerBase
    {
        private readonly MedicineService _service;
        public MedicineController(MedicineService service) { _service = service; }

        // GET /api/medicine
        [HttpGet]
        public IActionResult GetAll()
        {
            var list = _service.GetAll();
            return Ok(list.Select(m => new
            {
                medicineId = m.getMedicineId(),
                name       = m.getName(),
                quantity   = m.getQuantity(),
                price      = m.getPrice(),
                expiryDate = m.getExpiryDate().ToString("yyyy-MM-dd")
            }));
        }
    }
}
