using Microsoft.AspNetCore.Mvc;
using PingMe.Api.Data;

namespace PingMe.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class HealthController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new { 
                status = "healthy", 
                timestamp = DateTime.UtcNow,
                message = "PingMe API is running!"
            });
        }

        [HttpGet("database")]
        public IActionResult Database([FromServices] ChatDbContext context)
        {
            try
            {
                var canConnect = context.Database.CanConnect();
                return Ok(new { 
                    status = canConnect ? "healthy" : "unhealthy",
                    database = "connected",
                    timestamp = DateTime.UtcNow
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { 
                    status = "unhealthy", 
                    error = ex.Message,
                    timestamp = DateTime.UtcNow
                });
            }
        }
    }
}