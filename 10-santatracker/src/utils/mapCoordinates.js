export const toMapLongitude = (longitude) => ((longitude % 360) + 360) % 360;

export const toNearestWorldCopy = (longitude, referenceLongitude) => {
    const wrappedLongitude = toMapLongitude(longitude);
    return wrappedLongitude + 360 * Math.round((referenceLongitude - wrappedLongitude) / 360);
};

export const shiftRouteSegmentToNearestWorldCopy = (segment, referenceLongitude) => {
    if (segment.length === 0) {
        return segment;
    }

    const offset = toNearestWorldCopy(segment[0][1], referenceLongitude) - segment[0][1];
    return segment.map(([latitude, longitude]) => [latitude, longitude + offset]);
};

export const splitRouteAtMapSeam = (coordinates) => {
    if (coordinates.length === 0) {
        return [];
    }

    const segments = [];
    let previous = {
        lat: coordinates[0].lat,
        lng: toMapLongitude(coordinates[0].lng)
    };
    let segment = [[previous.lat, previous.lng]];

    for (let index = 1; index < coordinates.length; index += 1) {
        const current = {
            lat: coordinates[index].lat,
            lng: toMapLongitude(coordinates[index].lng)
        };
        const longitudeDelta = current.lng - previous.lng;

        if (longitudeDelta > 180) {
            const fraction = previous.lng / (previous.lng + 360 - current.lng);
            const crossingLatitude = previous.lat + (current.lat - previous.lat) * fraction;
            segments.push([...segment, [crossingLatitude, 0]]);
            segment = [[crossingLatitude, 360], [current.lat, current.lng]];
        } else if (longitudeDelta < -180) {
            const fraction = (360 - previous.lng) / (360 - previous.lng + current.lng);
            const crossingLatitude = previous.lat + (current.lat - previous.lat) * fraction;
            segments.push([...segment, [crossingLatitude, 360]]);
            segment = [[crossingLatitude, 0], [current.lat, current.lng]];
        } else {
            segment.push([current.lat, current.lng]);
        }

        previous = current;
    }

    segments.push(segment);
    return segments;
};
