import { apiClient } from "./axios";
import { Event } from "@/types/event.type";
import { CreateEventData } from "@/types/event.type";

export const eventService = {
  async getEvents(): Promise<Event[]> {
    const response = await apiClient.get<Event[]>("/events");
    return response.data;
  },
  async getEventById(id: string): Promise<Event> {
    const response = await apiClient.get<Event>(`/events/${id}`);
    return response.data;
  },
  async createEvent(event: any): Promise<Event> {
    const response = await apiClient.post<Event>("/events", event);
    return response.data;
  },
  async updateEvent(
    id: string,
    event: CreateEventData | FormData,
  ): Promise<Event> {
    const response = await apiClient.put<Event>(`/events/${id}`, event);
    return response.data;
  },
  async deleteEvent(id: string): Promise<void> {
    await apiClient.delete(`/events/${id}`);
  },
};
