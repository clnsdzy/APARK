import { allActivities, allDistricts, parks } from "@/lib/data";
import type { Activity, CrowdLevel } from "@/lib/types";

const crowdLevels = ["Low", "Moderate", "High"] as const;
const amenities = [...new Set(parks.flatMap((park) => park.amenities))].sort();

export const parkFilterGroups = [
  { key: "activities", label: "Activities", param: "activity", options: allActivities },
  { key: "districts", label: "District", param: "district", options: allDistricts },
  { key: "crowdLevels", label: "Crowd", param: "crowd", options: crowdLevels },
  { key: "amenities", label: "Amenities", param: "amenity", options: amenities },
] as const;

type ParkFilterGroupKey = (typeof parkFilterGroups)[number]["key"];

export interface ParkFilters {
  activities: Activity[];
  districts: string[];
  crowdLevels: CrowdLevel[];
  amenities: string[];
  freeEntry: boolean;
  familyFriendly: boolean;
}

interface ParkSearch {
  query: string;
  filters: ParkFilters;
}

export const emptyParkFilters: ParkFilters = {
  activities: [],
  districts: [],
  crowdLevels: [],
  amenities: [],
  freeEntry: false,
  familyFriendly: false,
};

function readOptions<Option extends string>(
  params: URLSearchParams,
  key: string,
  options: readonly Option[],
) {
  const selected = new Set(params.getAll(key));
  return options.filter((option) => selected.has(option));
}

export function readParkSearch(params: URLSearchParams): ParkSearch {
  return {
    query: params.get("q") ?? "",
    filters: {
      activities: readOptions(params, "activity", allActivities),
      districts: readOptions(params, "district", allDistricts),
      crowdLevels: readOptions(params, "crowd", crowdLevels),
      amenities: readOptions(params, "amenity", amenities),
      freeEntry: params.get("fee") === "free",
      familyFriendly: params.get("family") === "1",
    },
  };
}

export function writeParkSearch(params: URLSearchParams, { query, filters }: ParkSearch) {
  if (query) params.set("q", query);
  else params.delete("q");

  for (const { key, param } of parkFilterGroups) {
    params.delete(param);
    for (const option of filters[key]) params.append(param, option);
  }

  if (filters.freeEntry) params.set("fee", "free");
  else params.delete("fee");

  if (filters.familyFriendly) params.set("family", "1");
  else params.delete("family");

  return params;
}

export function countParkFilters(filters: ParkFilters) {
  return (
    parkFilterGroups.reduce((count, { key }) => count + filters[key].length, 0) +
    Number(filters.freeEntry) +
    Number(filters.familyFriendly)
  );
}

export function toggleParkFilter<Key extends ParkFilterGroupKey>(
  filters: ParkFilters,
  key: Key,
  option: ParkFilters[Key][number],
): ParkFilters {
  const selected: readonly string[] = filters[key];
  return {
    ...filters,
    [key]: selected.includes(option)
      ? selected.filter((value) => value !== option)
      : [...selected, option],
  };
}

export function filterParks(query: string, filters: ParkFilters) {
  const term = query.trim().toLowerCase();

  return parks.filter((park) => (
    (!term || [park.name, park.district, park.description].some((text) =>
      text.toLowerCase().includes(term),
    )) &&
    filters.activities.every((activity) => park.activities.includes(activity)) &&
    (!filters.districts.length || filters.districts.includes(park.district)) &&
    (!filters.crowdLevels.length || filters.crowdLevels.includes(park.crowdLevel)) &&
    filters.amenities.every((amenity) => park.amenities.includes(amenity)) &&
    (!filters.freeEntry || park.entryFee.trim().toLowerCase() === "free") &&
    (!filters.familyFriendly || park.familyFriendly)
  ));
}
