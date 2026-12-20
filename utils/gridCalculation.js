
const EARTH_RADIUS_KM = 6371;

export const generateGridId = (lat, lon) => {
  return `${Number(lat).toFixed(1)}_${Number(lon).toFixed(1)}`;
};

export const getCoordinates = (location) => ({
  lat: Number(location.lat ?? location.latitude),
  lon: Number(location.lon ?? location.lng ?? location.longitude),
});

export const haversineDistance = (point1, point2) => {
  const toRadians = (degree) => degree * Math.PI / 180;

  const lat1 = toRadians(point1.lat);
  const lat2 = toRadians(point2.lat);

  const deltaLat = toRadians(point2.lat - point1.lat);
  const deltaLon = toRadians(point2.lon - point1.lon);

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLon / 2) ** 2;

  const c = 2 * Math.atan2(
    Math.sqrt(a),
    Math.sqrt(1 - a)
  );

  return EARTH_RADIUS_KM * c;
};

// Generates rings:
// Ring 0 = 1 grid
// Ring 1 = 8 grids
// Ring 2 = 16 grids
export const generateGridRings = (lat, lon, maxDistanceKm) => {
  const baseLat = Number(lat.toFixed(1));
  const baseLon = Number(lon.toFixed(1));

  const latStepKm = 11.1195;
  const lonStepKm = Math.max(
    0.01,
    11.1195 * Math.cos(lat * Math.PI / 180)
  );

  // Extra ring ensures boundary cells are included.
  const maxRing = Math.ceil(
    maxDistanceKm / Math.min(latStepKm, lonStepKm)
  ) + 1;

  const rings = [];

  for (let radius = 0; radius <= maxRing; radius++) {
    const ring = [];

    if (radius === 0) {
      ring.push(generateGridId(baseLat, baseLon));
    } else {
      for (let x = -radius; x <= radius; x++) {
        for (let y = -radius; y <= radius; y++) {
          if (
            Math.max(Math.abs(x), Math.abs(y)) !== radius
          ) continue;

          const nextLat = baseLat + x * 0.1;
          let nextLon = baseLon + y * 0.1;

          // Normalize longitude.
          nextLon = ((nextLon + 180) % 360 + 360) % 360 - 180;

          if (nextLat < -90 || nextLat > 90) continue;

          ring.push(generateGridId(nextLat, nextLon));
        }
      }
    }

    rings.push([...new Set(ring)]);
  }

  return rings;
};
