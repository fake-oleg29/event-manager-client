'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import dynamic from 'next/dynamic';
import { RiMapPinLine } from "react-icons/ri";
import { TbMap2 } from "react-icons/tb";

const MapComponent = dynamic(() => import('./MapComponent'), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center h-[350px] bg-gray-100 rounded-md">
            <p className="text-gray-500">Loading map...</p>
        </div>
    ),
});

export interface LocationData {
    address: string;
    lat: number;
    lng: number;
}

interface LocationPickerProps {
    value?: string;
    onChange: (value: string) => void;
    onBlur?: () => void;
    onLocationChange?: (location: LocationData | null) => void;
    className?: string;
    placeholder?: string;
    error?: string;
}

export default function LocationPicker({
    value = '',
    onChange,
    onBlur,
    onLocationChange,
    className,
    placeholder = 'Enter address or select on the map',
    error,
}: LocationPickerProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [autocompleteResults, setAutocompleteResults] = useState<unknown[]>([]);
    const [showAutocomplete, setShowAutocomplete] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
    const [mapSearchQuery, setMapSearchQuery] = useState('');
    const [mapAutocompleteResults, setMapAutocompleteResults] = useState<unknown[]>([]);
    const [showMapAutocomplete, setShowMapAutocomplete] = useState(false);
    
    const autocompleteTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const autocompleteRef = useRef<HTMLDivElement>(null);
    const mapSearchInputRef = useRef<HTMLInputElement>(null);
    const mapAutocompleteRef = useRef<HTMLDivElement>(null);

    const searchAddresses = useCallback(async (query: string) => {
        if (!query || query.length < 3) {
            return [];
        }

        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=ua&limit=5&addressdetails=1`;
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'LocationFormApp/1.0',
                },
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error searching addresses:', error);
            return [];
        }
    }, []);

    const reverseGeocode = useCallback(async (lat: number, lng: number) => {
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`;
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'LocationFormApp/1.0',
                },
            });
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error reverse geocoding:', error);
            return null;
        }
    }, []);

    useEffect(() => {
        if (autocompleteTimeoutRef.current) {
            clearTimeout(autocompleteTimeoutRef.current);
        }

        if (searchQuery.length < 3) {
            setAutocompleteResults([]);
            setShowAutocomplete(false);
            return;
        }

        autocompleteTimeoutRef.current = setTimeout(async () => {
            const results = await searchAddresses(searchQuery);
            setAutocompleteResults(results);
            setShowAutocomplete(results.length > 0);
        }, 300);

        return () => {
            if (autocompleteTimeoutRef.current) {
                clearTimeout(autocompleteTimeoutRef.current);
            }
        };
    }, [searchQuery, searchAddresses]);

    useEffect(() => {
        if (autocompleteTimeoutRef.current) {
            clearTimeout(autocompleteTimeoutRef.current);
        }

        if (mapSearchQuery.length < 3) {
            setMapAutocompleteResults([]);
            setShowMapAutocomplete(false);
            return;
        }

        autocompleteTimeoutRef.current = setTimeout(async () => {
            const results = await searchAddresses(mapSearchQuery);
            setMapAutocompleteResults(results);
            setShowMapAutocomplete(results.length > 0);
        }, 300);

        return () => {
            if (autocompleteTimeoutRef.current) {
                clearTimeout(autocompleteTimeoutRef.current);
            }
        };
    }, [mapSearchQuery, searchAddresses]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                autocompleteRef.current &&
                !autocompleteRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setShowAutocomplete(false);
            }
            if (
                mapAutocompleteRef.current &&
                !mapAutocompleteRef.current.contains(event.target as Node) &&
                mapSearchInputRef.current &&
                !mapSearchInputRef.current.contains(event.target as Node)
            ) {
                setShowMapAutocomplete(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleAutocompleteSelect = (item: unknown) => {
        const location: LocationData = {
            address: (item as { display_name: string }).display_name,
            lat: parseFloat((item as { lat: string }).lat),
            lng: parseFloat((item as { lon: string }).lon),
        };
        setSelectedLocation(location);
        onChange((item as { display_name: string }).display_name);
        setSearchQuery((item as { display_name: string }).display_name);
        setShowAutocomplete(false);
        onLocationChange?.(location);
    };

    const handleMapAutocompleteSelect = (item: unknown) => {
        const location: LocationData = {
            address: (item as { display_name: string }).display_name,
            lat: parseFloat((item as { lat: string }).lat),
            lng: parseFloat((item as { lon: string }).lon),
        };
        setSelectedLocation(location);
        onChange((item as { display_name: string }).display_name);
        setMapSearchQuery('');
        setShowMapAutocomplete(false);
        onLocationChange?.(location);
    };

    const handleMapLocationSelect = useCallback(
        async (lat: number, lng: number) => {
            const result = await reverseGeocode(lat, lng);
            if (result && result.display_name) {
                const location: LocationData = {
                    address: result.display_name,
                    lat,
                    lng,
                };
                setSelectedLocation(location);
                onChange(result.display_name);
                setSearchQuery(result.display_name);
                onLocationChange?.(location);
            }
        },
        [reverseGeocode, onChange, onLocationChange]
    );

    const handleGeolocation = () => {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser');
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lng = position.coords.longitude;
                await handleMapLocationSelect(lat, lng);
                if (!showMap) {
                    setShowMap(true);
                }
            },
            (error) => {
                let errorMessage = '';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage =
                            'You have blocked access to geolocation.\n\n' +
                            '💡 How to fix:\n' +
                            '1. Click on the 🔒 icon in the address bar\n' +
                            '2. Allow access to "Location"\n' +
                            '3. Refresh the page';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage =
                            'Unable to determine location.\n' +
                            'Please try entering the address manually or select on the map.';
                        break;
                    case error.TIMEOUT:
                        errorMessage =
                            'Request timeout.\n' +
                            'Please try again or enter the address manually.';
                        break;
                    default:
                        errorMessage =
                            'Error determining location.\n' +
                            'Please try entering the address manually.';
                }
                alert(errorMessage);
            }
        );
    };

    return (
        <div className={cn('space-y-2', className)}>
            <div className="relative">
                <div className="relative">
                    <input
                        ref={inputRef}
                        type="text"
                        value={searchQuery || value}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            onChange(e.target.value);
                        }}
                        onBlur={onBlur}
                        placeholder={placeholder}
                        className={cn(
                            'w-full px-4 py-2 pr-24 border rounded-md',
                            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                            'transition-all',
                            error && 'border-red-500'
                        )}
                    />
                    <button
                        type="button"
                        onClick={() => setShowMap(!showMap)}
                        className={cn(
                            'absolute right-2 top-1/2 -translate-y-1/2',
                            'px-3 py-1 text-sm rounded-md font-medium transition-all',
                            'flex items-center gap-1',
                            showMap
                                ? 'bg-green-500 text-white'
                                : 'bg-blue-500 text-white hover:bg-blue-600'
                        )}
                    >
                        {showMap ? (
                            <span>✓ Map</span>
                        ) : (
                            <>
                                <TbMap2 className="text-lg" />
                                <span>Map</span>
                            </>
                        )}
                    </button>
                </div>
                {showAutocomplete && autocompleteResults.length > 0 && (
                    <div
                        ref={autocompleteRef}
                        className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto"
                    >
                        {autocompleteResults.map((item, index) => (
                            <div
                                key={index}
                                onClick={() => handleAutocompleteSelect(item)}
                                className="px-4 py-3 cursor-pointer hover:bg-gray-100 border-b border-gray-100 last:border-b-0"
                            >
                                <div className="font-medium text-gray-900">
                                    {(item as { display_name: string }).display_name.split(',')[0]}
                                </div>
                                <div className="text-sm text-gray-500">
                                    {(item as { display_name: string }).display_name}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleGeolocation}
                    className="w-full mt-2 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                >
                    <RiMapPinLine className="text-lg" />
                    My location
                </button>
            </div>

            {showMap && (
                <div className="border border-gray-300 rounded-md overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b border-gray-200 relative z-10">
                        <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
                            <TbMap2 className="text-lg" />
                            <span> Select on map</span>
                        </h3>
                        <div className="relative z-[1000]">
                            <input
                                ref={mapSearchInputRef}
                                type="text"
                                value={mapSearchQuery}
                                onChange={(e) => setMapSearchQuery(e.target.value)}
                                placeholder="🔍 Search on map..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 relative z-[1000]"
                            />
                            {showMapAutocomplete && mapAutocompleteResults.length > 0 && (
                                <div
                                    ref={mapAutocompleteRef}
                                    className="absolute z-[1000] w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto"
                                >
                                    {mapAutocompleteResults.map((item, index) => (
                                        <div
                                            key={index}
                                            onClick={() => handleMapAutocompleteSelect(item)}
                                            className="px-4 py-3 cursor-pointer hover:bg-gray-100 border-b border-gray-100 last:border-b-0"
                                        >
                                            <div className="font-medium text-gray-900">
                                                {(item as { display_name: string }).display_name.split(',')[0]}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {(item as { display_name: string }).display_name}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                    <div className="h-[350px] relative z-0">
                        <MapComponent
                            initialLocation={
                                selectedLocation
                                    ? [selectedLocation.lat, selectedLocation.lng]
                                    : [49.8397, 24.0297]
                            }
                            onLocationSelect={handleMapLocationSelect}
                        />
                    </div>
                    {selectedLocation && (
                        <div className="p-3 bg-blue-50 border-t border-blue-200">
                            <div className="text-xs font-semibold text-blue-600 uppercase mb-1">
                                Selected address:
                            </div>
                            <div className="text-sm text-gray-700">
                                {selectedLocation.address}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {error && (
                <p className="text-sm text-red-500">{error}</p>
            )}
        </div>
    );
}
