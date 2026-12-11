import Image from "next/image";
import Link from "next/link";
import { Baby, Check, ChevronRight, Footprints, Utensils, type LucideIcon } from "lucide-react";
import { parks } from "@/lib/data";
import { emptyParkFilters, writeParkSearch, type ParkFilters } from "@/lib/park-search";
import { cn } from "@/lib/utils";

const weekendPick = {
  parkId: "gwarinpa-park",
  note: "Cycling and jogging tracks",
};
const featuredPark = parks.find((park) => park.id === weekendPick.parkId);

const outings = ([
  {
    label: "Free picnic spots",
    icon: Utensils,
    filters: { ...emptyParkFilters, activities: ["Picnic"], freeEntry: true },
  },
  {
    label: "Playgrounds with toilets",
    icon: Baby,
    filters: { ...emptyParkFilters, amenities: ["Playground", "Restrooms"] },
  },
  {
    label: "Less crowded walks",
    icon: Footprints,
    filters: { ...emptyParkFilters, activities: ["Walking"], crowdLevels: ["Low"] },
  },
] satisfies { label: string; icon: LucideIcon; filters: ParkFilters }[]).map((outing) => ({
  ...outing,
  search: writeParkSearch(new URLSearchParams(), { query: "", filters: outing.filters }).toString(),
}));

interface ParkDiscoveryProps {
  currentSearch: string;
  mapView: boolean;
  showWeekendPick: boolean;
  onSelectOuting: (filters: ParkFilters) => void;
}

export function ParkDiscovery({ currentSearch, mapView, showWeekendPick, onSelectOuting }: ParkDiscoveryProps) {
  return (
    <div className="flex flex-col gap-3">
      {showWeekendPick && featuredPark && (
        <Link
          href={`/parks/${featuredPark.id}${mapView ? "?view=map" : ""}`}
          prefetch={false}
          className="flex items-center gap-3 rounded-xl border border-border bg-accent/60 p-2.5 hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none active:bg-accent sm:px-3"
        >
          <span className="size-16 shrink-0 overflow-hidden rounded-lg bg-muted sm:size-20">
            <Image
              src={featuredPark.imageUrl}
              alt=""
              width={80}
              height={80}
              className="size-full object-cover"
            />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-foreground">This weekend</p>
            <h2 className="mt-0.5 text-sm leading-snug font-semibold text-foreground sm:text-base">
              {featuredPark.name}
            </h2>
            <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
              {featuredPark.entryFee === "Free" ? "Free entry" : featuredPark.entryFee} · {weekendPick.note}
            </p>
          </div>
          <ChevronRight aria-hidden="true" className="mr-0.5 size-4 shrink-0 text-muted-foreground sm:mr-1" />
        </Link>
      )}

      <nav aria-label="Curated outings">
        <ul className="flex flex-wrap gap-2">
          {outings.map(({ label, icon, filters, search }) => {
            const isCurrent = search === currentSearch;
            const Icon = isCurrent ? Check : icon;

            return (
              <li key={label}>
                <Link
                  href={`/?${search}${mapView ? "&view=map" : ""}`}
                  prefetch={false}
                  aria-current={isCurrent ? "true" : undefined}
                  onNavigate={(event) => {
                    event.preventDefault();
                    onSelectOuting(filters);
                  }}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none active:bg-primary/20 md:min-h-9",
                    isCurrent
                      ? "border-primary/55 bg-primary/10 hover:bg-primary/15"
                      : "border-border bg-card hover:bg-accent",
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
