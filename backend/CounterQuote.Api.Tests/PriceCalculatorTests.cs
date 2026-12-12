using CounterQuote.Api.Pricing;

namespace CounterQuote.Api.Tests;

public class PriceCalculatorTests
{
    private static CounterDesign Rectangle => new() { Shape = CounterShape.Rectangle, LengthA = 96, DepthA = 25.5m };

    private static CounterDesign LShape => new()
    {
        Shape = CounterShape.L, Material = "Quartz",
        LengthA = 96, DepthA = 25.5m, LengthB = 72, DepthB = 25.5m
    };

    [Fact]
    public void L_shape_counts_the_inside_corner_once()
    {
        // 96 x 25.5 plus (72 - 25.5) x 25.5 = 3633.75 sq in = 25.23 sq ft, billed as 26.
        Quote quote = PriceCalculator.Calculate(LShape);

        Assert.Equal(25.23m, quote.AreaSqFt);
        Assert.Equal(26 * 75m, quote.Total);
    }

    [Fact]
    public void U_shape_counts_both_inside_corners_once()
    {
        // 120 x 25 plus two legs of 71 x 25 = 6550 sq in.
        CounterDesign u = new()
        {
            Shape = CounterShape.U, LengthA = 120, DepthA = 25,
            LengthB = 96, DepthB = 25, LengthC = 96, DepthC = 25
        };

        Assert.Equal(45.49m, PriceCalculator.Calculate(u).AreaSqFt);
    }

    [Fact]
    public void Small_counter_pays_the_minimum()
    {
        // 17 sq ft, but the smallest job is 25 sq ft.
        Assert.Equal(25 * 65m, PriceCalculator.Calculate(Rectangle).Total);
    }

    [Fact]
    public void Edge_is_charged_only_on_finished_sides()
    {
        // Side 2 is the 96 in front, so 8 linear feet of bullnose.
        Quote quote = PriceCalculator.Calculate(Rectangle with { EdgeProfile = "Bullnose", FinishedEdges = [2] });

        Assert.Equal(25 * 65m + 8 * 12m, quote.Total);
    }

    [Fact]
    public void Backsplash_adds_stone_area()
    {
        // L is 25.23 sq ft. A 96 in backsplash adds 2.67, so 28 sq ft are billed.
        Quote quote = PriceCalculator.Calculate(LShape with { BacksplashEdges = [0] });

        Assert.Equal(28 * 75m, quote.Total);
    }

    [Fact]
    public void Cutouts_and_corners_are_added()
    {
        CounterDesign design = Rectangle with
        {
            UndermountSinks = 1, Cooktops = 1, FaucetHoles = 2,
            Corners = [new(2, CornerStyle.Rounded)]
        };

        Assert.Equal(25 * 65m + 250 + 150 + 70 + 25, PriceCalculator.Calculate(design).Total);
    }

    [Fact]
    public void Inside_corner_cannot_be_rounded()
    {
        // Corner 3 is the inside corner of an L.
        CounterDesign design = LShape with { Corners = [new(3, CornerStyle.Rounded)] };

        Assert.Contains("Only outside corners can be rounded or clipped.", PriceCalculator.Validate(design));
    }

    [Fact]
    public void Impossible_shape_is_rejected()
    {
        Assert.NotEmpty(PriceCalculator.Validate(LShape with { DepthB = 100 }));
    }

    [Fact]
    public void Big_counter_warns_about_a_seam()
    {
        Assert.Single(PriceCalculator.Calculate(LShape).Warnings);
        Assert.Empty(PriceCalculator.Calculate(Rectangle).Warnings);
    }
}
