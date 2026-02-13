'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

interface VenueMapViewProps {
    coordinates: [number, number];
}

export default function VenueMapView({ coordinates }: VenueMapViewProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markerRef = useRef<any>(null);

    useEffect(() => {
        if (!mapRef.current) return;

        import('leaflet').then((L) => {
            if (mapInstanceRef.current) {
                // Update existing map
                markerRef.current?.setLatLng(coordinates);
                mapInstanceRef.current.setView(coordinates, 17);
                return;
            }

            const map = L.default.map(mapRef.current, {
                center: coordinates,
                zoom: 17,
            });

            L.default.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19,
            }).addTo(map);

            const icon = L.default.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41],
            });

            const marker = L.default.marker(coordinates, {
                draggable: false,
                icon: icon,
            }).addTo(map);

            mapInstanceRef.current = map;
            markerRef.current = marker;
        });

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                markerRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (markerRef.current && mapInstanceRef.current) {
            markerRef.current.setLatLng(coordinates);
            mapInstanceRef.current.setView(coordinates, 17);
        }
    }, [coordinates]);

    return (
        <div
            ref={mapRef}
            className="w-full h-full"
            style={{ minHeight: '400px' }}
        />
    );
}

