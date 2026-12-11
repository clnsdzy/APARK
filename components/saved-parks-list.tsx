"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bookmark, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parks } from "@/lib/data";
import { isParkSaved, setParkSaved, subscribeToSavedParks } from "@/lib/saved-parks";
import type { Park } from "@/lib/types";

export function SavedParksList() {
  const [savedParks, setSavedParks] = useState<Park[] | "loading" | "unavailable">("loading");
  const [feedback, setFeedback] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const exploreLink = useRef<HTMLAnchorElement>(null);
  const focusIndex = useRef<number | null>(null);

  useEffect(() => {
    function syncSavedParks() {
      try {
        setSavedParks(parks.filter((park) => isParkSaved(park.id)));
      } catch {
        setSavedParks("unavailable");
      }
    }

    const unsubscribe = subscribeToSavedParks(syncSavedParks);
    syncSavedParks();
    return unsubscribe;
  }, []);

  useEffect(() => {
    const index = focusIndex.current;
    if (index === null) return;
    focusIndex.current = null;
    const buttons = list.current?.querySelectorAll("button");
    if (buttons?.length) buttons[Math.min(index, buttons.length - 1)].focus();
    else exploreLink.current?.focus();
  }, [savedParks]);

  function removePark(park: Park, index: number, button: HTMLButtonElement) {
    if (document.activeElement === button) focusIndex.current = index;
    try {
      setParkSaved(park.id, false);
      setFeedback(`Removed ${park.name} from Saved Parks.`);
    } catch {
      focusIndex.current = null;
      setFeedback(`Couldn’t remove ${park.name}. Try again.`);
    }
  }

  const hasSavedParks = Array.isArray(savedParks) && savedParks.length > 0;
  const status = savedParks === "loading"
    ? "Loading saved parks…"
    : savedParks === "unavailable"
      ? "Saved parks are unavailable in this browser."
      : feedback || (savedParks.length > 0
        ? `${savedParks.length} ${savedParks.length === 1 ? "park" : "parks"} saved on this device`
        : "");

  return (
    <section aria-label="Your saved parks">
      <p role="status" className="mb-3 min-h-5 text-sm leading-5 text-muted-foreground">{status}</p>
      {hasSavedParks ? (
        <ul ref={list} role="list" className="grid gap-2.5">
          {savedParks.map((park, index) => (
            <li key={park.id} className="flex min-w-0 items-center gap-1 rounded-xl border border-border bg-card p-2 sm:gap-3">
              <Link
                href={`/parks/${park.id}?from=saved`}
                prefetch={false}
                className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 rounded-lg hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-accent sm:gap-4"
              >
                <Image
                  src={park.imageUrl}
                  alt=""
                  width={64}
                  height={64}
                  className="size-14 shrink-0 rounded-lg bg-muted object-cover sm:size-16"
                />
                <span className="grid min-w-0 gap-1 py-1">
                  <span className="text-sm leading-snug font-semibold break-words text-foreground">{park.name}</span>
                  <span className="text-xs leading-snug text-muted-foreground">{park.district} · {park.entryFee}</span>
                </span>
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Remove ${park.name} from Saved Parks`}
                onClick={(event) => removePark(park, index, event.currentTarget)}
                className="h-11 gap-1 rounded-lg px-2 text-xs text-muted-foreground transition-none focus-visible:ring-2 focus-visible:ring-ring active:bg-accent motion-safe:transition-transform motion-safe:duration-120 motion-safe:[&:active:not(:focus-visible)]:scale-[.97] sm:px-3"
              >
                <X aria-hidden="true" className="size-4" />
                Remove
              </Button>
            </li>
          ))}
        </ul>
      ) : Array.isArray(savedParks) && (
        <div className="grid justify-items-center gap-2 rounded-2xl border border-border bg-card px-4 py-10 text-center">
          <span className="mb-1 grid size-10 place-items-center rounded-xl bg-accent text-primary">
            <Bookmark aria-hidden="true" className="size-5" />
          </span>
          <h2 className="text-base font-semibold text-foreground">No saved parks yet</h2>
          <p className="text-sm text-muted-foreground">Save a park from its detail page to find it here.</p>
          <Button asChild className="mt-2 h-11 rounded-xl transition-none focus-visible:ring-2 focus-visible:ring-ring">
            <Link ref={exploreLink} href="/">Explore parks</Link>
          </Button>
        </div>
      )}
    </section>
  );
}
