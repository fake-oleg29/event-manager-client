'use client';

import { Event } from "@/types/event.type";
import { TicketStatus } from "@/types/ticket.type";
import { Clock, CheckCircle2, TicketCheck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const StatusCell = ({ status }: { status: TicketStatus | string }) => {
    const statusConfig = {
        [TicketStatus.Reserved]: {
            icon: Clock,
            label: 'Reserved',
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-50',
            borderColor: 'border-yellow-200',
            iconAnimation: 'animate-spin',
            containerAnimation: 'hover:scale-105',
        },
        [TicketStatus.Paid]: {
            icon: CheckCircle2,
            label: 'Paid',
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'border-blue-200',
            iconAnimation: 'animate-pulse',
            containerAnimation: 'hover:scale-105',
        },
        [TicketStatus.Used]: {
            icon: TicketCheck,
            label: 'Used',
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            borderColor: 'border-green-200',
            iconAnimation: 'animate-pulse',
            containerAnimation: 'hover:scale-105',
        },
        [TicketStatus.Cancelled]: {
            icon: XCircle,
            label: 'Cancelled',
            color: 'text-red-600',
            bgColor: 'bg-red-50',
            borderColor: 'border-red-200',
            iconAnimation: 'animate-pulse',
            containerAnimation: 'hover:scale-105',
        },
    };

    const config = statusConfig[status as TicketStatus] || statusConfig[TicketStatus.Reserved];
    const Icon = config.icon;

    return (
        <div
            className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-300",
                config.bgColor,
                config.borderColor,
                config.containerAnimation
            )}
        >
            <Icon className={cn("w-4 h-4 transition-all duration-300", config.color, config.iconAnimation)} />
            <span className={cn("text-sm font-medium", config.color)}>
                {config.label}
            </span>
        </div>
    );
};

export const TICKET_COLUMNS = [
   {
     header: 'Event',
     accessorKey: 'event',
     cell: ({ row }: { row: unknown }) => {
        const ticket = row as { event?: Event };
        return <div>{ticket.event?.title || '-'}</div>;
     },
   },
   {
        header: 'Price',
        accessorKey: 'price',
   },
   {
        header: 'Seat Number',
        accessorKey: 'seatNumber',
   },
   {
        header: 'Status',
        accessorKey: 'status',
        cell: ({ row }: { row: unknown }) => {
            const ticket = row as { status?: TicketStatus | string };
            return <StatusCell status={ticket.status || TicketStatus.Reserved} />;
        },
   },
   {
        header: 'Purchase Date',
        accessorKey: 'purchaseDate',
        cell: ({ row }: { row: unknown }) => {
            const ticket = row as { purchaseDate?: Date };
            return (
                <div>
                    {ticket.purchaseDate ? new Date(ticket.purchaseDate).toLocaleDateString() : '-'}
                </div>
            )
        },
   },
]
