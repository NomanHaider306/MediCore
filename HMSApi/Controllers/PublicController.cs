using HMSApi.Models;
using HMSApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace HMSApi.Controllers
{
    [ApiController]
    [Route("api")]
    public class PublicController : ControllerBase
    {
        private readonly SuperAdminService _service;
        public PublicController(SuperAdminService service) { _service = service; }

        // GET /api/hospitals — active hospitals for patient booking
        [HttpGet("hospitals")]
        public IActionResult GetActiveHospitals() =>
            Ok(_service.GetActiveHospitals().Select(h => new
            {
                hospitalId   = h.getHospitalId(),
                name         = h.getName(),
                city         = h.getCity(),
                address      = h.getAddress(),
                hospitalType = h.getHospitalType(),
                doctorCount  = h.getDoctorCount()
            }));

        [HttpPost("hospital-request")]
        public IActionResult SubmitHospitalRequest([FromBody] HospitalRequestDto req)
        {
            try
            {
                var model = new HospitalRequest();
                model.setHospitalName(req.HospitalName);
                model.setAddress(req.Address ?? "");
                model.setCity(req.City ?? "");
                model.setCountry(req.Country ?? "Pakistan");
                model.setPhone(req.Phone ?? "");
                model.setRequesterEmail(req.RequesterEmail);
                model.setRequesterName(req.RequesterName);
                model.setRequesterCNIC(req.RequesterCNIC);
                model.setLicenseNumber(req.LicenseNumber);
                model.setHospitalType(req.HospitalType ?? "Private");
                model.setBedCapacity(req.BedCapacity);
                model.setYearsOperating(req.YearsOperating);
                model.setJustification(req.Justification ?? "");

                int requestId = _service.SubmitRequest(model);
                return Ok(new
                {
                    requestId,
                    message = "Application submitted successfully. You will be notified within 2–3 business days."
                });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }

    public record HospitalRequestDto(
        string HospitalName, string? Address, string? City, string? Country, string? Phone,
        string RequesterEmail, string RequesterName, string RequesterCNIC, string LicenseNumber,
        string? HospitalType, int BedCapacity, int YearsOperating, string? Justification);
}
