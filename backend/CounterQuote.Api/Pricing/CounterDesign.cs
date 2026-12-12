using System.Text.Json.Serialization;

namespace CounterQuote.Api.Pricing;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum CounterShape { Rectangle, L, U }

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum CornerStyle { Rounded, Clipped }

public record Corner(int Index, CornerStyle Style);

// All sizes are in inches.
public record CounterDesign
{
    public CounterShape Shape { get; init; }

    // A is the back run, B is the left leg, C is the right leg.
    public decimal LengthA { get; init; }
    public decimal LengthB { get; init; }
    public decimal LengthC { get; init; }
    public decimal DepthA { get; init; }
    public decimal DepthB { get; init; }
    public decimal DepthC { get; init; }

    public string Material { get; init; } = "Granite";
    public string EdgeProfile { get; init; } = "Eased";

    // Side numbers, counted clockwise. Side 0 is the back of run A.
    public List<int> FinishedEdges { get; init; } = [];
    public List<int> BacksplashEdges { get; init; } = [];
    public List<Corner> Corners { get; init; } = [];

    public int UndermountSinks { get; init; }
    public int DropInSinks { get; init; }
    public int Cooktops { get; init; }
    public int FaucetHoles { get; init; }
}
