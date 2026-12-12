namespace CounterQuote.Api.Pricing;

public record QuoteLine(string Label, decimal Quantity, string Unit, decimal Rate, decimal Amount);

public record Quote(List<QuoteLine> Lines, decimal Total, decimal AreaSqFt, List<Point> Outline, List<string> Warnings);

public static class PriceCalculator
{
    private const decimal MaxLengthIn = 600;

    public static List<string> Validate(CounterDesign d)
    {
        List<string> errors = [];

        if (!Enum.IsDefined(d.Shape)) return ["Unknown shape."];

        List<decimal> sizes = [d.LengthA, d.DepthA];
        if (d.Shape != CounterShape.Rectangle) sizes.AddRange([d.LengthB, d.DepthB]);
        if (d.Shape == CounterShape.U) sizes.AddRange([d.LengthC, d.DepthC]);
        if (sizes.Any(s => s <= 0 || s > MaxLengthIn))
            errors.Add($"Every size must be more than 0 and at most {MaxLengthIn} inches.");

        if (d.Shape == CounterShape.L && (d.DepthB >= d.LengthA || d.DepthA >= d.LengthB))
            errors.Add("Each leg of the L must be longer than the other leg's depth.");
        if (d.Shape == CounterShape.U && (d.DepthB + d.DepthC >= d.LengthA || d.DepthA >= d.LengthB || d.DepthA >= d.LengthC))
            errors.Add("The U needs a gap between its legs, and both legs must be longer than the back depth.");

        if (!RateSheet.Materials.ContainsKey(d.Material)) errors.Add($"Unknown material: {d.Material}.");
        if (!RateSheet.Edges.ContainsKey(d.EdgeProfile)) errors.Add($"Unknown edge profile: {d.EdgeProfile}.");

        int[] counts = [d.UndermountSinks, d.DropInSinks, d.Cooktops, d.FaucetHoles];
        if (counts.Any(c => c < 0 || c > 10)) errors.Add("Cutout counts must be between 0 and 10.");

        // Check sides and corners only if the sizes are fine.
        if (errors.Count > 0) return errors;

        List<Point> p = CounterOutline.For(d);
        bool Exists(int i) => i >= 0 && i < p.Count;
        if (!d.FinishedEdges.Concat(d.BacksplashEdges).All(Exists))
            errors.Add("A selected side does not exist on this shape.");
        if (d.FinishedEdges.Intersect(d.BacksplashEdges).Any())
            errors.Add("A side cannot have both a finished edge and a backsplash.");
        if (!d.Corners.All(c => Exists(c.Index) && CounterOutline.IsOutsideCorner(p, c.Index)))
            errors.Add("Only outside corners can be rounded or clipped.");
        if (d.Corners.Select(c => c.Index).Distinct().Count() != d.Corners.Count)
            errors.Add("A corner is listed more than once.");

        return errors;
    }

    public static Quote Calculate(CounterDesign d)
    {
        List<string> errors = Validate(d);
        if (errors.Count > 0) throw new ArgumentException(string.Join(" ", errors));

        List<Point> outline = CounterOutline.For(d);
        List<QuoteLine> lines = [];
        void Add(string label, decimal quantity, string unit, decimal rate)
        {
            if (quantity > 0 && rate > 0)
                lines.Add(new(label, quantity, unit, rate, Money(quantity * rate)));
        }

        decimal Inches(IEnumerable<int> sides) => sides.Distinct().Sum(i => CounterOutline.EdgeLength(outline, i));

        decimal counterSqFt = CounterOutline.AreaSqIn(outline) / 144;
        decimal splashSqFt = Inches(d.BacksplashEdges) * RateSheet.BacksplashHeightIn / 144;

        // Round up to whole sq ft, and apply the minimum.
        decimal usedSqFt = Math.Ceiling(counterSqFt + splashSqFt);
        decimal billedSqFt = Math.Max(usedSqFt, RateSheet.MinimumSqFt);
        string label = $"{d.Material}, installed" + (billedSqFt > usedSqFt ? " (minimum charge)" : "");
        Add(label, billedSqFt, "sq ft", RateSheet.Materials[d.Material]);

        Add($"{d.EdgeProfile} edge", Math.Round(Inches(d.FinishedEdges) / 12, 2), "lin ft", RateSheet.Edges[d.EdgeProfile]);
        Add("Rounded or clipped corners", d.Corners.Count, "each", RateSheet.ShapedCorner);
        Add("Undermount sink cutout", d.UndermountSinks, "each", RateSheet.UndermountSink);
        Add("Drop-in sink cutout", d.DropInSinks, "each", RateSheet.DropInSink);
        Add("Cooktop cutout", d.Cooktops, "each", RateSheet.Cooktop);
        Add("Faucet holes", d.FaucetHoles, "each", RateSheet.FaucetHole);

        return new(lines, lines.Sum(l => l.Amount), Math.Round(counterSqFt, 2), outline, Warnings(outline));
    }

    private static List<string> Warnings(List<Point> p)
    {
        decimal width = p.Max(x => x.X), height = p.Max(x => x.Y);
        bool fitsOneSlab = Math.Max(width, height) <= RateSheet.SlabLengthIn
                        && Math.Min(width, height) <= RateSheet.SlabWidthIn;
        return fitsOneSlab
            ? []
            : [$"This counter is bigger than a {RateSheet.SlabLengthIn} x {RateSheet.SlabWidthIn} in slab, so it will likely need a seam."];
    }

    private static decimal Money(decimal value) => Math.Round(value, 2, MidpointRounding.AwayFromZero);
}
