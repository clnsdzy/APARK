"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import type { ParkPhoto } from "@/lib/park-photos";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const galleryOptions = { breakpoints: { [reducedMotionQuery]: { duration: 0 } } };

const controlClass =
  "grid size-11 shrink-0 place-items-center rounded-full text-white hover:bg-white/15 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white active:bg-white/25 aria-disabled:text-white/40 aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent";
const creditLinkClass = "rounded-sm underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-ring";

interface ParkPhotoGalleryProps {
  parkName: string;
  photos: readonly ParkPhoto[];
  sizes: string;
}

export function ParkPhotoGallery({ parkName, photos, sizes }: ParkPhotoGalleryProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [adjacentReady, setAdjacentReady] = useState(false);
  const selectedPhoto = photos[selectedIndex];

  useEffect(() => {
    if (!api) return;

    function updateSelected(carousel: NonNullable<CarouselApi>) {
      setSelectedIndex(carousel.selectedScrollSnap());
    }

    function prepareAdjacent() {
      setAdjacentReady(true);
    }

    function settleReducedMotion(carousel: NonNullable<CarouselApi>) {
      if (window.matchMedia(reducedMotionQuery).matches) {
        carousel.scrollTo(carousel.selectedScrollSnap(), true);
      }
    }

    updateSelected(api);
    api.on("select", updateSelected)
      .on("reInit", updateSelected)
      .on("pointerDown", prepareAdjacent)
      .on("pointerUp", settleReducedMotion);

    return () => {
      api.off("select", updateSelected)
        .off("reInit", updateSelected)
        .off("pointerDown", prepareAdjacent)
        .off("pointerUp", settleReducedMotion);
    };
  }, [api]);

  return (
    <Carousel
      aria-label={`${parkName} photos`}
      opts={galleryOptions}
      setApi={setApi}
      tabIndex={0}
      className="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <div className="relative overflow-hidden rounded-2xl bg-muted">
        <CarouselContent className="ml-0 cursor-grab touch-pan-y touch-pinch-zoom select-none active:cursor-grabbing">
          {photos.map((photo, index) => {
            const isCover = index === 0;
            const isSelected = index === selectedIndex;
            const isAdjacent = Math.abs(index - selectedIndex) === 1;

            return (
              <CarouselItem
                key={photo.src}
                className="relative h-64 bg-muted pl-0 sm:h-80"
                aria-label={`${index + 1} of ${photos.length}`}
                aria-hidden={!isSelected}
              >
                {(isCover || isSelected || (adjacentReady && isAdjacent)) && (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={sizes}
                    loading={isCover ? "eager" : "lazy"}
                    fetchPriority={isCover ? "high" : isSelected ? "auto" : "low"}
                    onLoad={isCover ? () => setAdjacentReady(true) : undefined}
                    className="object-cover"
                    style={{ objectPosition: photo.objectPosition }}
                    draggable={false}
                  />
                )}
              </CarouselItem>
            );
          })}
        </CarouselContent>

        <div className="absolute right-3 bottom-3 flex items-center rounded-full bg-black/75 text-white ring-1 ring-white/20">
          <button
            type="button"
            aria-label="Previous photo"
            aria-disabled={!api || selectedIndex === 0}
            onClick={(event) => {
              if (api?.canScrollPrev()) api.scrollPrev(event.detail === 0);
            }}
            className={controlClass}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </button>
          <span role="status" className="min-w-9 text-center text-xs font-medium tabular-nums">
            <span className="sr-only">Photo </span>
            {selectedIndex + 1}
            <span aria-hidden="true"> / </span>
            <span className="sr-only"> of </span>
            {photos.length}
          </span>
          <button
            type="button"
            aria-label="Next photo"
            aria-disabled={!api || selectedIndex === photos.length - 1}
            onClick={(event) => {
              if (api?.canScrollNext()) api.scrollNext(event.detail === 0);
            }}
            className={controlClass}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>

      <p className="mt-2 min-h-10 px-1 text-xs leading-5 text-muted-foreground sm:min-h-5">
        Photo by{" "}
        <a href={selectedPhoto.source} target="_blank" rel="noreferrer" className={creditLinkClass}>
          {selectedPhoto.author}
        </a>
        {" · "}
        <a href={selectedPhoto.license.url} target="_blank" rel="noreferrer" className={creditLinkClass}>
          {selectedPhoto.license.name}
        </a>
        {" · Resized and cropped"}
      </p>
    </Carousel>
  );
}
