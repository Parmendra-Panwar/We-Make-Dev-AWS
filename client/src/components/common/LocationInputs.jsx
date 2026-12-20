import { useState } from 'react'
import { CompassIcon } from './Icons'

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
        <span className="block text-xs font-medium text-zinc-700">{label}</span>
        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 transition-colors hover:text-sky-800 disabled:opacity-50"
        >
          <CompassIcon className="h-3.5 w-3.5" />
          {locating ? 'Locating...' : 'Use current location'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label htmlFor="coord-lat" className="block text-[11px] font-medium text-zinc-500">
            Latitude
          </label>
          <input
            id="coord-lat"
            type="number"
            step="any"
            value={lat}
            onChange={(e) => onLatChange(e.target.value)}
            placeholder="23.2156"
            className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
            required={required}
          />
        </div>
        <div>
          <label htmlFor="coord-lon" className="block text-[11px] font-medium text-zinc-500">
            Longitude
          </label>
          <input
            id="coord-lon"
            type="number"
            step="any"
            value={lon}
            onChange={(e) => onLonChange(e.target.value)}
            placeholder="77.4305"
            className="mt-1 w-full rounded border border-zinc-300 bg-white px-3 py-1.5 font-mono text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sky-600 focus:ring-1 focus:ring-sky-600 focus:outline-none"
            required={required}
          />
        </div>
      </div>

      {geoError && <p className="text-xs text-rose-600">{geoError}</p>}
    </div>
  )
}
