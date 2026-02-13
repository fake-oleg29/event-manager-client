export interface Ticket {
    id: string
    eventId: string
    userId: string
    type: TicketType
    price: number
    seatNumber: string
    status: TicketStatus
    purchaseDate: Date
    createdAt: Date
    updatedAt: Date
}

export enum TicketType {
    GENERAL = 'general',
    VIP = 'vip',
    BACKSTAGE = 'backstage',
}

export enum TicketStatus {
    Reserved = 'reserved',
    Paid = 'paid',
    Used = 'used',
    Cancelled = 'cancelled',
}