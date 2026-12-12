namespace CounterQuote.Api.Pricing;

// Sample shop rates in US dollars. A real shop would change these to its own.
public static class RateSheet
{
    // Installed price per square foot.
    public static readonly Dictionary<string, decimal> Materials = new()
    {
        ["Granite"] = 65, ["Quartz"] = 75, ["Marble"] = 100
    };

    // Price per linear foot of finished edge.
    public static readonly Dictionary<string, decimal> Edges = new()
    {
        ["Eased"] = 0, ["Bevel"] = 8, ["Bullnose"] = 12, ["Ogee"] = 20
    };

    public const decimal UndermountSink = 250;
    public const decimal DropInSink = 125;
    public const decimal Cooktop = 150;
    public const decimal FaucetHole = 35;
    public const decimal ShapedCorner = 25;

    public const decimal BacksplashHeightIn = 4;
    public const decimal MinimumSqFt = 25;
    public const decimal SlabLengthIn = 120;
    public const decimal SlabWidthIn = 55;
}
