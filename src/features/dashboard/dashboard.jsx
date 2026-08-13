import { useState } from "react";
import { Button } from "@/components/ui/button";
import TablesSection from "@/features/tables/TablesSection";
import WorkersSection from "@/features/workers/WorkersSection";
import ZonesOccupancySection from "@/features/zones/ZonesOccupancySection";
import VideoFeedPlaceholder from "./components/VideoFeedPlaceholder";
import { MOCK_TABLES } from "@/lib/mocks/tables";
import { MOCK_WORKERS } from "@/lib/mocks/workers";
import { MOCK_ZONES } from "@/lib/mocks/zones";

const PREVIEW_STATES = ["populated", "empty", "loading"];

function Dashboard() {
  // TODO: replace with real data source
  const [tables] = useState(MOCK_TABLES);
  const [workers] = useState(MOCK_WORKERS);
  const [zones] = useState(MOCK_ZONES);

  



  // TODO: remove — dev-only state preview
  const [previewState, setPreviewState] = useState("populated");

  const isLoading = previewState === "loading";
  const isEmpty = previewState === "empty";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground text-sm">
            Live status across tables, workers and zones.
          </p>
        </div>

        {/* TODO: remove — dev-only state preview */}
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground text-xs">Preview:</span>
          {PREVIEW_STATES.map((state) => (
            <Button
              key={state}
              size="sm"
              variant={previewState === state ? "default" : "outline"}
              onClick={() => setPreviewState(state)}
            >
              {state}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <VideoFeedPlaceholder cameraId="camera_01" />
        </div>
        <WorkersSection
          workers={isEmpty ? [] : workers}
          isLoading={isLoading}
        />
      </div>

      <TablesSection tables={isEmpty ? [] : tables} isLoading={isLoading} />

      <ZonesOccupancySection
        zones={isEmpty ? [] : zones}
        isLoading={isLoading}
      />
    </div>
  );
}

export default Dashboard;
