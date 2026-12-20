import { useState } from 'react'

export default function LocationInputs({
  lat,
  lon,
  onLatChange,
  onLonChange,
  label = 'Location Coordinates',
  required = true,
}) {
  const [geoError, setGeoError] = useState('')
  const [locating, setLocating] = useState(false)

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setGeoError('Geolocation is not supported by your browser.')
      return
    }
    setGeoError('')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        onLatChange(position.coords.latitude.toFixed(4))
        onLonChange(position.coords.longitude.toFixed(4))
        setLocating(false)
      },
      () => {
        setGeoError('Unable to retrieve your current location.')
        setLocating(false)
      }
    )
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="block text-sm font-medium text-slate-700">{label}</span>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="text-xs font-medium text-sky-700 hover:text-sky-800 disabled:opacity-50"
        >
          {locating ? 'Locating...' : 'Use current location'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="coord-lat" className="block text-xs text-slate-500">
            Latitude
          </label>
          <input
            id="coord-lat"
            type="number"
            step="any"
            value={lat}
            onChange={(e) => onLatChange(e.target.value)}
            placeholder="e.g. 23.2156"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            required={required}
          />
        </div>
        <div>
          <label htmlFor="coord-lon" className="block text-xs text-slate-500">
            Longitude
          </label>
          <input
            id="coord-lon"
            type="number"
            step="any"
            value={lon}
            onChange={(e) => onLonChange(e.target.value)}
            placeholder="e.g. 77.4305"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            required={required}
          />
        </div>
      </div>

      {geoError && <p className="text-xs text-rose-600">{geoError}</p>}
    </div>
  )
}
