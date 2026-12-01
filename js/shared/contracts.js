/** @typedef {"demo" | "verified"} DataStatus */
/** @typedef {"school" | "mall" | "market" | "tourist" | "terminal"} PlaceCategory */
/** @typedef {"jeepney" | "tricycle" | "bus" | "walk"} TransportMode */
/** @typedef {"regular" | "student"} RiderType */

/**
 * @typedef {object} Evidence
 * @property {DataStatus} status
 * @property {string | null} sourceUrl
 * @property {string | null} checkedOn YYYY-MM-DD.
 */

/**
 * @typedef {object} Place
 * @property {string} id
 * @property {string} name
 * @property {PlaceCategory} category
 * @property {string} [area] Area or street label. Defaults to Zamboanga City.
 * @property {string[]} [aliases] Additional terms used by destination search.
 * @property {[number, number]} [point] Normalized coordinates for the schematic only.
 * @property {boolean} popular
 * @property {Evidence} evidence
 */

/**
 * @typedef {object} Price
 * @property {number} amountCentavos Nonnegative integer in PHP centavos.
 * @property {Evidence} evidence
 */

/**
 * @typedef {object} Leg
 * @property {string} fromId
 * @property {string} toId
 * @property {TransportMode} mode
 * @property {string[]} instructions In the order the rider follows them.
 * @property {{ min: number, max: number } | null} durationMinutes
 * @property {{ regular: Price | null, student: Price | null }} fare
 */

/**
 * @typedef {object} Route
 * @property {string} id
 * @property {string} originId
 * @property {string} destinationId
 * @property {Leg[]} legs
 * @property {Evidence} evidence Applies to directions and times.
 */

/**
 * @typedef {object} Phrase
 * @property {string} id
 * @property {"basics" | "boarding" | "fares" | "getting-off"} [category]
 * @property {string | null} [sourceUrl]
 * @property {{ en: string, fil: string, cbk: string }} translations
 */

/**
 * @typedef {object} TransportData
 * @property {Place[]} places
 * @property {Route[]} routes
 */

/**
 * @typedef {object} FareEstimate
 * @property {number | null} totalCentavos
 * @property {DataStatus | null} status
 * @property {number} regularFallbackLegs Number of student selections using a known regular fare.
 */

export {};
