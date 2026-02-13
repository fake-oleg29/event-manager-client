import { create } from 'zustand';
import { ticketService } from '@/lib/ticket';
import { Ticket } from '@/types/ticket.type';
import { toast } from 'sonner';
interface TicketStore {
    tickets: Ticket[];
    loading: boolean;
    error: string | null;

    fetchTickets: () => Promise<void>;
    // fetchTicketById: (id: string) => Promise<void>;
    // createTicket: (ticket: Ticket) => Promise<void>;
}

export const useTicketStore = create<TicketStore>((set) => ({
    tickets: [],
    loading: false,
    error: null,
    fetchTickets: async () => {
        set({ loading: true, error: null });
        try {
            const tickets = await ticketService.getTickets();
            set({ tickets, loading: false });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to fetch tickets', loading: false });
            toast.error('Failed to fetch tickets');
        }
    },
}))