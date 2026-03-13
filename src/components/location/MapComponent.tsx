'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

interface MapComponentProps {
    initialLocation: [number, number];
    onLocationSelect: (lat: number, lng: number) => void;
}

export default function MapComponent({
    initialLocation,
    onLocationSelect,
}: MapComponentProps) {
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markerRef = useRef<any>(null);

    useEffect(() => {
        if (!mapRef.current) return;

        import('leaflet').then((L) => {
            if (mapInstanceRef.current) {
                return;
            }

            const container = mapRef.current;
            if (!container) return; // guard for TypeScript and runtime

            const map = L.default.map(container, {
                center: initialLocation,
                zoom: 13,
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

            const marker = L.default.marker(initialLocation, {
                draggable: true,
                icon: icon,
            }).addTo(map);

            map.on('click', (e: any) => {
                const { lat, lng } = e.latlng;
                marker.setLatLng([lat, lng]);
                onLocationSelect(lat, lng);
            });

            marker.on('dragend', (e: any) => {
                const { lat, lng } = e.target.getLatLng();
                onLocationSelect(lat, lng);
            });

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
            markerRef.current.setLatLng(initialLocation);
            mapInstanceRef.current.setView(initialLocation, 17);
        }
    }, [initialLocation]);

    return (
        <div
            ref={mapRef}
            className="w-full h-full"
            style={{ minHeight: '350px' }}
        />
    );
}

