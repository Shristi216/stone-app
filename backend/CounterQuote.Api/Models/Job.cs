using System.ComponentModel.DataAnnotations;

namespace CounterQuote.Api.Models;

public class Job
{
    public int Id { get; set; }

    [Required]
    public string CustomerName { get; set; } = "";

    public string Material { get; set; } = "";

    public DateTime CreatedDate { get; set; }

    // The drawing and its options, saved as one piece of JSON.
    public string? DesignJson { get; set; }

    // The price when the design was saved, so later rate changes don't alter it.
    public decimal? QuotedTotal { get; set; }
}
