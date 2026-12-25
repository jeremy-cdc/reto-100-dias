import { useEffect, useMemo, useState } from "react";
import { useMapEvents } from "react-leaflet";

const formatNumber = (value) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    const number = Number(value);
    return Number.isFinite(number) ? number.toLocaleString("es-CL") : "—";
};

const formatDuration = (totalMinutes) => {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return hours > 0 ? `${hours} h ${String(minutes).padStart(2, "0")} min` : `${totalMinutes} min`;
};

const formatTime = (value) => {
    const date = new Date(value);

    return Number.isFinite(date.getTime())
        ? date.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })
        : "—";
};

const formatCountdown = (value, now) => {
    const arrivalTime = new Date(value).getTime();
    if (!Number.isFinite(arrivalTime)) {
        return "—";
    }

    const totalMinutes = Math.max(0, Math.ceil((arrivalTime - now) / 60000));
    return totalMinutes === 0 ? "Ahora" : formatDuration(totalMinutes);
};

const formatRelativeTime = (value, now) => {
    const eventTime = new Date(value).getTime();
    if (!Number.isFinite(eventTime)) {
        return "—";
    }

    const difference = eventTime - now;
    const totalMinutes = Math.floor(Math.abs(difference) / 60000);
    if (totalMinutes === 0) {
        if (difference === 0) {
            return "Ahora";
        }
        return difference > 0 ? "En menos de 1 min" : "Hace menos de 1 min";
    }

    return `${difference < 0 ? "Hace" : "En"} ${formatDuration(totalMinutes)}`;
};

export function SantaStatus({ position, destinations }) {
    const [popupIsOpen, setPopupIsOpen] = useState(false);
    const [detailsExpanded, setDetailsExpanded] = useState(false);
    const [now, setNow] = useState(() => Date.now());
    const orderedDestinations = useMemo(
        () => [...destinations].sort((first, second) => new Date(first.arrival) - new Date(second.arrival)),
        [destinations]
    );
    const mapEventHandlers = useMemo(() => ({
        popupopen: () => setPopupIsOpen(true),
        popupclose: () => setPopupIsOpen(false)
    }), []);
    useMapEvents(mapEventHandlers);

    useEffect(() => {
        const clockInterval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(clockInterval);
    }, []);

    const destination = orderedDestinations.find(
        ({ lat, lng }) => lat === position.lat && lng === position.lng
    );

    if (!destination || popupIsOpen) {
        return null;
    }

    const currentIndex = orderedDestinations.indexOf(destination);
    const nextDestination = orderedDestinations[currentIndex + 1];
    const currentTime = new Date(now).toLocaleTimeString("es-CL", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });

    return (
        <aside className="santa-status-panel fixed right-3 top-3 z-[1000] max-h-[calc(100dvh-1.5rem)] w-[min(20rem,calc(100vw-1.5rem))] overflow-x-hidden overflow-y-auto rounded-2xl border border-white/70 bg-white shadow-2xl shadow-slate-950/20 sm:w-[min(23rem,calc(100vw-1.5rem))]">
            <header className="flex items-center justify-between gap-2 bg-rose-600 px-3 py-2.5 text-white sm:gap-3 sm:px-4 sm:py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span aria-hidden="true" className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-white opacity-50" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
                    </span>
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/75">Seguimiento activo</p>
                        <p className="truncate text-xs font-bold sm:text-sm">{destination.city}, {destination.region}</p>
                    </div>
                </div>
                <div className="shrink-0 text-right">
                    <p className="text-[8px] font-bold uppercase tracking-[0.1em] text-white/70 sm:text-[9px] sm:tracking-[0.12em]">Hora local actual</p>
                    <time dateTime={new Date(now).toISOString()} className="text-xs font-bold tabular-nums sm:text-sm">{currentTime}</time>
                </div>
            </header>

            <button
                type="button"
                aria-expanded={detailsExpanded}
                aria-controls="santa-status-details"
                className="flex min-h-11 w-full items-center justify-between bg-rose-700 px-3 text-left text-xs font-bold text-white sm:hidden"
                onClick={() => setDetailsExpanded((expanded) => !expanded)}
            >
                <span>{detailsExpanded ? "Ocultar detalles" : "Ver detalles del viaje"}</span>
                <svg
                    aria-hidden="true"
                    className={`h-4 w-4 transition-transform ${detailsExpanded ? "rotate-180" : ""}`}
                    viewBox="0 0 20 20"
                    fill="none"
                >
                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <div id="santa-status-details" className={`${detailsExpanded ? "block" : "hidden"} sm:block`}>
                <div className="bg-emerald-600 px-4 py-4 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-100">Parada actual</p>
                    <h2 className="mt-0.5 text-2xl font-extrabold leading-tight">{destination.city}</h2>
                    <p className="text-sm text-emerald-50">{destination.region}</p>

                    <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/20 pt-3">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">Llegada</p>
                            <p className="mt-0.5 text-sm font-bold tabular-nums">{formatTime(destination.arrival)}</p>
                            <p className="text-[10px] font-medium text-emerald-100">{formatRelativeTime(destination.arrival, now)}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">Salida</p>
                            <p className="mt-0.5 text-sm font-bold tabular-nums">{formatTime(destination.departure)}</p>
                            <p className="text-[10px] font-medium text-emerald-100">{formatRelativeTime(destination.departure, now)}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3">
                    <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
                            {nextDestination ? "Próxima parada" : "Estado del recorrido"}
                        </p>
                        <p className="truncate text-sm font-bold text-slate-800">
                            {nextDestination
                                ? `${nextDestination.city}, ${nextDestination.region}`
                                : "Recorrido completado"}
                        </p>
                    </div>
                    {nextDestination && (
                        <div className="shrink-0 text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Llega en</p>
                            <p className="text-sm font-extrabold tabular-nums text-emerald-700">
                                {formatCountdown(nextDestination.arrival, now)}
                            </p>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between gap-3 px-4 py-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">Regalos entregados</p>
                    <p className="text-base font-extrabold tabular-nums text-rose-600">{formatNumber(destination.presentsDelivered)}</p>
                </div>
            </div>
        </aside>
    );
}

export default SantaStatus;
