using CounterQuote.Api.Controllers;
using CounterQuote.Api.Data;
using CounterQuote.Api.Models;
using CounterQuote.Api.Pricing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace CounterQuote.Api.Tests;

public class JobsControllerTests : IDisposable
{
    private readonly SqliteConnection _connection = new("Data Source=:memory:");

    public JobsControllerTests()
    {
        _connection.Open();
        using AppDbContext db = CreateDb();
        db.Database.Migrate();
    }

    public void Dispose() => _connection.Dispose();

    private AppDbContext CreateDb() => new(new DbContextOptionsBuilder<AppDbContext>().UseSqlite(_connection).Options);

    [Fact]
    public async Task Created_job_can_be_read_back()
    {
        using (AppDbContext db = CreateDb())
            await new JobsController(db).Create(new Job { CustomerName = "Rivera", Material = "Quartz" });

        using AppDbContext readDb = CreateDb();
        Job job = Assert.Single(await new JobsController(readDb).GetAll());
        Assert.Equal("Rivera", job.CustomerName);
        Assert.Equal("Quartz", job.Material);
    }

    [Fact]
    public async Task Updating_a_job_saves_the_changes_and_keeps_its_created_date()
    {
        using AppDbContext db = CreateDb();
        db.Jobs.Add(new Job { CustomerName = "Rivera", Material = "Quartz", CreatedDate = new DateTime(2026, 1, 2) });
        db.SaveChanges();
        int id = db.Jobs.Single().Id;

        await new JobsController(db).Update(id, new Job { CustomerName = "Rivera", Material = "Marble" });

        using AppDbContext readDb = CreateDb();
        Job job = readDb.Jobs.Single();
        Assert.Equal("Marble", job.Material);
        Assert.Equal(new DateTime(2026, 1, 2), job.CreatedDate);
    }

    private static CounterDesign Design => new()
    {
        Shape = CounterShape.Rectangle, Material = "Marble", LengthA = 96, DepthA = 25.5m
    };

    private int AddJob()
    {
        using AppDbContext db = CreateDb();
        Job job = new() { CustomerName = "Rivera", Material = "Quartz" };
        db.Jobs.Add(job);
        db.SaveChanges();
        return job.Id;
    }

    [Fact]
    public async Task Saved_design_keeps_its_price_even_when_the_job_is_edited()
    {
        int id = AddJob();
        using (AppDbContext db = CreateDb())
            await new JobsController(db).SaveDesign(id, Design);
        using (AppDbContext db = CreateDb())
            await new JobsController(db).Update(id, new Job { CustomerName = "Rivera-Lee", Material = "Marble" });

        using AppDbContext readDb = CreateDb();
        Job job = readDb.Jobs.Single();
        Assert.Contains("\"lengthA\":96", job.DesignJson);
        Assert.Equal(2500m, job.QuotedTotal);
    }

    [Fact]
    public async Task Invalid_design_is_not_saved()
    {
        int id = AddJob();
        using (AppDbContext db = CreateDb())
            await new JobsController(db).SaveDesign(id, Design with { LengthA = 0 });

        using AppDbContext readDb = CreateDb();
        Assert.Null(readDb.Jobs.Single().DesignJson);
    }
}
