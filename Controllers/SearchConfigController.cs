using Microsoft.AspNetCore.Mvc;

namespace Fall2025_Project2_snkyemba.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SearchConfigController : ControllerBase
    {
        private readonly IConfiguration _config;

        public SearchConfigController(IConfiguration configuration)
        {
            _config = configuration;
        }

        [HttpGet]
        public IActionResult GetConfig()
        {
            var apiKey = _config["GoogleSearch:ApiKey"] ?? throw new Exception("API Key not found in secrets");
            var searchEngineId = _config["GoogleSearch:SearchEngineId"] ?? throw new Exception("Search Engine ID not found in secrets");

            return Ok(new
            {
                apiKey = apiKey,
                searchEngineId = searchEngineId
            });
        }
    }
}