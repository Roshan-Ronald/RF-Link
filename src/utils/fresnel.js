const EARTH_RADIUS = 6371000

export function haversineDistanceMeters(a, b) {
  const toRad = (d) => (d * Math.PI) / 180
  const lat1 = toRad(a.lat)
  const lon1 = toRad(a.lng)
  const lat2 = toRad(b.lat)
  const lon2 = toRad(b.lng)

  const dLat = lat2 - lat1
  const dLon = lon2 - lon1
  const sinDlat = Math.sin(dLat / 2)
  const sinDlon = Math.sin(dLon / 2)
  const aa = sinDlat * sinDlat + Math.cos(lat1) * Math.cos(lat2) * sinDlon * sinDlon
  const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa))
  return EARTH_RADIUS * c
}

export function fresnelRadiusMeters(frequencyHz, totalDistanceMeters) {
  const lambda = 3e8 / frequencyHz
  const d1 = totalDistanceMeters / 2
  const d2 = d1
  const r = Math.sqrt((lambda * d1 * d2) / (d1 + d2))
  return r
}

export function bearingDegrees(a, b) {
  const toRad = (d) => (d * Math.PI) / 180
  const toDeg = (r) => (r * 180) / Math.PI
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const dLon = toRad(b.lng - a.lng)
  const y = Math.sin(dLon) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon)
  return (toDeg(Math.atan2(y, x)) + 360) % 360
}

export function destinationPoint(start, bearingDeg, distanceMeters) {
  const brng = (bearingDeg * Math.PI) / 180
  const R = EARTH_RADIUS
  const lat1 = (start.lat * Math.PI) / 180
  const lon1 = (start.lng * Math.PI) / 180
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(distanceMeters / R) + Math.cos(lat1) * Math.sin(distanceMeters / R) * Math.cos(brng))
  const lon2 = lon1 + Math.atan2(Math.sin(brng) * Math.sin(distanceMeters / R) * Math.cos(lat1), Math.cos(distanceMeters / R) - Math.sin(lat1) * Math.sin(lat2))
  return { lat: (lat2 * 180) / Math.PI, lng: ((lon2 * 180) / Math.PI + 540) % 360 - 180 }
}

export default { haversineDistanceMeters, fresnelRadiusMeters, bearingDegrees, destinationPoint }
