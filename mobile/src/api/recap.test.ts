import { expect, test } from "bun:test";
import { overviewPage, recapPage } from "./responses";

const overview = { car: {}, activity: {}, callouts: [], menu: [], stats: [] };
const story = {
  shot: "hour" as const,
  title: "The road",
  value: "1 km",
  detail: "Drive",
  facts: [],
  label: "One kilometer",
};
const badge = {
  id: "owl",
  name: "Night Owl",
  value: "3",
  rule: "Charge at night",
  earned: null,
  label: "Night Owl",
};
const page = {
  vehicle: null,
  animate: true,
  title: "Car",
  subtitle: "2026",
  collection: "Badges",
  year: 2026,
  endsAt: 1798761600000,
  chapters: [story],
  badges: [badge],
  months: [],
  empty: null,
};
test("Older servers can omit the December offer", () => {
  expect(overviewPage(overview)).not.toBeNull();
  expect(overviewPage({ ...overview, recap: null })).not.toBeNull();
  expect(
    overviewPage({
      ...overview,
      recap: { year: 2026, label: "Open", endsAt: page.endsAt },
    }),
  ).not.toBeNull();
  expect(overviewPage({ ...overview, recap: { label: "Open" } })).toBeNull();
});
test("Check every chapter, image name, month and badge before drawing", () => {
  expect(recapPage(page)).toEqual(page);
  expect(recapPage({ ...page, chapters: [] })).toBeNull();
  expect(
    recapPage({ ...page, empty: "No records", chapters: [], badges: [] }),
  ).not.toBeNull();
  expect(
    recapPage({ ...page, chapters: [{ ...story, facts: [null] }] }),
  ).toBeNull();
  expect(
    recapPage({ ...page, chapters: [{ ...story, shot: "other" }] }),
  ).toBeNull();
  expect(
    recapPage({ ...page, badges: [{ ...badge, id: "../file" }] }),
  ).toBeNull();
  expect(recapPage({ ...page, months: [{ name: "March" }] })).toBeNull();
});

test("The recap accepts only Tesla image URLs and bounded frames for each angle", () => {
  const photo = {
    url: "https://static-assets.tesla.com/configurator/compositor?model=my",
    frame: { left: 0, top: 0, width: 1, height: 1 },
  };
  const vehicle = { front: photo, side: photo, rear: photo, overview: photo };
  expect(recapPage({ ...page, vehicle })).not.toBeNull();
  expect(
    recapPage({ ...page, vehicle: { ...vehicle, rear: null } }),
  ).not.toBeNull();
  for (const key of Object.keys(vehicle)) {
    for (const change of [
      {
        url: "https://static-assets.tesla.com.example.org/configurator/compositor?model=my",
      },
      {
        url: "http://static-assets.tesla.com/configurator/compositor?model=my",
      },
      { url: "https://example.org/car" },
      { frame: { ...photo.frame, left: 0.9 } },
    ]) {
      expect(
        recapPage({
          ...page,
          vehicle: { ...vehicle, [key]: { ...photo, ...change } },
        }),
      ).toBeNull();
    }
  }
});
