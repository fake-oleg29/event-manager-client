'use client';

import { useEffect, useState } from 'react';
import { Venue } from '@/types/venue.type';
import dynamic from 'next/dynamic';
import { X } from 'lucide-react';

const VenueMapView = dynamic(() => import('./VenueMapView'), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center h-[400px] bg-gray-100 rounded-md">
            <p className="text-gray-500">Loading map...</p>
        </div>
    ),
});

interface VenueModalProps {
    isOpen: boolean;
    onClose: () => void;
    venue: Venue | null;
}

export default function VenueModal({ isOpen, onClose, venue }: VenueModalProps) {
    const [coordinates, setCoordinates] = useState<[number, number] | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && venue) {
            geocodeAddress();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, venue]);

    const geocodeAddress = async () => {
        if (!venue) return;

        setLoading(true);
        try {
            // Build address string from venue data
            const addressParts = [
                venue.address,
                venue.city,
                venue.country
            ].filter(Boolean);

            const fullAddress = addressParts.join(', ');

            // Geocode using Nominatim
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1&addressdetails=1`;
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'LocationFormApp/1.0',
                },
            });
            const data = await response.json();

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lng = parseFloat(data[0].lon);
                setCoordinates([lat, lng]);
            } else {
                // Fallback to default location (Lviv)
                setCoordinates([49.8397, 24.0297]);
            }
        } catch (error) {
            console.error('Error geocoding address:', error);
            setCoordinates([49.8397, 24.0297]); // Fallback to Lviv
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !venue) return null;

    const addressParts = [
        venue.address,
        venue.city,
        venue.region,
        venue.country,
        venue.zip
    ].filter(Boolean);

    const fullAddress = addressParts.join(', ');

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-2xl font-bold">Venue Details</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* Venue Information */}
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold mb-4">Address Information</h3>
                        <div className="space-y-2">
                            {venue.name && (
                                <div className="flex">
                                    <span className="font-medium w-24">Name:</span>
                                    <span>{venue.name}</span>
                                </div>
                            )}
                            {venue.address && (
                                <div className="flex">
                                    <span className="font-medium w-24">Address:</span>
                                    <span>{venue.address}</span>
                                </div>
                            )}
                            {venue.city && (
                                <div className="flex">
                                    <span className="font-medium w-24">City:</span>
                                    <span>{venue.city}</span>
                                </div>
                            )}
                            {venue.region && (
                                <div className="flex">
                                    <span className="font-medium w-24">Region:</span>
                                    <span>{venue.region}</span>
                                </div>
                            )}
                            {venue.country && (
                                <div className="flex">
                                    <span className="font-medium w-24">Country:</span>
                                    <span>{venue.country}</span>
                                </div>
                            )}
                            {venue.zip && (
                                <div className="flex">
                                    <span className="font-medium w-24">ZIP:</span>
                                    <span>{venue.zip}</span>
                                </div>
                            )}
                        </div>
                        <div className="mt-4 p-3 bg-blue-50 rounded-md">
                            <span className="font-medium">Full Address: </span>
                            <span>{fullAddress}</span>
                        </div>
                    </div>

                    {/* Map */}
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-4">Location on Map</h3>
                        {loading ? (
                            <div className="flex items-center justify-center h-[400px] bg-gray-100 rounded-md">
                                <p className="text-gray-500">Loading map...</p>
                            </div>
                        ) : coordinates ? (
                            <div className="h-[400px] rounded-md overflow-hidden border border-gray-300">
                                <VenueMapView coordinates={coordinates} />
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-[400px] bg-gray-100 rounded-md">
                                <p className="text-gray-500">Unable to load map</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

