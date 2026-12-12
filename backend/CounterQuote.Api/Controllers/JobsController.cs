using System.Text.Json;
using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using CounterQuote.Api.Pricing;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CounterQuote.Api.Controllers;

[ApiController]
[Route("api/jobs")]
public class JobsController(AppDbContext db) : ControllerBase
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    [HttpGet]
    public async Task<List<Job>> GetAll() => await db.Jobs.AsNoTracking().OrderByDescending(j => j.Id).ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Job>> Get(int id)
    {
        Job? job = await db.Jobs.FindAsync(id);
        return job is null ? NotFound() : job;
    }

    [HttpPost]
    public async Task<ActionResult<Job>> Create(Job job)
    {
        job.Id = 0;
        job.CreatedDate = DateTime.UtcNow;
        job.DesignJson = null;
        job.QuotedTotal = null;
        db.Jobs.Add(job);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = job.Id }, job);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<Job>> Update(int id, Job changes)
    {
        Job? job = await db.Jobs.FindAsync(id);
        if (job is null)
            return NotFound();

        changes.Id = id;
        changes.CreatedDate = job.CreatedDate;
        // Only SaveDesign may change these two.
        changes.DesignJson = job.DesignJson;
        changes.QuotedTotal = job.QuotedTotal;
        db.Entry(job).CurrentValues.SetValues(changes);
        await db.SaveChangesAsync();
        return job;
    }

    // The server works out the price itself, so a saved total can always be trusted.
    [HttpPut("{id:int}/design")]
    public async Task<ActionResult<Job>> SaveDesign(int id, CounterDesign design)
    {
        Job? job = await db.Jobs.FindAsync(id);
        if (job is null)
            return NotFound();

        List<string> errors = PriceCalculator.Validate(design);
        if (errors.Count > 0)
        {
            foreach (string error in errors)
                ModelState.AddModelError(nameof(design), error);
            return ValidationProblem(ModelState);
        }

        job.Material = design.Material;
        job.DesignJson = JsonSerializer.Serialize(design, Json);
        job.QuotedTotal = PriceCalculator.Calculate(design).Total;
        await db.SaveChangesAsync();
        return job;
    }
}
