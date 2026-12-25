import { MapContainer, TileLayer } from "react-leaflet";
import { useDestinations } from "../../hooks/useDestinations";
import { DEFAULT_PROPS_MAP } from "../../constants/const";
import { MAP_URL } from "../../constants/api";
import { useSantaTracker } from "../../hooks/useSantaTracker";

import ControlBar from "./ControlBar";
import Destinations from "./Destinations";
import SantaTracker from "./SantaTracker";

import "leaflet/dist/leaflet.css";

function SantaMap() {
    const { destinations } = useDestinations();
    const { position, trails, visitedDestinations } = useSantaTracker(destinations);

    return (
        <section>
            <div className="h-screen w-screen">
                <MapContainer className="h-full w-full" {...DEFAULT_PROPS_MAP}>
                    <TileLayer url={MAP_URL} />
                    <div className="map-snowfall" aria-hidden="true">
                        {Array.from({ length: 16 }, (_, index) => (
                            <span
                                key={index}
                                className="map-snowflake"
                                style={{
                                    left: `${(index * 37) % 100}%`,
                                    animationDelay: `${-((index * 7) % 24)}s`,
                                    animationDuration: `${16 + (index % 5) * 3}s`,
                                    fontSize: `${10 + (index % 4) * 3}px`
                                }}
                            >
                                ❄
                            </span>
                        ))}
                    </div>
                    <ControlBar
                        defaultCenter={DEFAULT_PROPS_MAP.center}
                        defaultZoom={DEFAULT_PROPS_MAP.zoom}
                        position={position}
                    />
                    {destinations && (
                        <>
                            <Destinations destinations={visitedDestinations} />
                            <SantaTracker destinations={destinations} position={position} trails={trails} />
                        </>
                    )}
                </MapContainer>
            </div>
        </section>
    );
}

export default SantaMap;
