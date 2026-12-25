import { DESTINATIONS } from "../constants/api";
// import { mockDestinations } from "../mocks/mockDestinations";

export const contractDestinations = (destinationsRes) => {
    const destinations = destinationsRes?.destinations;

    if (!Array.isArray(destinations)) {
        return [];
    }

    return destinations.map((destination) => {
        return {
            id: destination?.id,
            arrival: destination?.arrival,
            departure: destination?.departure,
            city: destination?.city,
            region: destination?.region,
            population: destination?.population,
            presentsDelivered: destination?.presentsDelivered,
            lat: destination?.location?.lat,
            lng: destination?.location?.lng,
            photo: destination?.details?.photos?.[0]?.url
        };
    });
};

export const normalizeDestinationSchedule = (destinations, now = new Date()) => {
    if (destinations.length === 0) {
        return destinations;
    }

    const firstArrival = new Date(destinations[0].arrival);
    const lastArrival = new Date(destinations[destinations.length - 1].arrival);
    const routeEndThisYear = new Date(lastArrival);
    routeEndThisYear.setUTCFullYear(now.getUTCFullYear());

    const targetYear = now.getUTCFullYear() + (now > routeEndThisYear ? 1 : 0);
    const yearOffset = targetYear - firstArrival.getUTCFullYear();

    return destinations.map((destination, index) => {
        const arrival = new Date(destination.arrival);
        const departure = new Date(destination.departure);

        arrival.setUTCFullYear(arrival.getUTCFullYear() + yearOffset);
        departure.setUTCFullYear(departure.getUTCFullYear() + yearOffset);

        if (index === destinations.length - 1 && departure - arrival > 24 * 60 * 60 * 1000) {
            departure.setTime(arrival.getTime());
        }

        return {
            ...destination,
            arrival: arrival.getTime(),
            departure: departure.getTime()
        };
    });
};

export const getDestinations = async () => {
    const res = await fetch(DESTINATIONS);

    if (!res.ok) {
        throw new Error(`No se pudo cargar la ruta de Santa (${res.status})`);
    }

    const destinationsRes = await res.json();
    // return mockDestinations;
    return normalizeDestinationSchedule(contractDestinations(destinationsRes));
};
