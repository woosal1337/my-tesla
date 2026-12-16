import { expect, test } from "bun:test";
import { recapVehicle } from "./recap-vehicle";
import { chapterViews, photoBox, photosFor } from "../../shared/recap-photos";
import {
  storyAction,
  initialPlayback,
  chapterAward,
  swipeDirection,
} from "../../shared/recap-story";
import { carImage } from "./car-image";

const car = {
  model: "Y",
  modelYear: 2026,
  wheelType: "Aperture18",
  exteriorColor: "StealthGrey",
  trimBadging: "50",
};
test.each([
  ["Y", 2026, "Aperture18", true],
  ["Y", 2022, "Gemini19", false],
  ["3", 2021, "Pinwheel18CapKit", false],
  ["3", 2024, "Photon18", true],
  ["S", 2018, "Slipstream19Silver", false],
  ["S", 2022, "Tempest19", true],
  ["S", 2026, null, true],
  ["X", 2018, "AeroTurbine20", false],
  ["X", 2022, "Cyberstream20", true],
  ["X", 2026, null, true],
  ["Cybertruck", 2024, "CybertruckPremium", true],
] as const)(
  "Keep the Overview options and full body of Model %s from %i",
  (model, modelYear, wheelType, modern) => {
    const input = {
      ...car,
      model,
      modelYear,
      wheelType,
      exteriorColor: "PearlWhite",
    };
    const photos = recapVehicle(input)!;
    expect(photos.overview).toEqual(carImage(input)!);
    const source = new URL(photos.overview.url);
    const angle = (url: string) => new URL(url).searchParams.get("view");
    expect(angle(photos.front.url)).toBe(angle(source.href));
    expect(angle(photos.side.url)).toBe(modern ? "SIDE" : "STUD_SIDE");
    if ((model === "3" || model === "S") && !modern)
      expect(photos.rear).toBeNull();
    else expect(angle(photos.rear!.url)).toBe(modern ? "REAR34" : "STUD_REAR");
    for (const photo of [photos.front, photos.side, photos.rear]) {
      if (!photo) continue;
      const url = new URL(photo.url);
      expect(url.origin).toBe("https://static-assets.tesla.com");
      for (const name of ["model", "options", "bkba_opt", "context", "overlay"])
        expect(url.searchParams.get(name)).toBe(source.searchParams.get(name));
      expect(url.searchParams.get("size")).toBe(modern ? "1440" : "1920");
      if (modern)
        expect(url.searchParams.get("crop")).toBe(
          model === "Cybertruck" ? "1504,846,208,116" : "1280,720,320,174",
        );
      const f = photo.frame;
      for (const [w, h] of [
        [320, 150],
        [430, 242],
        [930, 360],
        [820, 162],
      ]) {
        const box = photoBox(f, w, h);
        expect(box.width / box.height).toBeCloseTo(16 / 9, 8);
        expect(box.left + box.width * f.left).toBeGreaterThan(0);
        expect(box.top + box.height * f.top).toBeGreaterThan(0);
        expect(box.left + box.width * (f.left + f.width)).toBeLessThan(w);
        expect(box.top + box.height * (f.top + f.height)).toBeLessThan(h);
      }
    }
  },
);
test("Use the Juniper options and never guess an unknown car", () => {
  const photo = recapVehicle(car)!.front;
  expect(new URL(photo.url).searchParams.get("options")).toBe(
    "$MTY61,$PN01,$WY18P,$IBB3",
  );
  expect(recapVehicle({ ...car, exteriorColor: "unknown" })).toBeNull();
  expect(recapVehicle({ ...car, model: "Roadster" })).toBeNull();
});
test("Only one loaded angle is visible and each missing image has a fallback", () => {
  const photos = recapVehicle(car)!;
  const ready = {
    front: "ready",
    side: "ready",
    rear: "ready",
    overview: "ready",
  } as const;
  for (const shot of Object.keys(
    chapterViews,
  ) as (keyof typeof chapterViews)[]) {
    const active = photosFor(photos, shot, ready).filter((p) => p.visible);
    expect(active.map((p) => p.angle)).toEqual([chapterViews[shot]]);
  }
  expect(
    photosFor(photos, "hour", { rear: "failed", front: "ready" }).find(
      (p) => p.visible,
    )?.angle,
  ).toBe("front");
  expect(
    photosFor(photos, "travel", { overview: "ready" }).find((p) => p.visible)
      ?.angle,
  ).toBe("overview");
  expect(
    photosFor({ ...photos, rear: null }, "hour", ready).find((p) => p.visible)
      ?.angle,
  ).toBe("front");
  expect(
    photosFor(photos, "hour", {
      overview: "failed",
      front: "failed",
      side: "failed",
      rear: "failed",
    }),
  ).toEqual([]);
});
test("A hold does not clear Pause and Replay starts at the first card", () => {
  const paused = storyAction(initialPlayback, "pause", 2);
  const held = storyAction(paused, "hold", 2);
  expect(held.held).toBe(true);
  expect(storyAction(held, "release", 2)).toEqual(paused);
  expect(storyAction(paused, "previous", 2)).toEqual(paused);
  const second = storyAction(held, "next", 2);
  expect(second).toEqual({ ...paused, index: 1 });
  const done = storyAction(second, "next", 2);
  expect(done.summary).toBe(true);
  expect(storyAction(done, "return", 2)).toEqual(second);
  expect(storyAction(done, "replay", 2)).toEqual(initialPlayback);
  expect(swipeDirection(12, -6)).toBe(0);
  expect(swipeDirection(-80, 12)).toBe(1);
  expect(swipeDirection(2, 112)).toBe(-1);
  const badges = [
    { id: "road", earned: null },
    { id: "days", earned: "21 May" },
  ];
  expect(chapterAward("travel", badges)).toBe(badges[1]);
  expect(chapterAward("cost", badges)).toBeUndefined();
});
