namespace CounterQuote.Api.Pricing;

public record Point(decimal X, decimal Y);

// The counter seen from above, as points going clockwise from the top left.
public static class CounterOutline
{
    public static List<Point> For(CounterDesign d) => d.Shape switch
    {
        CounterShape.Rectangle =>
        [
            new(0, 0), new(d.LengthA, 0), new(d.LengthA, d.DepthA), new(0, d.DepthA)
        ],
        CounterShape.L =>
        [
            new(0, 0), new(d.LengthA, 0), new(d.LengthA, d.DepthA),
            new(d.DepthB, d.DepthA), new(d.DepthB, d.LengthB), new(0, d.LengthB)
        ],
        CounterShape.U =>
        [
            new(0, 0), new(d.LengthA, 0), new(d.LengthA, d.LengthC), new(d.LengthA - d.DepthC, d.LengthC),
            new(d.LengthA - d.DepthC, d.DepthA), new(d.DepthB, d.DepthA), new(d.DepthB, d.LengthB), new(0, d.LengthB)
        ],
        _ => throw new ArgumentException("Unknown shape.")
    };

    // Shoelace formula. It works for any shape, so an inside corner is never counted twice.
    public static decimal AreaSqIn(List<Point> p)
    {
        decimal sum = 0;
        for (int i = 0; i < p.Count; i++)
        {
            Point a = p[i], b = p[(i + 1) % p.Count];
            sum += a.X * b.Y - b.X * a.Y;
        }
        return Math.Abs(sum) / 2;
    }

    // Sides are always straight across or straight down, so no square root is needed.
    public static decimal EdgeLength(List<Point> p, int i)
    {
        Point a = p[i], b = p[(i + 1) % p.Count];
        return Math.Abs(b.X - a.X) + Math.Abs(b.Y - a.Y);
    }

    public static bool IsOutsideCorner(List<Point> p, int i)
    {
        Point before = p[(i + p.Count - 1) % p.Count], here = p[i], after = p[(i + 1) % p.Count];
        decimal turn = (here.X - before.X) * (after.Y - here.Y) - (here.Y - before.Y) * (after.X - here.X);
        return turn > 0;
    }
}
