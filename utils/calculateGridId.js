export default (lat, lon) => {
  return `${Number(lat).toFixed(1)}_${Number(lon).toFixed(1)}`;
};