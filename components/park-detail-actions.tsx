"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isParkSaved, setParkSaved, subscribeToSavedParks } from "@/lib/saved-parks";
import { cn } from "@/lib/utils";

const actionClass =
  "h-11 rounded-xl px-2 focus-visible:ring-2 focus-visible:ring-ring active:bg-accent transition-none motion-safe:transition-transform motion-safe:duration-120 motion-safe:ease-out motion-safe:[&:active:not(:focus-visible)]:scale-[.97]";

export function ParkDetailActions({ parkId, parkName }: { parkId: string; parkName: string }) {
  const [saved, setSaved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [sharing, setSharing] = useState(false);
  const [manualLink, setManualLink] = useState<{ url: string } | null>(null);
  const linkInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function syncSaved() {
      try {
        setSaved(isParkSaved(parkId));
      } catch {
        setSaved(false);
      }
    }

    const unsubscribe = subscribeToSavedParks(syncSaved);
    syncSaved();
    return unsubscribe;
  }, [parkId]);

  useEffect(() => {
    if (manualLink) linkInput.current?.focus();
  }, [manualLink]);

  function toggleSaved() {
    try {
      const nextSaved = !isParkSaved(parkId);
      setParkSaved(parkId, nextSaved);

      setSaved(nextSaved);
      setFeedback(nextSaved ? "Saved on this device." : "Park removed from saved.");
    } catch {
      setFeedback("Saving is unavailable in this browser.");
    }
  }

  async function sharePark() {
    if (sharing) return;
    const url = new URL(window.location.pathname, window.location.origin).href;
    const data = { title: parkName, url };
    setSharing(true);
    setFeedback("");
    setManualLink(null);

    try {
      try {
        if (
          window.matchMedia("(pointer: coarse)").matches &&
          typeof navigator.share === "function" &&
          navigator.canShare?.(data) !== false
        ) {
          await navigator.share(data);
          return;
        }
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          setFeedback("Link copied.");
          return;
        }
      } catch {
        // Offer the link itself when the browser blocks clipboard access.
      }

      setManualLink({ url });
      setFeedback("Select and copy the park link.");
    } finally {
      setSharing(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          aria-label="Save park"
          aria-pressed={saved}
          onClick={toggleSaved}
          className={cn(actionClass, saved && "border-primary/45 bg-primary/10")}
        >
          <Bookmark aria-hidden="true" className={saved ? "fill-current text-primary" : undefined} />
          {saved ? "Saved" : "Save"}
        </Button>
        <Button
          type="button"
          variant="outline"
          aria-label="Share park"
          aria-disabled={sharing}
          onClick={sharePark}
          className={actionClass}
        >
          <Share2 aria-hidden="true" />
          Share
        </Button>
      </div>
      <p role="status" className="min-h-5 text-xs leading-5 text-muted-foreground">{feedback}</p>
      {manualLink && (
        <Input
          ref={linkInput}
          aria-label="Park link"
          readOnly
          value={manualLink.url}
          onFocus={(event) => event.currentTarget.select()}
          className="h-11 bg-card"
        />
      )}
    </div>
  );
}
