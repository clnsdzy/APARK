"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { TreePine } from "lucide-react";
import { divIcon, latLngBounds, layerGroup, map, marker, tileLayer, type FitBoundsOptions, type Map as LeafletMap, type Marker, type Point } from "leaflet";
import { parks } from "@/lib/data";
import type { Park } from "@/lib/types";
import "leaflet/dist/leaflet.css";
import "./parks-map.css";

interface ParkPin {
  layer: Marker;
  host: HTMLDivElement;
}

const fitOptions: FitBoundsOptions = { paddingTopLeft: [62, 30], paddingBottomRight: [30, 34], maxZoom: 15, animate: false };

export function ParksMap({ results, search }: { results: Park[]; search: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [tilesUnavailable, setTilesUnavailable] = useState(false);
  const [mapState, setMapState] = useState<{ map: LeafletMap; pins: Map<string, ParkPin> } | null>(null);
  const resultIds = results.map((park) => park.id).join(" ");

  useEffect(() => {
    if (!container.current) return;

    const parkMap = map(container.current, {
      minZoom: 10,
      maxZoom: 17,
      zoomSnap: 0.25,
      zoomDelta: 1,
      scrollWheelZoom: false,
      dragging: !window.matchMedia("(pointer: coarse)").matches,
      inertia: false,
      zoomAnimation: false,
      fadeAnimation: false,
    });
    parkMap.attributionControl.setPrefix(false);

    let hasLoadedTile = false;
    tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      keepBuffer: 1,
      updateWhenIdle: true,
      updateWhenZooming: false,
      referrerPolicy: "strict-origin-when-cross-origin",
    })
      .on("tileerror", () => { if (!hasLoadedTile) setTilesUnavailable(true); })
      .on("tileload", () => {
        if (!hasLoadedTile) {
          hasLoadedTile = true;
          setTilesUnavailable(false);
        }
      })
      .addTo(parkMap);

    const pins = new Map(parks.map((park) => {
      const host = document.createElement("div");
      const label = document.createElement("span");
      label.textContent = park.name;
      const layer = marker([park.coordinates.lat, park.coordinates.lng], {
        icon: divIcon({ html: host, iconSize: [44, 44], iconAnchor: [22, 22], className: "apark-map-pin" }),
        keyboard: false,
        riseOnHover: true,
      }).bindTooltip(label, { direction: "top", offset: [0, -16], opacity: 1 });
      return [park.id, { layer, host }];
    }));
    setMapState({ map: parkMap, pins });

    return () => { parkMap.remove(); };
  }, []);

  useEffect(() => {
    if (!mapState) return;
    const { map: parkMap, pins } = mapState;
    const visiblePins = resultIds.split(" ").flatMap((id) => {
      const pin = pins.get(id);
      return pin ? [pin] : [];
    });
    const bounds = latLngBounds([]);
    for (const pin of visiblePins) bounds.extend(pin.layer.getLatLng());
    if (!bounds.isValid()) return;
    const clusters = layerGroup().addTo(parkMap);

    function drawPins() {
      clusters.clearLayers();
      const groups: { position: Point; pins: ParkPin[] }[] = [];
      for (const pin of visiblePins) {
        const position = parkMap.project(pin.layer.getLatLng());
        const nearby = groups.find((group) => group.position.distanceTo(position) < 36);
        if (nearby) nearby.pins.push(pin);
        else groups.push({ position, pins: [pin] });
      }

      const singlePins = new Set<ParkPin>();
      for (const group of groups) {
        const [firstPin] = group.pins;
        if (group.pins.length === 1 || parkMap.getZoom() === parkMap.getMaxZoom()) {
          for (const pin of group.pins) singlePins.add(pin);
          continue;
        }

        const groupBounds = latLngBounds(group.pins.map(({ layer }) => layer.getLatLng()));
        const center = groupBounds.getCenter();
        const button = document.createElement("button");
        button.type = "button";
        button.className = "apark-map-cluster";
        button.setAttribute("aria-label", `Zoom to ${group.pins.length} nearby parks`);
        const count = document.createElement("span");
        count.textContent = String(group.pins.length);
        button.append(count);
        button.addEventListener("click", () => {
          const wasFocused = document.activeElement === button;
          const zoom = parkMap.getZoom();
          parkMap.fitBounds(groupBounds, { ...fitOptions, maxZoom: parkMap.getMaxZoom() });
          if (parkMap.getZoom() <= zoom) parkMap.setZoomAround(center, zoom + 1, { animate: false });
          if (wasFocused) {
            const link = firstPin.host.querySelector("a");
            (link?.isConnected ? link : container.current)?.focus({ preventScroll: true });
          }
        });

        marker(center, {
          icon: divIcon({ html: button, iconSize: [44, 44], iconAnchor: [22, 22], className: "apark-map-pin" }),
          keyboard: false,
          zIndexOffset: 100,
        }).addTo(clusters);
      }

      for (const pin of pins.values()) {
        if (singlePins.has(pin)) {
          if (!parkMap.hasLayer(pin.layer)) pin.layer.addTo(parkMap);
        } else if (parkMap.hasLayer(pin.layer)) {
          pin.layer.remove();
        }
      }
    }

    const fitPins = () => { parkMap.fitBounds(bounds, fitOptions); };
    fitPins();
    drawPins();
    parkMap.on("zoomend", drawPins);
    parkMap.on("resize", fitPins);
    return () => {
      parkMap.off("zoomend", drawPins);
      parkMap.off("resize", fitPins);
      clusters.remove();
    };
  }, [mapState, resultIds]);

  return (
    <>
      <div ref={container} role="region" aria-label="Map of Abuja parks" className="apark-map size-full" />
      {tilesUnavailable && (
        <p role="status" className="pointer-events-none absolute inset-x-3 top-3 z-[1000] ml-13 w-fit rounded-lg bg-card px-2 py-1 text-xs text-foreground shadow-sm">
          Map background unavailable. Park pins are still available.
        </p>
      )}
      {mapState && results.map((park) => {
        const pin = mapState.pins.get(park.id);
        if (!pin) return null;

        return createPortal(
          <Link
            href={`/parks/${park.id}?${search}`}
            prefetch={false}
            aria-label={`Open ${park.name}`}
            onFocus={() => mapState.map.panInside(pin.layer.getLatLng(), { padding: [30, 30], animate: false })}
            className="apark-map-pin-link grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring motion-safe:[&:active:not(:focus-visible)>span]:scale-90"
          >
            <span className="grid size-7 place-items-center rounded-full border-2 border-white bg-primary text-primary-foreground shadow-sm motion-safe:transition-transform motion-safe:duration-120">
              <TreePine aria-hidden="true" className="size-3.5" />
            </span>
          </Link>,
          pin.host,
          park.id,
        );
      })}
    </>
  );
}
