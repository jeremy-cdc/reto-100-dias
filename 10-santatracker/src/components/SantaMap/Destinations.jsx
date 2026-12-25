import { useState } from "react";
import { Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import { MARKER_ICON } from "../../constants/const";
import { toMapLongitude, toNearestWorldCopy } from "../../utils/mapCoordinates";

const formatNumber = (value) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString("es-CL") : "—";
};

const formatTime = (value) => {
    const date = new Date(value);

    return Number.isFinite(date.getTime())
        ? date.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })
        : "—";
};

function DestinationPopup({ destination }) {
    const [imageFailed, setImageFailed] = useState(false);
    const { city, region, population, presentsDelivered, arrival, departure, photo } = destination;

    return (
        <article className="w-[min(20rem,calc(100vw-7rem))] overflow-hidden rounded-[18px] bg-white text-slate-800 shadow-xl">
            {photo && !imageFailed ? (
                <div className="relative h-36 overflow-hidden bg-slate-200">
                    <img
                        className="h-full w-full object-cover"
                        src={photo}
                        alt={`Vista de ${city}`}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImageFailed(true)}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
                    <div className="absolute inset-x-4 bottom-3 text-white">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">Parada de Santa</p>
                        <h3 className="text-2xl font-extrabold leading-tight">{city}</h3>
                    </div>
                </div>
            ) : (
                <div className="relative flex h-36 items-end overflow-hidden bg-gradient-to-br from-rose-700 via-rose-500 to-amber-400 p-4 text-white">
                    <div aria-hidden="true" className="absolute -right-8 -top-12 h-40 w-40 rounded-full border-[22px] border-white/10" />
                    <div aria-hidden="true" className="absolute right-10 top-5 h-3 w-3 rounded-full bg-white/50" />
                    <div className="relative">
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">Parada de Santa</p>
                        {photo && imageFailed && <p className="text-[10px] text-white/80">Imagen no disponible</p>}
                        <h3 className="text-2xl font-extrabold leading-tight">{city}</h3>
                    </div>
                </div>
            )}

            <div className="p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">{region}</p>
                <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-slate-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Población</p>
                        <p className="mt-1 text-sm font-bold text-slate-800">{formatNumber(population)}</p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Regalos</p>
                        <p className="mt-1 text-sm font-bold text-emerald-900">{formatNumber(presentsDelivered)}</p>
                    </div>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <p className="text-slate-500">Llegada <span className="ml-1 font-semibold text-slate-800">{formatTime(arrival)}</span></p>
                    <p className="text-slate-500">Salida <span className="ml-1 font-semibold text-slate-800">{formatTime(departure)}</span></p>
                </div>
            </div>
        </article>
    );
}

export function Destinations({ destinations }) {
    const map = useMap();
    const [mapCenterLongitude, setMapCenterLongitude] = useState(() => map.getCenter().lng);
    useMapEvents({
        moveend: () => setMapCenterLongitude(map.getCenter().lng)
    });

    const seenCoordinates = new Set();
    const uniqueDestinations = destinations.filter(({ lat, lng }) => {
        const key = `${lat.toFixed(6)},${toMapLongitude(lng).toFixed(6)}`;

        if (seenCoordinates.has(key)) {
            return false;
        }

        seenCoordinates.add(key);
        return true;
    });

    return uniqueDestinations.map((destination) => {
        const { id, lat, lng } = destination;

        return (
            <Marker key={id} position={[lat, toNearestWorldCopy(lng, mapCenterLongitude)]} icon={MARKER_ICON}>
                <Popup
                    className="destination-popup"
                    maxWidth={340}
                    autoPanPaddingTopLeft={[48, 48]}
                    autoPanPaddingBottomRight={[48, 48]}
                >
                    <DestinationPopup destination={destination} />
                </Popup>
            </Marker>
        );
    });
}

export default Destinations;
