import { appContext, appJson, appNotFound } from "@/lib/app/request";
import { loadRecap } from "@/lib/recap-data";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/app/cars/[carId]/recap">,
) {
  const context = await appContext(params);
  if (!context) return appNotFound();
  const { car, f, now } = context;
  const page = await loadRecap(car, f, now);
  return page
    ? appJson(page)
    : appJson({ error: "The recap opens in December." }, 410);
}
