import { Venue } from "./venue.type";
export interface Event {
    id: string
    title: string
    description: string
    startDate: Date
    endDate: Date | null
    location: string | null
    imageUrls: string[]
    duration: number
    price: number
    capacity: number
    organizerId: string | null
    tickets?: number
    venue: Venue;
    createdAt: Date
    updatedAt: Date
}

export type CreateEventData = {
    title: string;
    description: string;
    startDate: Date;
    endDate: Date | null;
    venue: string | null;
    imageUrls: string[];
    duration: number;
    price: number;
    capacity: number;
    organizerId: string;
}