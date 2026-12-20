export default (lat, lon) => {
  const latInt = Math.floor(lat * 10);
  const lonInt = Math.floor(lon * 10);

  return `LAT${String(latInt).padStart(4, "0")}LON${String(lonInt).padStart(5, "0")}`;
}