import { create } from 'zustand';
import { eventService } from '@/lib/event';
import { Event } from '@/types/event.type';
import { CreateEventData } from '@/types/event.type';

interface EventStore {
    events: Event[];
    loading: boolean;
    error: string | null;

    createEvent: (data: CreateEventData) => Promise<void>;
    updateEvent: (id: string, data: CreateEventData) => Promise<void>;
    fetchEvents: () => Promise<void>;
    fetchEventById: (id: string) => Promise<void>;
    deleteEvent: (id: string) => Promise<void>;
}

export const useEventStore = create<EventStore>((set) => ({
    events: [],
    loading: false,
    error: null,
    fetchEvents: async () => {
        try {
            const events = await eventService.getEvents();
            set({ events });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to fetch events' });
        }
    },
    fetchEventById: async (id: string) => {
        try {
            const event = await eventService.getEventById(id);
            set({ events: [event] });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to fetch event' });
        }
    },
    createEvent: async (data: CreateEventData) => {
        try {
            await eventService.createEvent(data);
            const events = await eventService.getEvents();
            set({ events });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to create event' });
        }
    },
    updateEvent: async (id: string, data: CreateEventData) => {
        try {
            await eventService.updateEvent(id, data);
            const events = await eventService.getEvents();
            set({ events });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to update event' });
        }
    },
    deleteEvent: async (id: string) => {
        try {
            await eventService.deleteEvent(id);
            const events = await eventService.getEvents();
            set({ events });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to delete event' });
        }
    },
}));