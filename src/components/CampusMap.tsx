"use client";

import { useEffect } from "react";
import {
  GeoJSON,
  MapContainer,
  TileLayer,
  ZoomControl,
  useMap,
} from "react-leaflet";
import type { PathOptions } from "leaflet";
import type { CampusData, GuessResult } from "@/types/campus";

interface CampusMapProps {
  campus: CampusData;
  results: GuessResult[];
  focusLandmarkId?: string;
  canGuess: boolean;
  onGuess: (landmarkId: string) => void;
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

export default function CampusMap({
  campus,
  results,
  focusLandmarkId,
  canGuess,
  onGuess,
}: CampusMapProps) {
  const resultById = new Map(results.map((result) => [result.landmarkId, result]));
  const tileUrl = `https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png?key=${process.env.NEXT_PUBLIC_CARTO_API_KEY || ""}`;

  return (
    <MapContainer
      center={[campus.center[1], campus.center[0]]}
      zoom={campus.zoom}
      minZoom={14}
      maxZoom={20}
      scrollWheelZoom
      className="h-full w-full bg-[#e8e8e1]"
      zoomControl={false}
      attributionControl
    >
      <ZoomControl position="topright" />
      <TileLayer
        url={tileUrl}
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, &copy; <a href="https://carto.com/attributions">CARTO</a>'
        maxZoom={20}
        subdomains="abcd"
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
        return (
          <GeoJSON
            key={landmark.id}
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
    </MapContainer>
  );
}
