"use client";

import { useState } from "react";
import { Check, ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  countParkFilters,
  emptyParkFilters,
  filterParks,
  parkFilterGroups,
  toggleParkFilter,
  type ParkFilters,
} from "@/lib/park-search";
import { cn } from "@/lib/utils";

const pressFeedback =
  "transition-[background-color,border-color,color,scale] duration-150 ease-[cubic-bezier(.23,1,.32,1)] motion-safe:active:scale-[.97] motion-reduce:transition-none";

interface MobileParkRefineProps {
  query: string;
  filters: ParkFilters;
  onApply: (filters: ParkFilters) => void;
}

function FilterOption({ label, selected, onClick }: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "h-auto min-h-11 justify-start rounded-xl px-3 py-2 text-left whitespace-normal",
        selected && "border-primary bg-primary/10 text-primary dark:border-primary dark:bg-primary/15",
        pressFeedback,
      )}
    >
      <Check aria-hidden="true" className={cn("size-4", !selected && "invisible")} />
      {label}
    </Button>
  );
}

export function MobileParkRefine({ query, filters, onApply }: MobileParkRefineProps) {
  const [draft, setDraft] = useState(filters);
  const [instant, setInstant] = useState(false);
  const appliedCount = countParkFilters(filters);
  const draftCount = countParkFilters(draft);
  const resultCount = filterParks(query, draft).length;
  const resultLabel = `Show ${resultCount} ${resultCount === 1 ? "park" : "parks"}`;

  return (
    <Drawer
      autoFocus
      onOpenChange={(open) => {
        if (open) setDraft(filters);
      }}
    >
      <DrawerTrigger asChild>
        <Button
          type="button"
          variant="outline"
          onClick={(event) => setInstant(event.detail === 0)}
          className={cn(
            "h-11 rounded-xl md:hidden",
            appliedCount > 0 && "border-primary bg-primary/10 text-primary dark:border-primary dark:bg-primary/15",
            pressFeedback,
          )}
        >
          <SlidersHorizontal aria-hidden="true" className="size-4" />
          Refine
          {appliedCount > 0 && (
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs leading-5 font-semibold text-primary-foreground tabular-nums">
              <span className="sr-only">Active filters</span>
              {appliedCount}
            </span>
          )}
        </Button>
      </DrawerTrigger>

      <DrawerContent
        instant={instant}
        onEscapeKeyDown={() => setInstant(true)}
        className="mx-auto w-full max-w-lg overflow-clip data-[vaul-drawer-direction=bottom]:max-h-[86dvh] data-[vaul-drawer-direction=bottom]:rounded-t-2xl"
      >
        <header className="flex shrink-0 items-start justify-between gap-4 px-5 pt-3 pb-4">
          <div className="pt-1">
            <DrawerTitle className="text-lg tracking-tight">Refine parks</DrawerTitle>
            <DrawerDescription>Choose filters, then show matching parks.</DrawerDescription>
          </div>
          <DrawerClose asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close filters"
              onClick={(event) => setInstant(event.detail === 0)}
              className={cn("size-11 rounded-full", pressFeedback)}
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </DrawerClose>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5">
          <div className="flex flex-wrap gap-2 border-b pb-4">
            <FilterOption
              label="Free entry"
              selected={draft.freeEntry}
              onClick={() => setDraft((current) => ({ ...current, freeEntry: !current.freeEntry }))}
            />
            <FilterOption
              label="Family-friendly"
              selected={draft.familyFriendly}
              onClick={() => setDraft((current) => ({ ...current, familyFriendly: !current.familyFriendly }))}
            />
          </div>

          {parkFilterGroups.map(({ key, label, options }) => {
            const selected: readonly string[] = draft[key];

            return (
              <details key={key} className="group border-b last:border-b-0">
                <summary className="flex min-h-13 cursor-pointer list-none items-center gap-2 rounded-md text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                  {label}
                  {selected.length > 0 && (
                    <span className="text-xs text-muted-foreground">{selected.length} selected</span>
                  )}
                  <ChevronDown aria-hidden="true" className="ml-auto size-4 text-muted-foreground group-open:rotate-180" />
                </summary>
                <div className="flex flex-wrap gap-2 pb-4">
                  {options.map((option) => (
                    <FilterOption
                      key={option}
                      label={option}
                      selected={selected.includes(option)}
                      onClick={() => setDraft((current) => toggleParkFilter(current, key, option))}
                    />
                  ))}
                </div>
              </details>
            );
          })}
        </div>

        <DrawerFooter className="shrink-0 flex-row gap-3 border-t px-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button
            type="button"
            variant="outline"
            disabled={draftCount === 0}
            onClick={() => setDraft(emptyParkFilters)}
            className={cn("h-11 rounded-xl", pressFeedback)}
          >
            Reset
          </Button>
          <DrawerClose asChild>
            <Button
              type="button"
              onClick={(event) => {
                setInstant(event.detail === 0);
                onApply(draft);
              }}
              className={cn("h-11 flex-1 rounded-xl tabular-nums", pressFeedback)}
            >
              <span aria-live="polite" aria-atomic="true">{resultLabel}</span>
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
