using CounterQuote.Api.Pricing;
using Microsoft.AspNetCore.Mvc;

namespace CounterQuote.Api.Controllers;

[ApiController]
[Route("api/quote")]
public class QuoteController : ControllerBase
{
    [HttpPost]
    public ActionResult<Quote> Calculate(CounterDesign design)
    {
        List<string> errors = PriceCalculator.Validate(design);
        if (errors.Count == 0)
            return PriceCalculator.Calculate(design);

        foreach (string error in errors)
            ModelState.AddModelError(nameof(design), error);
        return ValidationProblem(ModelState);
    }
}
