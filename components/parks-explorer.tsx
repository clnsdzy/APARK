"use client";

import { startTransition, Suspense, useOptimistic } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { List, MapPinned, Search } from "lucide-react";
import { FilterBar } from "@/components/filter-bar";
import { MobileParkRefine } from "@/components/mobile-park-refine";
import { ParkCard } from "@/components/park-card";
import { ParkDiscovery } from "@/components/park-discovery";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { parks } from "@/lib/data";
import {
  countParkFilters,
  emptyParkFilters,
  filterParks,
  readParkSearch,
  writeParkSearch,
  type ParkFilters,
} from "@/lib/park-search";

const ParksMap = dynamic(() => import("@/components/parks-map").then((module) => module.ParksMap), {
  ssr: false,
  loading: () => <p role="status" className="p-4 text-sm text-muted-foreground">Loading map…</p>,
});

const viewToggleClass = "h-11 px-2.5 text-xs text-muted-foreground transition-none focus-visible:ring-2 focus-visible:ring-ring active:bg-accent data-[state=on]:bg-card data-[state=on]:text-foreground";
type ParkView = "list" | "map";

function Explorer({ urlSearch }: { urlSearch: string }) {
  const [search, setOptimisticSearch] = useOptimistic(urlSearch);
  const params = new URLSearchParams(search);
  const { query, filters } = readParkSearch(params);
  const view = params.get("view") === "map" ? "map" : "list";
  const activeFilterCount = countParkFilters(filters);
  const results = filterParks(query, filters);
  const resultParams = writeParkSearch(new URLSearchParams(), { query, filters });
  const outingSearch = resultParams.toString();
  if (view === "map") resultParams.set("view", "map");
  const parkLinkSearch = resultParams.toString();

  function updateSearch(changes: { query?: string; filters?: ParkFilters; view?: ParkView }, mode: "push" | "replace") {
    const url = new URL(window.location.href);
    const currentSearch = url.search;
    writeParkSearch(url.searchParams, { ...readParkSearch(url.searchParams), ...changes });
    if (changes.view === "map") url.searchParams.set("view", "map");
    if (changes.view === "list") url.searchParams.delete("view");
    if (url.search === currentSearch) return;

    startTransition(() => {
      setOptimisticSearch(url.searchParams.toString());
      if (mode === "push") window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    });
  }

  function applyFilters(nextFilters: ParkFilters) {
    updateSearch({ filters: nextFilters }, "push");
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex items-center gap-2.5">
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search parks"
            placeholder="Search parks…"
            value={query}
            onChange={(event) => updateSearch({ query: event.target.value }, "replace")}
            className="h-11 rounded-xl pl-9 md:h-10"
          />
        </div>
        <MobileParkRefine query={query} filters={filters} onApply={applyFilters} />
      </div>

      <FilterBar filters={filters} onChange={applyFilters} />

      <ParkDiscovery
        currentSearch={outingSearch}
        mapView={view === "map"}
        showWeekendPick={!query.trim() && activeFilterCount === 0}
        onSelectOuting={(filters) => updateSearch({ query: "", filters }, "push")}
      />

      <section aria-label="Park results" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 aria-live="polite" className="text-xs text-muted-foreground">
            {results.length === parks.length
              ? `${parks.length} parks in Abuja`
              : `${results.length} of ${parks.length} parks`}
          </h2>
          <ToggleGroup
            type="single"
            value={view}
            aria-label="Results view"
            onValueChange={(nextView) => {
              if (nextView === "list" || nextView === "map") updateSearch({ view: nextView }, "push");
            }}
            className="rounded-lg border border-border bg-muted p-0.5"
          >
            <ToggleGroupItem value="list" className={viewToggleClass}>
              <List aria-hidden="true" className="size-3.5" /> List
            </ToggleGroupItem>
            <ToggleGroupItem value="map" className={viewToggleClass}>
              <MapPinned aria-hidden="true" className="size-3.5" /> Map
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {results.length > 0 ? view === "map" ? (
          <div className="isolate relative h-[clamp(20rem,55svh,32rem)] overflow-hidden rounded-xl border border-border bg-muted">
            <ParksMap results={results} search={parkLinkSearch} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((park, index) => (
              <ParkCard
                key={park.id}
                park={park}
                priority={index === 0}
                search={parkLinkSearch}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <p className="text-sm font-medium text-foreground">No parks found</p>
            <p className="text-xs text-muted-foreground">
              Try adjusting your search or removing some filters.
            </p>
            {activeFilterCount > 0 && (
              <Button type="button" variant="outline" onClick={() => applyFilters(emptyParkFilters)}>
                Clear filters
              </Button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function UrlParksExplorer() {
  const params = useSearchParams();
  return <Explorer urlSearch={params.toString()} />;
}

export function ParksExplorer() {
  return (
    <Suspense fallback={<Explorer urlSearch="" />}>
      <UrlParksExplorer />
    </Suspense>
  );
}
