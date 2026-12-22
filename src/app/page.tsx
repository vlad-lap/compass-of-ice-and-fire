'use client';

import { useEffect, useState } from 'react';
import { FeatureCollection } from 'geojson';
import { GEODATA_URLS } from './constants';

export default function HomePage() {
    const [locationsCount, setLocationsCount] = useState<number | null>(null);

    useEffect(() => {
        fetch(`/${GEODATA_URLS.locations}`)
            .then(response => response.json())
            .then((locations: FeatureCollection) => setLocationsCount(locations.features.length));
    }, []);

    return <main>{locationsCount === null ? 'Loading…' : `Locations: ${locationsCount}`}</main>;
}
