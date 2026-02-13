import { apiClient } from "./axios";
import { Ticket } from "@/types/ticket.type";

export const ticketService = {
    async getTickets(): Promise<Ticket[]> {
        const response = await apiClient.get<Ticket[]>('/ticket');
        return response.data;
    },
    async getTicketById(id: string): Promise<Ticket> {
        const response = await apiClient.get<Ticket>(`/ticket/${id}`);
        return response.data;
    },
    async createTicket(ticket: Ticket): Promise<Ticket> {
        const response = await apiClient.post<Ticket>('/ticket', ticket);
        return response.data;
    },
    async updateTicket(id: string, ticket: Ticket): Promise<Ticket> {
        const response = await apiClient.put<Ticket>(`/ticket/${id}`, ticket);
        return response.data;
    },
}