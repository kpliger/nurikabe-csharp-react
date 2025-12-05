using Azure;
using Azure.Core;
using Microsoft.AspNetCore.Mvc;
using nurikabe_csharp_react.Server.Models;

namespace nurikabe_csharp_react.Server.Controllers
{

    public class ApiBody
    {
        public string date { get; set; }
        public string difficulty { get; set; }
    }

    [ApiController]
    //[Route("[controller]")]
    public class NurikabeApiController : Controller
    {
        [HttpPost("fetchapi")]
        public async Task<string> fetchapi([FromBody] ApiBody req)
        {
            string responseBody;
            HttpClient client = new HttpClient();
            string url = "https://puzzlemadness.co.uk/api/user/data/nurikabe/" + req.difficulty + "/"+ req.date;
            HttpResponseMessage response = await client.GetAsync(url);
            responseBody = await response.Content.ReadAsStringAsync();
            return responseBody;

        }

    }
}
