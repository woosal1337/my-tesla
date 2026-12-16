import type {
  CarImageFrame,
  RecapChapter,
  RecapVehicle,
} from "../src/lib/app/contract";

export const chapterViews = {
  travel: "front",
  distance: "side",
  hour: "rear",
  destinations: "front",
  ascent: "side",
  recovery: "front",
  plugged: "rear",
  network: "side",
  charge: "rear",
  capacity: "front",
  cost: "side",
  software: "rear",
  collection: "front",
} as const satisfies Record<RecapChapter["shot"], keyof RecapVehicle>;

export type PhotoState = Partial<
  Record<keyof RecapVehicle, "ready" | "failed">
>;

export function photosFor(
  vehicle: RecapVehicle,
  shot: RecapChapter["shot"],
  state: PhotoState,
) {
  const preferred = chapterViews[shot];
  const sources: (keyof RecapVehicle)[] = ["front", "side", "rear"];
  if (state.front !== "ready") sources.push("overview");
  const loaded = (angle: keyof RecapVehicle) =>
    !!vehicle[angle] && state[angle] === "ready";
  const choices: (keyof RecapVehicle)[] = [
    preferred,
    "front",
    "overview",
    "side",
    "rear",
  ];
  const chosen = choices.find(loaded);
  return sources.flatMap((angle) => {
    const photo = vehicle[angle];
    return photo && state[angle] !== "failed"
      ? [
          {
            angle,
            url: photo.url,
            frame: photo.frame,
            visible: chosen === angle,
          },
        ]
      : [];
  });
}

export function photoBox(frame: CarImageFrame, width: number, height: number) {
  const ratio = 16 / 9;
  const w = Math.min(
    (width * 0.93) / frame.width,
    (height * 0.9 * ratio) / frame.height,
  );
  const h = w / ratio;
  return {
    width: w,
    height: h,
    left: width / 2 - w * (frame.left + frame.width / 2),
    top: height / 2 - h * (frame.top + frame.height / 2),
  };
}
