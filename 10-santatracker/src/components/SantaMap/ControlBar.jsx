import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";
import { UbicationIcon } from "../../elements/Icons";
import { toNearestWorldCopy } from "../../utils/mapCoordinates";

const TRACKING_ZOOM = 4;
const PAN_OPTIONS = { animate: true, duration: 0.38, easeLinearity: 0.2 };
const shouldAnimate = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function ControlBar({ defaultCenter, defaultZoom, position }) {
    const map = useMap();
    const lastPosition = useRef(null);

    useEffect(() => {
        if (!position || (
            lastPosition.current?.lat === position.lat &&
            lastPosition.current?.lng === position.lng
        )) {
            return;
        }

        const previousPosition = lastPosition.current;
        const center = [position.lat, toNearestWorldCopy(position.lng, map.getCenter().lng)];
        const zoom = Math.max(map.getZoom(), TRACKING_ZOOM);
        const animate = shouldAnimate();
        lastPosition.current = position;

        if (!previousPosition) {
            map.setView(center, zoom, { animate: false });
        } else if (map.getZoom() !== zoom) {
            map.setView(center, zoom, { animate });
        } else {
            map.panTo(center, animate ? PAN_OPTIONS : { animate: false });
        }
    }, [map, position]);

    const resetMap = () => {
        const animate = shouldAnimate();

        if (position) {
            const center = [position.lat, toNearestWorldCopy(position.lng, map.getCenter().lng)];

            if (map.getZoom() === TRACKING_ZOOM) {
                map.panTo(center, animate ? PAN_OPTIONS : { animate: false });
            } else {
                map.setView(center, TRACKING_ZOOM, { animate });
            }
            return;
        }

        if (map.getZoom() === defaultZoom) {
            map.panTo(defaultCenter, animate ? PAN_OPTIONS : { animate: false });
        } else {
            map.setView(defaultCenter, defaultZoom, { animate });
        }
    };

    return (
        <div className="fixed bottom-3 left-3 z-[1001] flex items-center gap-2">
            <button
                aria-label="Centrar el mapa en Santa"
                title="Centrar el mapa en Santa"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/80 bg-white/95 text-slate-700 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-white"
                onClick={resetMap}
            >
                <UbicationIcon />
            </button>
            <a
                className="creator-credit group relative grid h-11 w-11 place-items-center rounded-full border border-white/80 bg-gradient-to-br from-rose-700 to-violet-800 font-serif text-lg font-bold italic text-white shadow-lg"
                href="https://jeremydiaz.netlify.app/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visitar el portfolio de Jeremy Díaz"
                title="Portfolio de Jeremy Díaz"
            >
                <span aria-hidden="true">J</span>
                <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-950/90 px-2.5 py-1.5 text-[10px] font-semibold tracking-normal text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    Portfolio de Jeremy Díaz
                </span>
            </a>
        </div>
    );
}

export default ControlBar;
