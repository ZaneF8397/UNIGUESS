"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";
import { geoJSON, latLngBounds, type PathOptions } from "leaflet";
import type { CampusData, GuessResult } from "@/types/campus";

interface CampusMapProps {
  campus: CampusData;
  results: GuessResult[];
  focusLandmarkId?: string;
  canGuess: boolean;
  onGuess: (landmarkId: string) => void;
  mobileMenuItems: ReactNode;
}

function getCampusMapBounds(campus: CampusData) {
  const bounds = latLngBounds([]);
  for (const landmark of campus.landmarks) {
    const landmarkBounds = geoJSON(landmark.geometry).getBounds();
    if (!landmarkBounds.isValid()) {
      throw new Error(`Landmark "${landmark.id}" has no valid geometry.`);
    }
    bounds.extend(landmarkBounds);
  }
  if (!bounds.isValid()) {
    throw new Error(`Campus "${campus.id}" has no valid landmark bounds.`);
  }
  return bounds.pad(0.6);
}

function MapFocus({
  campus,
  focusLandmarkId,
}: Pick<CampusMapProps, "campus" | "focusLandmarkId">) {
  const map = useMap();

  useEffect(() => {
    if (!focusLandmarkId) return;
    const landmark = campus.landmarks.find(({ id }) => id === focusLandmarkId);
    if (landmark) {
      map.flyTo([landmark.coordinates[1], landmark.coordinates[0]], 18, {
        duration: 0.8,
      });
    }
  }, [campus.landmarks, focusLandmarkId, map]);

  return null;
}

function MobileMapToolbar({ children }: { children: ReactNode }) {
  const map = useMap();

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-[1100] flex h-[54px] items-center justify-between gap-2 border-t border-[#e7e2eb] bg-[#f7f5ef] px-3 lg:hidden"
      onClick={(event) => event.stopPropagation()}
    >
      {children && <div className="flex items-center gap-2">{children}</div>}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="map-glass icon-button text-slate-700"
          aria-label="Zoom in"
          onClick={() => map.zoomIn()}
        >
          <Plus size={18} />
        </button>
        <button
          type="button"
          className="map-glass icon-button text-slate-700"
          aria-label="Zoom out"
          onClick={() => map.zoomOut()}
        >
          <Minus size={18} />
        </button>
      </div>
    </div>
  );
}

export default function CampusMap({
  campus,
  results,
  focusLandmarkId,
  canGuess,
  onGuess,
  mobileMenuItems,
}: CampusMapProps) {
  const cartoApiKey = process.env.NEXT_PUBLIC_CARTO_API_KEY?.trim();
  const campusMapBounds = useMemo(
    () => getCampusMapBounds(campus),
    [campus],
  );
  const [useFallbackTiles, setUseFallbackTiles] = useState(!cartoApiKey);
  const resultById = new Map(results.map((result) => [result.landmarkId, result]));
  const useCartoTiles = Boolean(cartoApiKey) && !useFallbackTiles;
  const tileUrl = useCartoTiles
    ? `https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(cartoApiKey ?? "")}`
    : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const tileAttribution = useCartoTiles
    ? '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
    : 'Tiles &copy; Esri — Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community; &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>';

  return (
    <MapContainer
      center={[campus.center[1], campus.center[0]]}
      zoom={campus.zoom}
      maxBounds={campusMapBounds}
      maxBoundsViscosity={1}
      minZoom={14}
      maxZoom={18}
      scrollWheelZoom
      className="h-full w-full bg-[#e8e8e1]"
      zoomControl={false}
      attributionControl
    >
      <ZoomControl position="topright" />
      <TileLayer
        key={useCartoTiles ? "carto" : "imagery"}
        url={tileUrl}
        attribution={tileAttribution}
        maxZoom={18}
        subdomains="abcd"
        eventHandlers={
          useCartoTiles
            ? { tileerror: () => setUseFallbackTiles(true) }
            : undefined
        }
      />
      {campus.landmarks.map((landmark) => {
        const result = resultById.get(landmark.id);
        const style: PathOptions = {
          color: result?.color ?? "#8b9b8f",
          weight: result ? 2 : 1.5,
          opacity: result ? 0.95 : 0.7,
          fillColor: result?.color ?? "#cbd8ce",
          fillOpacity: result ? 0.68 : 0.25,
        };
        // Leaflet only reads `interactive` when creating a GeoJSON layer.
        return (
          <GeoJSON
            key={`${landmark.id}-${canGuess}`}
            data={landmark.geometry}
            style={style}
            interactive={canGuess}
            eventHandlers={{
              click: () => onGuess(landmark.id),
              mouseover: (event) => {
                if (!result) event.target.setStyle({ weight: 3, fillOpacity: 0.28 });
              },
              mouseout: (event) => {
                if (!result) event.target.setStyle(style);
              },
            }}
          />
        );
      })}
      <MapFocus campus={campus} focusLandmarkId={focusLandmarkId} />
      <MobileMapToolbar>{mobileMenuItems}</MobileMapToolbar>
    </MapContainer>
  );
}
