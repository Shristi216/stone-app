# Answers

- **Name:** Shristi Gupta
- **Email** (the one you applied with): shristigupta.2106@gmail.com
- **Phone** (optional):

A few sentences each is plenty.

## 1. What did you need to research, and how did you do it?

I had not worked with countertops before, so I needed to learn what a shop charges for and how it measures a counter. I did this with AI-assisted web searches of US price guides. The points that shaped the app: stone is priced per square foot, edges per linear foot, cutouts per piece, shops often have a minimum of about 25 to 30 sq ft, and the inside corner of an L must be counted only once. I turned these into rules in the app: the pricing lines, the minimum charge and how the area of L and U shapes is measured. I did not talk to a real shop.

- https://dgfloors.com/countertop-fabrication-cost/
- https://buildersontario.com/how-to-measure-kitchen-countertops/

## 2. How did you decide what to charge for, and how?

- **Stone:** installed price per square foot, by material. Counter and 4 in backsplash area are added, rounded up to a whole square foot, with a 25 sq ft minimum.
- **Edges:** per linear foot, only on sides marked as finished. Wall sides are free, and so is the basic eased edge.
- **Cutouts and corners:** a flat price each. An undermount sink costs more than a drop-in because its cut edge is visible and has to be polished.

The rates are sample values picked from the ranges I found, and all sit in one file (`RateSheet.cs`). The corner price is my own assumption. The server calculates the price, and a saved quote keeps its total even if rates change later.

## 3. How did you use AI? Where did it help, and how did you lead it?

I used Claude as a pair programmer for both research and implementation. It wrote most of the code and summarised the research, and it proposed the design choices; I decided what to approve and what to leave out.

We worked in phases: Claude explained a plan first, I approved it, then it built that phase. I ran the app on my machine and made each commit myself. Since I was new to .NET, I asked for short explanations of the code and errors. We cut scope early (no angles or freehand) to do the basic shapes properly. Claude's screenshot checks caught layout mistakes in its first attempt, such as a corner handle hiding the shape of the corner.

## 4. What would you ask an industry expert to check or improve this?

- Are the rates, the 25 sq ft minimum and rounding up to whole square feet how your shop bills?
- What do you charge for rounded or clipped corners, and for seams?
- Do you price the slabs you have to buy (with waste) instead of the finished area?
- Where can a seam go, and what is the smallest strip of stone allowed beside a sink or cooktop?

## 5. What did you leave out, and what would you work on next?

Left out: angles, bumpouts, freehand shapes, placing sinks on the drawing, seam pricing, slab layout and waste, tax, delivery and removal of the old counter.

Next: place sinks on the drawing and check that they fit, plan seams and slabs, let a shop edit its rates in the app, and print a quote for the customer.

## How to run it

You need .NET SDK 8 or newer and Node 20.19+ or 22.12+ (or Docker). From the project folder, in two terminals:

```
cd backend/CounterQuote.Api
dotnet run
```

```
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173. Tests: `cd backend`, then `dotnet test`.

With Docker: `docker compose up --build`. I could not verify this on my machine because of a network problem; I ran and tested the app without Docker.

## What we should know to evaluate it

Try this first: open "Sample: Kitchen", choose a shape, type new sizes in the boxes on the drawing, click a side to switch between wall, finished edge and backsplash, click a dot to round or clip a corner, add a sink, then **Save quote** and refresh the page.

Easy to miss: side and corner choices also work with the keyboard (Tab, then Enter).

Known problems:

- Cutouts are only counted. The app does not check that a sink or cooktop fits.
- The seam warning is rough: it compares the counter's outer width and height with one 120 x 55 in slab.
- One edge profile applies to all finished sides.
- Leaving a job with unsaved changes gives no warning.

## Screenshots

- `screenshots/1-drawing-and-price.png`: an L-shaped counter with its price
- `screenshots/2-u-shape-options.png`: a U shape with rounded corners and cutouts
- `screenshots/3-jobs-list.png`: the jobs list
