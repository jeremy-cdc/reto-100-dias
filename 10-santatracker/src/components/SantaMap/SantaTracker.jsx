import SantaStatus from "./SantaStatus";

import { Fragment, useState } from "react";
import { Marker, Polyline, useMap, useMapEvents } from "react-leaflet";
import { SANTA_ICON } from "../../constants/const";
import {
    shiftRouteSegmentToNearestWorldCopy,
    splitRouteAtMapSeam,
    toNearestWorldCopy
} from "../../utils/mapCoordinates";

export function SantaTracker({ destinations, position, trails }) {
    const map = useMap();
    const [mapCenterLongitude, setMapCenterLongitude] = useState(() => map.getCenter().lng);
    useMapEvents({
        moveend: () => setMapCenterLongitude(map.getCenter().lng)
    });
    const routeSegments = splitRouteAtMapSeam(trails).map((segment) =>
        shiftRouteSegmentToNearestWorldCopy(segment, mapCenterLongitude)
    );

    return (
        <>
            {position && trails && (
                <>
                    <SantaStatus position={position} destinations={destinations} />
                    <Marker
                        position={[position.lat, toNearestWorldCopy(position.lng, mapCenterLongitude)]}
                        icon={SANTA_ICON}
                    />
                    {routeSegments.map((segment, index) => (
                        <Fragment key={index}>
                            <Polyline
                                positions={segment}
                                pathOptions={{
                                    color: "#fff",
                                    weight: 5,
                                    opacity: 0.8,
                                    lineCap: "round",
                                    lineJoin: "round",
                                    interactive: false
                                }}
                            />
                            <Polyline
                                positions={segment}
                                pathOptions={{
                                    color: "#df4e48",
                                    weight: 2.5,
                                    opacity: 0.95,
                                    dashArray: "8 12",
                                    lineCap: "round",
                                    lineJoin: "round",
                                    interactive: false
                                }}
                            />
                        </Fragment>
                    ))}
                </>
            )}
        </>
    );
}

export default SantaTracker;
