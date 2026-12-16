import type { CarImageFrame, RecapVehicle } from "./app/contract";
import { carImage, type CarImageInput } from "./car-image";

function frame(
  left: number,
  top: number,
  width: number,
  height: number,
): CarImageFrame {
  return { left, top, width, height };
}

type Angles = {
  front: CarImageFrame;
  side: CarImageFrame;
  rear: CarImageFrame | null;
};
const current: Record<string, Angles> = {
  my: {
    front: frame(0.093, 0.172, 0.833, 0.632),
    side: frame(0.064, 0.19, 0.868, 0.547),
    rear: frame(0.089, 0.2, 0.81, 0.633),
  },
  m3: {
    front: frame(0.113, 0.244, 0.784, 0.557),
    side: frame(0.075, 0.251, 0.848, 0.477),
    rear: frame(0.119, 0.247, 0.759, 0.556),
  },
  ms: {
    front: frame(0.083, 0.253, 0.833, 0.554),
    side: frame(0.049, 0.251, 0.903, 0.479),
    rear: frame(0.099, 0.247, 0.81, 0.564),
  },
  mx: {
    front: frame(0.076, 0.172, 0.849, 0.64),
    side: frame(0.044, 0.177, 0.911, 0.554),
    rear: frame(0.095, 0.167, 0.819, 0.646),
  },
  ct: {
    front: frame(0.1, 0.193, 0.813, 0.64),
    side: frame(0.047, 0.204, 0.912, 0.526),
    rear: frame(0.075, 0.199, 0.849, 0.617),
  },
};

const earlier: Record<string, Angles> = {
  my: {
    front: frame(0.234, 0.282, 0.535, 0.415),
    side: frame(0.214, 0.287, 0.571, 0.36),
    rear: frame(0.237, 0.282, 0.519, 0.416),
  },
  m3: {
    front: frame(0.145, 0.294, 0.688, 0.444),
    side: frame(0.106, 0.259, 0.792, 0.422),
    rear: null,
  },
  ms: {
    front: frame(0.203, 0.183, 0.589, 0.56),
    side: frame(0.097, 0.26, 0.807, 0.411),
    rear: null,
  },
  mx: {
    front: frame(0.27, 0.284, 0.444, 0.405),
    side: frame(0.183, 0.297, 0.635, 0.373),
    rear: frame(0.281, 0.27, 0.445, 0.408),
  },
};

export function recapVehicle(car: CarImageInput): RecapVehicle | null {
  const overview = carImage(car);
  if (!overview) return null;
  const url = new URL(overview.url);
  const modern = url.searchParams.has("context");
  const model = url.searchParams.get("model") ?? "";
  const frames = (modern ? current : earlier)[model];
  if (!frames) return null;
  if (modern)
    url.searchParams.set(
      "crop",
      model === "ct" ? "1504,846,208,116" : "1280,720,320,174",
    );
  else url.searchParams.set("size", "1920");

  function photo(bounds: CarImageFrame, view?: string) {
    const source = new URL(url);
    if (view) source.searchParams.set("view", view);
    return { url: source.href, frame: bounds };
  }
  return {
    overview,
    front: photo(frames.front),
    side: photo(frames.side, modern ? "SIDE" : "STUD_SIDE"),
    rear: frames.rear
      ? photo(frames.rear, modern ? "REAR34" : "STUD_REAR")
      : null,
  };
}
