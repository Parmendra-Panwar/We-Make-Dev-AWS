import { ExpressError } from "./ExpressError.js";

export default (location) => {
  if (
    !location ||
    typeof location.lat !== "number" ||
    typeof location.lon !== "number" ||
    location.lat < -90 ||
    location.lat > 90 ||
    location.lon < -180 ||
    location.lon > 180
  ) {
    throw new ExpressError(400, "Invalid latitude or longitude");
  }
}