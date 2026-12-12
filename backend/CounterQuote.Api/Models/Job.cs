using System.ComponentModel.DataAnnotations;

namespace CounterQuote.Api.Models;

public class Job
{
    public int Id { get; set; }

    [Required]
    public string CustomerName { get; set; } = "";

    public string Material { get; set; } = "";

    public DateTime CreatedDate { get; set; }

    // The saved drawing and options.
    public string? DesignJson { get; set; }

    // Price at save time. Later rate changes do not affect it.
    public decimal? QuotedTotal { get; set; }
}
