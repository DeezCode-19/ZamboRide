import { element, icon } from "../shared/ui.js";

const designWidth = 600;
const designHeight = 380;
const coast = "M-10 335Q67 332 126 343Q147 367 192 366L244 350 272 329 328 329 365 315 414 321 455 307 487 292 524 290 544 274 570 280 610 261";
const localRoads = [
  "M-15 72L135 63 232 78 319 69 447 49 610 39",
  "M-15 120L110 120 204 108 308 102 428 87 610 91",
  "M-10 161L87 156 180 142 267 148 364 125 460 113 610 107",
  "M-15 207L118 197 224 177 326 169 410 152 496 144 610 131",
  "M-15 249L132 233 218 219 321 209 416 188 509 173 610 162",
  "M-15 286L119 270 237 251 342 240 450 215 533 203 610 197",
  "M66 315L212 293 326 277 428 268 535 230 612 235",
  "M147 343L235 322 330 309 455 293 550 256 612 258",
  "M44 -10L41 67 59 150 60 243 68 327", "M90 -10L94 73 114 124 121 208 137 340",
  "M153 -10L143 83 165 147 164 192 180 255 194 337", "M211 -10L213 82 230 142 236 190 258 255 272 318",
  "M273 -10L267 65 286 114 296 168 305 227 324 311", "M333 -10L316 47 331 103 350 147 359 208 384 306",
  "M388 -10L384 53 398 100 404 162 429 233 451 300", "M460 -10L451 49 469 110 476 157 496 212 520 275",
  "M509 -10L513 55 530 106 526 150 548 213 557 263", "M567 -10L557 44 565 98 583 152 577 207 592 258",
];
const mainRoads = [
  "M-20 184Q90 185 155 164T298 199Q342 215 393 205L482 192 620 164",
  "M-12 112L95 123Q140 123 186 98L265 61Q315 44 380 50L487 51 620 37",
  "M78 355L116 283 179 222Q213 192 247 183L350 163 445 114 502 89 620 84",
  "M275 -10L292 69 311 103 320 194Q330 230 372 256L435 286 495 294",
  "M17 286Q105 287 183 274L311 258 392 256 469 235 620 214",
];
const parkBlocks = [
  "M-5 0H184L176 32 121 47 64 45H-5Z", "M221 15L309 1 317 29 277 45 235 52Z",
  "M354 1L451 0 459 25 421 38 364 46Z", "M344 90L383 74 394 109 357 125Z",
  "M65 156L94 149 106 178 71 182Z", "M54 209L92 207 107 241 62 248Z",
  "M193 221L222 214 227 235 203 244Z", "M440 160L472 151 484 174 452 184Z",
  "M482 258L509 249 522 260 504 278 478 287Z",
];

function path(ctx, coordinates, color, width) {
  const geometry = new Path2D(coordinates);
  if (!width) {
    ctx.fillStyle = color;
    ctx.fill(geometry);
    return;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(geometry);
}

function marker(ctx, [x, y], color, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function mapLabel(ctx, text, x, y, align = "center") {
  ctx.font = "650 11px Inter, system-ui";
  ctx.textAlign = align;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fffdfa";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = "#4f6380";
  ctx.fillText(text, x, y);
}

export function createRouteMap(places) {
  const caption = element("span", {}, "Choose a trip to see its route.");
  const canvas = element("canvas", { class: "map-canvas", "aria-hidden": "true" });
  const viewport = element("div", { class: "map-window" },
    canvas, element("div", { class: "map-key" }, icon("route"), caption));
  const figure = element("figure", { class: "card route-map" },
    element("figcaption", { class: "map-heading" }, element("strong", {}, "Route overview"),
      element("small", {}, "Schematic map")), viewport);
  const known = new Map(places.map((place) => [place.id, place]));
  const ctx = canvas.getContext("2d");
  let activeRoute = null;

  function point(id) {
    const coords = known.get(id)?.point;
    return coords ? [coords[0] * designWidth, coords[1] * designHeight] : null;
  }

  function drawBasemap() {
    ctx.fillStyle = "#ecf0eb";
    ctx.fillRect(0, 0, designWidth, designHeight);
    for (const block of parkBlocks) path(ctx, block, "#d6eadb");
    for (const road of localRoads) path(ctx, road, "#fdfefc", 3.7);
    for (const road of mainRoads) {
      path(ctx, road, "#d7dedb", 8.2);
      path(ctx, road, "#fff", 5.8);
    }
    path(ctx, coast + "L620 410-10 410Z", "#cfe6f6");
    path(ctx, coast, "#b3d4e8", 1.4);
    ctx.textAlign = "center";
    ctx.fillStyle = "#637b71";
    ctx.font = "720 12px Inter, system-ui";
    ctx.fillText("ZAMBOANGA CITY", 320, 137);
    ctx.fillStyle = "#557b9b";
    ctx.font = "italic 12px Inter, system-ui";
    ctx.fillText("Waterfront", 463, 349);
  }

  function drawLandmarks() {
    const landmarks = [
      ["airport", "Airport", 0, -12], ["kcc-mall", "KCC Mall", 0, 22],
      ["public-market", "Public Market", 0, -13], ["fort-pilar", "Fort Pilar", -13, 2],
      ["ibt", "Bus Terminal", 0, -13], ["pasonanca-park", "Pasonanca", 0, -13],
    ];
    for (const [id, name, dx, dy] of landmarks) {
      const location = point(id);
      if (!location) continue;
      marker(ctx, location, "#2a8a6c", 5);
      mapLabel(ctx, name, location[0] + dx, location[1] + dy, dx < 0 ? "right" : "center");
    }
  }

  function drawRoute(route) {
    const points = [route.originId, ...route.legs.map((leg) => leg.toId)].map(point);
    ctx.lineCap = "round";
    route.legs.forEach((leg, index) => {
      const [x1, y1] = points[index];
      const [x2, y2] = points[index + 1];
      const bend = x1 + (x2 - x1) * .58;
      const track = ["M", x1, y1, "L", bend, y1, bend, y2, x2, y2].join(" ");
      path(ctx, track, "#fff", 8);
      const onFoot = leg.mode === "walk";
      if (onFoot) ctx.setLineDash([4, 6]);
      path(ctx, track, onFoot ? "#177958" : "#2156e9", 4.5);
      ctx.setLineDash([]);
    });

    points.forEach((location, index) => {
      const last = index === points.length - 1;
      marker(ctx, location, last ? "#177958" : "#2156e9", !index || last ? 7 : 5);
      if (!index || last) mapLabel(ctx, last ? "Destination" : "Origin", location[0], location[1] + (last ? 20 : -13));
    });
  }

  function redraw() {
    if (!ctx) return;
    const bounds = viewport.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(bounds.width * scale);
    const height = Math.round(bounds.height * scale);
    if (!width || !height) return;
    canvas.width = width;
    canvas.height = height;
    ctx.setTransform(width / designWidth, 0, 0, height / designHeight, 0, 0);
    drawBasemap();
    if (activeRoute) drawRoute(activeRoute);
    else drawLandmarks();
  }

  new ResizeObserver(redraw).observe(viewport);
  return {
    figure,
    setRoute(route) {
      activeRoute = route && [route.originId, ...route.legs.map((leg) => leg.toId)].every(point) ? route : null;
      caption.textContent = activeRoute ? "Origin and destination · illustrative path"
        : route ? "A schematic is unavailable for this trip." : "Choose a trip to see its route.";
      redraw();
    },
  };
}
