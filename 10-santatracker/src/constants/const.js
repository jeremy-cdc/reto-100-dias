import L from "leaflet";

export const DEFAULT_PROPS_MAP = {
    center: [20, 180],
    zoom: 2,
    minZoom: 2,
    maxZoom: 10,
    zoomAnimation: true,
    fadeAnimation: true,
    markerZoomAnimation: true,
    zoomAnimationThreshold: 2,
    inertia: true,
    inertiaDeceleration: 4000,
    inertiaMaxSpeed: 650,
    maxBounds: [
        [-85.0511287798066, -36000],
        [85.0511287798066, 36000]
    ],
    maxBoundsViscosity: 1
};

export const SANTA_ICON = new L.Icon({
    iconUrl: "/santa.png",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    className: "santa-marker-icon"
});

export const MARKER_ICON = new L.Icon({
    iconUrl: "/marker.png",
    iconSize: [30, 30],
    iconAnchor: [20, 40],
    className: "destination-marker-icon"
});
