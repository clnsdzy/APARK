"use client";

import { Heart, ListChecks, MapPinned, SlidersHorizontal, Ticket, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { activityIcons } from "@/lib/icon-map";
import {
  countParkFilters,
  emptyParkFilters,
  parkFilterGroups,
  toggleParkFilter,
  type ParkFilters,
} from "@/lib/park-search";
import type { Activity } from "@/lib/types";
import { cn } from "@/lib/utils";

const groupIcons = {
  activities: SlidersHorizontal,
  districts: MapPinned,
  crowdLevels: Users,
  amenities: ListChecks,
};

const quickFilters = [
  { key: "freeEntry", label: "Free entry", icon: Ticket },
  { key: "familyFriendly", label: "Family-friendly", icon: Heart },
] as const;

interface FilterBarProps {
  filters: ParkFilters;
  onChange: (filters: ParkFilters) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  return (
    <div className="hidden flex-wrap items-center gap-2 md:flex">
      {parkFilterGroups.map(({ key, label, options }) => {
        const selected: readonly string[] = filters[key];
        const Icon = groupIcons[key];

        return (
          <DropdownMenu key={key}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className={cn(
                  "rounded-full text-xs",
                  selected.length > 0 && "border-primary text-primary",
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
                {selected.length > 0 && (
                  <Badge className="h-4 min-w-4 justify-center rounded-full px-1 text-[10px]">
                    {selected.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56" aria-label={label}>
              {options.map((option) => {
                const ActivityIcon = key === "activities" ? activityIcons[option as Activity] : null;

                return (
                  <DropdownMenuCheckboxItem
                    key={option}
                    checked={selected.includes(option)}
                    onCheckedChange={() => onChange(toggleParkFilter(filters, key, option))}
                    onSelect={(event) => event.preventDefault()}
                  >
                    {ActivityIcon && <ActivityIcon className="size-3.5" aria-hidden="true" />}
                    {option}
                  </DropdownMenuCheckboxItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      })}

      {quickFilters.map(({ key, label, icon: Icon }) => (
        <Button
          key={key}
          type="button"
          variant="outline"
          size="sm"
          aria-pressed={filters[key]}
          onClick={() => onChange({ ...filters, [key]: !filters[key] })}
          className={cn(
            "rounded-full text-xs",
            filters[key] && "border-primary bg-primary/10 text-primary",
          )}
        >
          <Icon className="size-3.5" aria-hidden="true" />
          {label}
        </Button>
      ))}

      {countParkFilters(filters) > 0 && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange(emptyParkFilters)}
          className="rounded-full text-xs text-muted-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
          Clear filters
        </Button>
      )}
    </div>
  );
}
