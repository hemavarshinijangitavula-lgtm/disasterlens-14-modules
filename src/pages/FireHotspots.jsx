
import { useCallback, useEffect, useState } from 'react'
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet'

import { fetchFireHotspots } from '../services/api'
import 'leaflet/dist/leaflet.css'

const DEFAULTS = {
  west: 78,
  south: 13,
  east: 79,
  north: 14,
  days: 1,
  source: 'VIIRS_SNPP_NRT'
}

// Automatically zoom the map to show returned hotspots
function FitPoints({ points }) {
  const map = useMap()

  useEffect(() => {
    if (!points || points.length === 0) return

    const bounds = points.map((point) => [
      point.latitude,
      point.longitude
    ])

    map.fitBounds(bounds, {
      padding: [25, 25],
      maxZoom: 10
    })
  }, [map, points])

  return null
}

export default function FireHotspots() {
  const [filters, setFilters] = useState({ ...DEFAULTS })
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loadHint, setLoadHint] = useState('')

  // Update individual filter values
  const update = (key, value) => {
    setFilters((previous) => ({
      ...previous,
      [key]: value
    }))
}

  // Fetch satellite hotspot data from FastAPI
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    setLoadHint('')

    try {
      const response = await fetchFireHotspots(filters)
      const result = response.data

      setData(result)

      const count = result?.count ?? result?.hotspots?.length ?? 0

      setLoadHint(
        count > 0
          ? `${count} hotspot records returned successfully.`
          : 'No hotspots found for the selected area and date.'
      )
    } catch (err) {
      setData(null)

      setError(
        err?.response?.data?.detail ||
        err?.message ||
        'Unable to retrieve satellite hotspot data.'
      )
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Load data when the page opens or filters change
  useEffect(() => {
    load()
  }, [load])

  const points = data?.hotspots || []

  // Reset all filters
  const resetFilters = () => {
    setFilters({ ...DEFAULTS })
  }

  return (
    <section className="page-content fire-page">

      {/* Page Header */}
      <div className="page-heading">
        <div>
          <h1>Satellite Fire Hotspots</h1>
          <p>
            Near-real-time thermal detections from NASA FIRMS.
            Satellite detections are not confirmed fire perimeters.
          </p>
        </div>

        <button
          className="primary-btn"
          onClick={load}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh satellite data'}
        </button>
      </div>

      {/* Search and Filter Panel */}
      <div className="fire-controls card">
        <div className="fire-filter-grid">

          <label>
            West longitude
            <input
              type="number"
              step="0.1"
              value={filters.west}
              onChange={(e) =>
                update('west', Number(e.target.value))
              }
            />
          </label>

          <label>
            South latitude
            <input
              type="number"
              step="0.1"
              value={filters.south}
              onChange={(e) =>
                update('south', Number(e.target.value))
              }
            />
          </label>

          <label>
            East longitude
            <input
              type="number"
              step="0.1"
              value={filters.east}
              onChange={(e) =>
                update('east', Number(e.target.value))
              }
            />
          </label>

          <label>
            North latitude
            <input
              type="number"
              step="0.1"
              value={filters.north}
              onChange={(e) =>
                update('north', Number(e.target.value))
              }
            />
          </label>

          <label>
            Past days
            <select
              value={filters.days}
              onChange={(e) =>
                update('days', Number(e.target.value))
              }
            >
              {[1, 2, 3, 4, 5].map((day) => (
                <option key={day} value={day}>
                  {day} day{day > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </label>

          <label>
            Satellite source
            <select
              value={filters.source}
              onChange={(e) =>
                update('source', e.target.value)
              }
            >
              <option value="VIIRS_SNPP_NRT">
                VIIRS Suomi-NPP
              </option>

              <option value="VIIRS_NOAA20_NRT">
                VIIRS NOAA-20
              </option>

              <option value="VIIRS_NOAA21_NRT">
                VIIRS NOAA-21
              </option>

              <option value="MODIS_NRT">
                MODIS
              </option>
            </select>
          </label>

        </div>

        <div className="fire-actions">
          <button
            className="primary-btn"
            onClick={load}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Apply filters'}
          </button>

          <button
            className="secondary-btn"
            onClick={resetFilters}
            disabled={loading}
          >
            Reset area
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="error-banner">
          <strong>Fire data unavailable</strong>
          <p>{error}</p>
          <span>
            Check your NASA FIRMS MAP_KEY in backend/.env
            and make sure FastAPI is running.
          </span>
        </div>
      )}

      {/* Success Message */}
      {loadHint && !error && (
        <div className="info-banner">
          {loadHint}
        </div>
      )}

      {/* Summary Cards */}
      <div className="fire-summary-grid">

        <div className="card fire-summary">
          <span>Hotspot detections</span>
          <strong>
            {data?.count ?? points.length ?? '—'}
          </strong>
        </div>

        <div className="card fire-summary">
          <span>Data provider</span>
          <strong>NASA FIRMS</strong>
        </div>

        <div className="card fire-summary">
          <span>Selected period</span>
          <strong>
            {filters.days} day{filters.days > 1 ? 's' : ''}
          </strong>
        </div>

      </div>

      {/* Satellite Map */}
      <div className="card fire-map-card">

        {loading && (
          <div className="map-loading">
            Loading satellite hotspot data...
          </div>
        )}

        <MapContainer
          center={[13.5, 78.5]}
          zoom={7}
          className="fire-map"
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <FitPoints points={points} />

          {points.map((point, index) => (
            <CircleMarker
              key={`${point.latitude}-${point.longitude}-${index}`}
              center={[
                point.latitude,
                point.longitude
              ]}
              radius={Math.max(
                5,
                Math.min(12, (point.frp || 1) + 4)
              )}
              pathOptions={{
                color: '#f97316',
                fillColor: '#fb923c',
                fillOpacity: 0.75,
                weight: 1
              }}
            >
              <Popup>
                <strong>Satellite Hotspot</strong>
                <br />

                Coordinates:
                {' '}
                {Number(point.latitude).toFixed(4)},
                {' '}
                {Number(point.longitude).toFixed(4)}
                <br />

                FRP:
                {' '}
                {point.frp ?? 'N/A'} MW
                <br />

                Brightness:
                {' '}
                {point.brightness ?? 'N/A'}
                <br />

                Confidence:
                {' '}
                {point.confidence ?? 'N/A'}
                <br />

                Date/Time:
                {' '}
                {point.acquisition_date || 'N/A'}
                {' '}
                {point.acquisition_time || ''}
                <br />

                Satellite:
                {' '}
                {point.satellite || 'N/A'}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      {/* Hotspot Data Table */}
      <div className="card fire-table-card">
        <h2>Latest detections</h2>

        {points.length === 0 ? (
          <p className="muted">
            {loading
              ? 'Retrieving satellite records...'
              : 'No detection records to display. Configure the NASA key or adjust the bounding box.'}
          </p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Latitude</th>
                  <th>Longitude</th>
                  <th>FRP (MW)</th>
                  <th>Brightness</th>
                  <th>Confidence</th>
                  <th>Date</th>
                  <th>Satellite</th>
                </tr>
              </thead>

              <tbody>
                {points.slice(0, 150).map((point, index) => (
                  <tr
                    key={`${point.latitude}-${point.longitude}-${index}`}
                  >
                    <td>
                      {Number(point.latitude).toFixed(4)}
                    </td>

                    <td>
                      {Number(point.longitude).toFixed(4)}
                    </td>

                    <td>
                      {point.frp ?? '—'}
                    </td>

                    <td>
                      {point.brightness ?? '—'}
                    </td>

                    <td>
                      {point.confidence ?? '—'}
                    </td>

                    <td>
                      {point.acquisition_date || '—'}
                    </td>

                    <td>
                      {point.satellite || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Safety Disclaimer */}
      <p className="fire-disclaimer">
        NASA FIRMS detections indicate satellite-observed thermal
        anomalies. They may include non-fire sources and should be
        cross-checked with local reports and official agencies before
        emergency decisions are made.
      </p>

    </section>
  )
}
