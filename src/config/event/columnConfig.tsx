'use client';
import { IoIosArrowRoundForward } from "react-icons/io";
import { useRouter } from "next/navigation";
import { Venue } from "@/types/venue.type";
import { useState } from "react";
import VenueModal from "@/components/venue/VenueModal";
import { Button } from "@/components/ui/button";
import Modal from "@/components/modal/Modal";
import { useEventStore } from "@/store/useEventStore";
import ModalEditEvent from "@/components/event/modal-edit-event";
import { Event, CreateEventData } from "@/types/event.type";

const OrganizerCell = ({ organizer }: { organizer?: { email?: string, id?: string } | null }) => {
    const router = useRouter();
    
    const handleClick = () => {
        if (organizer?.id) {
            router.push(`/users/${organizer.id}`);
        }
    };

    return (
        <div 
            className="flex items-center gap-2 bg-blue-200 p-2 rounded-md group cursor-pointer"
            onClick={handleClick}
        >
            <div>{organizer?.email || '-'}</div>
            <IoIosArrowRoundForward className="size-5 text-gray-600 group-hover:text-blue-600 group-hover:translate-x-1 transition-all duration-200" />
        </div>
    );
};

const LocationCell = ({ venue }: { venue: Venue | null }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (!venue) {
        return <div>-</div>;
    }

    const addressParts = [
        venue.address,
        venue.city,
        venue.country
    ].filter(Boolean);

    const displayAddress = addressParts.join(', ');

    return (
        <>
            <div
                className="cursor-pointer text-blue-600 hover:text-blue-800 hover:underline"
                onClick={() => setIsModalOpen(true)}
            >
                {displayAddress || '-'}
            </div>
            <VenueModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                venue={venue}
            />
        </>
    );
};

const formatDuration = (hours: number): string => {
    if (!hours || hours <= 0) return '-';
    
    // Handle cases where duration is less than 1 hour (show minutes)
    if (hours < 1) {
        const minutes = Math.round(hours * 60);
        if (minutes === 1) {
            return '1 minute';
        } else if (minutes < 5) {
            return `${minutes} minutes`;
        } else {
            return `${minutes} minutes`;
        }
    }
    
    const days = Math.floor(hours / 24);
    const remainingHours = Math.floor(hours % 24);
    const remainingMinutes = Math.round((hours % 1) * 60);
    
    const parts: string[] = [];
    
    // Add days only if > 0
    if (days > 0) {
        if (days === 1) {
            parts.push('1 day');
        } else {
            parts.push(`${days} days`);
        }
    }
    
    // Add hours only if > 0
    if (remainingHours > 0) {
        if (remainingHours === 1) {
            parts.push('1 hour');
        } else {
            parts.push(`${remainingHours} hours`);
        }
    }
    
    // Add minutes only if there are remaining minutes and no days/hours, or if it's a small fraction
    if (remainingMinutes > 0 && days === 0 && remainingHours === 0) {
        if (remainingMinutes === 1) {
            parts.push('1 minute');
        } else {
            parts.push(`${remainingMinutes} minutes`);
        }
    }
    
    return parts.length > 0 ? parts.join(' ') : '-';
};

const ActionsCell = ({ event }: { event?: Event }) => {
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const { deleteEvent, updateEvent, fetchEvents } = useEventStore();

    const handleDelete = async () => {
        if (!event?.id) return;
        
        try {
            await deleteEvent(event.id);
            await fetchEvents();
            setIsDeleteModalOpen(false);
        } catch (error) {
            console.error('Failed to delete event:', error);
        }
    };

    const handleUpdate = async (data: CreateEventData) => {
        if (!event?.id) return;
        
        try {
            await updateEvent(event.id, data);
            await fetchEvents();
            setIsEditModalOpen(false);
        } catch (error) {
            console.error('Failed to update event:', error);
        }
    };

    return (
        <>
            <div className="flex items-center gap-2">
                <Button 
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    onClick={() => setIsEditModalOpen(true)}
                >
                    Edit
                </Button>
                <Button 
                    variant="destructive" 
                    onClick={() => setIsDeleteModalOpen(true)}
                >
                    Delete
                </Button>
            </div>
            <ModalEditEvent
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                event={event || null}
                onSubmit={handleUpdate}
            />
            <Modal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                title="Confirm Delete"
                description={`Are you sure you want to delete "${event?.title || 'this event'}"? This action cannot be undone.`}
            >
                <div className="flex justify-end gap-3 mt-4">
                    <Button
                        variant="outline"
                        onClick={() => setIsDeleteModalOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleDelete}
                    >
                        Delete
                    </Button>
                </div>
            </Modal>
        </>
    );
};

export const EVENT_COLUMNS = [
    {
        header: 'Title',
        accessorKey: 'title',
    },
    {
        header: 'Image URLs',
        accessorKey: 'imageUrls',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { imageUrls?: string[] };
            return (
                <div className="max-w-xs overflow-hidden text-ellipsis">
                    <div>{event.imageUrls?.join(', ') || '-'}</div>
                </div>
            )
        },
    },
    {
        header: 'Duration',
        accessorKey: 'duration',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { duration?: number };
            return (
                <div>
                    {event.duration ? formatDuration(event.duration) : '-'}
                </div>
            )
        },
    },
    {
        header: 'Description',
        accessorKey: 'description',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { description?: string };
            return (
                <div className="max-w-xs overflow-hidden text-ellipsis">
                    {event.description || '-'}
                </div>
            )
        },
    },
    {
        header: 'Start Date & Time',
        accessorKey: 'startDate',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { startDate?: Date | string };
            if (!event.startDate) return <div>-</div>;
            
            const date = new Date(event.startDate);
            return (
                <div className="whitespace-nowrap">
                    {date.toLocaleDateString('uk-UA', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                    })} {date.toLocaleTimeString('uk-UA', {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </div>
            )
        },
    },
    {
        header: 'End Date & Time',
        accessorKey: 'endDate',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { endDate?: Date | string | null };
            if (!event.endDate) return <div>-</div>;
            
            const date = new Date(event.endDate);
            return (
                <div className="whitespace-nowrap">
                    {date.toLocaleDateString('uk-UA', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                    })} {date.toLocaleTimeString('uk-UA', {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </div>
            )
        },
    },
    {
        header: 'Location',
        accessorKey: 'location',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { venue?: Venue | null };
            return <LocationCell venue={event.venue || null} />;
        },
    },
    {
        header: 'Price',
        accessorKey: 'price',
    },
    {
        header: 'Capacity',
        accessorKey: 'capacity',
    },
    {
        header: 'Available Tickets',
        accessorKey: 'tickets',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { capacity: number, tickets?: number };
            return <div>{event.capacity - (event.tickets || 0)}</div>;
        },
    },
    {
        header: 'Organizer',
        accessorKey: 'organizer',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { organizer?: { email?: string, id?: string } | null };
            return <OrganizerCell organizer={event.organizer} />;
        },
    },
    {
        header: 'Created At',
        accessorKey: 'createdAt',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { createdAt?: Date };
            return (
                <div>
                    {event.createdAt ? new Date(event.createdAt).toLocaleDateString() : '-'}
                </div>
            )
        },
    },
    {
        header: 'Updated At',
        accessorKey: 'updatedAt',
        cell: ({ row }: { row: unknown }) => {
            const event = row as { updatedAt?: Date };
            return (
                <div>
                    {event.updatedAt ? new Date(event.updatedAt).toLocaleDateString() : '-'}
                </div>
            )
        },
    },
    {
        header: 'Actions',
        accessorKey: 'actions',
        cell: ({ row }: { row: unknown }) => {
            const event = row as Event;
            return <ActionsCell event={event} />;
        },
    }
]

