import type { GridMarker } from "@/types/survey";

export default function GridSketch({
  gridSizeX,
  gridSizeY,
  spacing,
  markers,
  onAddMarker,
  onRemoveMarker,
}: {
  gridSizeX: number;
  gridSizeY: number;
  spacing: number;
  markers: GridMarker[];
  onAddMarker: (x: number, y: number) => void;
  onRemoveMarker: (index: number) => void;
}) {
  if (!gridSizeX || !gridSizeY || !spacing) {
    return (
      <div className="rounded-xl border border-dashed p-6 text-slate-500">
        Enter Grid Size X, Grid Size Y, and Spacing first to generate the grid.
      </div>
    );
  }

  const xCells = Math.max(1, Math.floor(gridSizeX / spacing));
  const yCells = Math.max(1, Math.floor(gridSizeY / spacing));

  return (
    <div>
      <div className="max-w-2xl overflow-auto">
        <div
          className="grid overflow-hidden rounded-xl border bg-white"
          style={{
            gridTemplateColumns: `repeat(${xCells}, minmax(20px, 1fr))`,
          }}
        >
          {Array.from({ length: xCells * yCells }).map((_, index) => {
            const xIndex = index % xCells;
            const yIndex = Math.floor(index / xCells);

            const x = (xIndex + 1) * spacing;
            const y = (yIndex + 1) * spacing;

            const marker = markers.find(
              (marker) => marker.x === x && marker.y === y
            );

            return (
              <button
                key={index}
                type="button"
                onClick={() => onAddMarker(x, y)}
                title={`X:${x}m Y:${y}m`}
                className={`h-5 border text-[10px] hover:bg-slate-100 ${
                  marker ? "bg-amber-200 font-bold text-amber-900" : "bg-white"
                }`}
              >
                {marker ? "●" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {markers.length > 0 && (
        <div className="mt-4 space-y-2">
          {markers.map((marker, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-xl border bg-slate-50 p-3"
            >
              <p className="text-sm">
                <span className="font-semibold">
                  X:{marker.x}m, Y:{marker.y}m
                </span>{" "}
                — {marker.note}
              </p>

              <button
                type="button"
                onClick={() => onRemoveMarker(index)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}