import { useState, useEffect, useRef } from "react";
import { getSantaConfig, setSantaConfig } from "../utils/storage";

export const useSantaTracker = (destinations) => {
    const [position, setPosition] = useState(null);
    const [trails, setTrails] = useState([]);
    const [visitedDestinations, setVisitedDestinations] = useState([]);
    const [isCompleted, setIsCompleted] = useState(false);

    const currentIndex = useRef(0);
    const trackingInterval = useRef(null);

    useEffect(() => {
        if (!Array.isArray(destinations) || destinations.length === 0) {
            setPosition(null);
            setTrails([]);
            setVisitedDestinations([]);
            setIsCompleted(false);
            return undefined;
        }

        const orderedDestinations = [...destinations].sort(
            (first, second) => new Date(first.arrival).getTime() - new Date(second.arrival).getTime()
        );

        const updateSantaPosition = () => {
            const now = new Date();
            const firstArrival = new Date(orderedDestinations[0].arrival);
            const lastDestination = orderedDestinations[orderedDestinations.length - 1];
            const lastArrival = new Date(lastDestination.arrival);
            const completed = now > lastArrival;

            let activeIndex = -1;
            let lastArrivedIndex = -1;

            for (let index = 0; index < orderedDestinations.length; index += 1) {
                const destination = orderedDestinations[index];
                const arrivalTime = new Date(destination.arrival);
                const departureTime = new Date(destination.departure);

                if (arrivalTime <= now) {
                    lastArrivedIndex = index;
                }
                if (arrivalTime <= now && now <= departureTime) {
                    activeIndex = index;
                }
            }

            if (completed) {
                activeIndex = orderedDestinations.length - 1;
                lastArrivedIndex = orderedDestinations.length - 1;
            }

            const hasStarted = now >= firstArrival;
            const visibleIndex = activeIndex >= 0
                ? activeIndex
                : lastArrivedIndex >= 0
                    ? lastArrivedIndex
                    : 0;
            const destination = orderedDestinations[visibleIndex];

            const updatedPosition = hasStarted && destination
                ? { lat: destination.lat, lng: destination.lng }
                : null;

            const updatedTrails = orderedDestinations
                .slice(0, lastArrivedIndex + 1)
                .map(({ lat, lng }) => ({ lat, lng }));
            const updatedVisitedDestinations = orderedDestinations.slice(0, lastArrivedIndex + 1);

            currentIndex.current = visibleIndex;
            setPosition(updatedPosition);
            setTrails(updatedTrails);
            setVisitedDestinations(updatedVisitedDestinations);
            setIsCompleted(completed);

            setSantaConfig({
                position: updatedPosition,
                trails: updatedTrails,
                currentIndex: visibleIndex,
                isCompleted: completed
            });
        };

        const santaConfig = getSantaConfig();
        if (santaConfig?.position && santaConfig?.trails) {
            setPosition(santaConfig.position);
            setTrails(santaConfig.trails);
            setIsCompleted(Boolean(santaConfig.isCompleted));
            currentIndex.current = Number.isInteger(santaConfig.currentIndex)
                ? santaConfig.currentIndex
                : 0;
        }

        updateSantaPosition();
        trackingInterval.current = setInterval(updateSantaPosition, 60000);

        return () => clearInterval(trackingInterval.current);
    }, [destinations]);

    return { position, trails, visitedDestinations, isCompleted };
};
