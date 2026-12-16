"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { RecapChapter, RecapVehicle } from "@/lib/app/contract";
import {
  photoBox,
  photosFor,
  type PhotoState,
} from "../../shared/recap-photos";

export function RecapCar({
  vehicle,
  shot,
}: {
  vehicle: RecapVehicle;
  shot: RecapChapter["shot"];
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [state, setState] = useState<PhotoState>({});
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div aria-hidden ref={stage} className="absolute inset-0 overflow-hidden">
      {photosFor(vehicle, shot, state).map(({ angle, url, frame, visible }) => (
        <Image
          key={angle}
          alt=""
          src={url}
          width={1440}
          height={810}
          loading="eager"
          fetchPriority={angle === "front" ? "high" : "auto"}
          unoptimized
          draggable={false}
          referrerPolicy="no-referrer"
          className="absolute max-w-none object-contain"
          style={{
            ...photoBox(frame, size.width, size.height),
            opacity: visible ? 1 : 0,
          }}
          onLoad={() => setState((s) => ({ ...s, [angle]: "ready" }))}
          onError={() => setState((s) => ({ ...s, [angle]: "failed" }))}
        />
      ))}
    </div>
  );
}
