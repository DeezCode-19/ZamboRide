const maxSegments = 3;
const maxLegs = 4;
const maxSuggestions = 3;
const transferPenaltyMinutes = 4;

export function tripDuration(route) {
  let min = 0;
  let max = 0;
  for (const leg of route.legs) {
    if (!leg.durationMinutes) return null;
    min += leg.durationMinutes.min;
    max += leg.durationMinutes.max;
  }
  return { min, max };
}

function compareCandidates(a, b) {
  return Number(!a.duration) - Number(!b.duration)
    || a.score - b.score
    || a.legs.length - b.legs.length
    || a.id.localeCompare(b.id);
}

function candidate(path, places) {
  const legs = path.flatMap((segment) => segment.legs);
  const sources = path.map((segment) => segment.evidence);
  const usesDemoPlace = legs.some((leg) => (
    places.get(leg.fromId).evidence.status === "demo" || places.get(leg.toId).evidence.status === "demo"
  ));
  const evidence = usesDemoPlace || sources.some((source) => source.status === "demo")
    ? { status: "demo", sourceUrl: null, checkedOn: null }
    : sources[0];
  const duration = tripDuration({ legs });
  const changes = legs.length - 1;
  const score = (duration ? (duration.min + duration.max) / 2 : 0) + transferPenaltyMinutes * changes;
  return {
    id: path.map((segment) => segment.id).join("+"),
    originId: legs[0].fromId,
    destinationId: legs.at(-1).toId,
    legs,
    evidence,
    sources,
    duration,
    score,
  };
}

function itineraryKey(route) {
  return JSON.stringify(route.legs.map((leg) => [leg.fromId, leg.toId, leg.mode, leg.instructions.join(" ")]));
}

/**
 * Connect directed curated segments, visit each stop at most once, and return the best three trips.
 * @param {import("../shared/contracts.js").TransportData} transport
 * @param {string} originId
 * @param {string} destinationId
 * @param {string} [preferredId] Include this existing itinerary when reopening a saved trip.
 */
export function findRoutes(transport, originId, destinationId, preferredId) {
  const places = new Map(transport.places.map((place) => [place.id, place]));
  if (originId === destinationId || !places.has(originId) || !places.has(destinationId)) return [];

  const outgoing = new Map();
  for (const route of transport.routes) {
    if (route.legs.some((leg) => !places.has(leg.fromId) || !places.has(leg.toId))) continue;
    if (!outgoing.has(route.originId)) outgoing.set(route.originId, []);
    outgoing.get(route.originId).push(route);
  }

  const results = [];
  const seenItineraries = new Set();
  const visited = new Set([originId]);

  function walk(stop, path, legCount) {
    for (const segment of outgoing.get(stop) ?? []) {
      const nextCount = legCount + segment.legs.length;
      const nextStops = segment.legs.map((leg) => leg.toId);
      if (nextCount > maxLegs || nextStops.some((next) => visited.has(next))
        || new Set(nextStops).size !== nextStops.length) continue;
      const nextPath = [...path, segment];
      if (segment.destinationId === destinationId) {
        results.push(candidate(nextPath, places));
      } else if (!nextStops.includes(destinationId) && nextPath.length < maxSegments && nextCount < maxLegs) {
        nextStops.forEach((next) => visited.add(next));
        walk(segment.destinationId, nextPath, nextCount);
        nextStops.forEach((next) => visited.delete(next));
      }
    }
  }

  walk(originId, [], 0);
  const suggestions = [];
  for (const result of results.sort(compareCandidates)) {
    const key = itineraryKey(result);
    if (seenItineraries.has(key)) continue;
    seenItineraries.add(key);
    suggestions.push(result);
    if (suggestions.length === maxSuggestions) break;
  }
  const preferred = preferredId && results.find((result) => result.id === preferredId);
  if (preferred && !suggestions.some((result) => result.id === preferredId)) {
    const duplicate = suggestions.findIndex((result) => itineraryKey(result) === itineraryKey(preferred));
    suggestions.splice(duplicate === -1 ? maxSuggestions - 1 : duplicate, 1, preferred);
  }
  return suggestions;
}
