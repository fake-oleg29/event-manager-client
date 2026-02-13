'use client';
import Modal from "@/components/modal/Modal";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { eventSchema } from "@/validation/eventSchema";
import { CreateEventData, Event } from "@/types/event.type"
import { useUserStore } from "@/store/useUserStore";
import { useEffect } from "react";
import LocationPicker from "@/components/location/LocationPicker";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    event: Event | null;
    onSubmit: (data: CreateEventData) => Promise<void>;
}

export default function ModalEditEvent({ isOpen, onClose, onSubmit, event }: ModalProps) {
    const { users, fetchUsers } = useUserStore();

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const form = useForm<z.infer<typeof eventSchema>>({
        resolver: zodResolver(eventSchema),
        defaultValues: {
            title: '',
            description: '',
            startDate: new Date(),
            endDate: undefined,
            venue: undefined,
            imageUrls: [],
            duration: 0,
            price: 0,
            capacity: 0,
            organizerId: '',
        },
    });

    // Update form when event changes
    useEffect(() => {
        if (event && isOpen) {
            // Build venue address string from venue object
            const venueAddress = event.venue 
                ? [event.venue.address, event.venue.city, event.venue.country].filter(Boolean).join(', ')
                : undefined;

            // Convert Decimal to number for price and duration
            const priceValue = typeof event.price === 'string' 
                ? parseFloat(event.price) 
                : typeof event.price === 'number' 
                    ? event.price 
                    : 0;
            
            const durationValue = typeof event.duration === 'string' 
                ? parseFloat(event.duration) 
                : typeof event.duration === 'number' 
                    ? event.duration 
                    : 0;

            form.reset({
                title: event.title || '',
                description: event.description || '',
                startDate: event.startDate ? new Date(event.startDate) : new Date(),
                endDate: event.endDate ? new Date(event.endDate) : undefined,
                venue: venueAddress || undefined,
                imageUrls: event.imageUrls || [],
                duration: durationValue,
                price: priceValue,
                capacity: typeof event.capacity === 'string' ? parseInt(event.capacity, 10) : (event.capacity || 0),
                organizerId: event.organizerId || '',
            });
        }
    }, [event, isOpen, form]);

    // Calculate duration automatically based on start and end dates/times
    const startDate = form.watch('startDate');
    const endDate = form.watch('endDate');

    useEffect(() => {
        if (startDate && endDate) {
            try {
                const startDateTime = new Date(startDate);
                const endDateTime = new Date(endDate);

                // Calculate difference in hours (as decimal)
                const diffInMs = endDateTime.getTime() - startDateTime.getTime();
                const diffInHours = diffInMs / (1000 * 60 * 60);

                // Update duration if positive (including very small values like 0.30)
                if (diffInHours > 0) {
                    // Round to 2 decimal places to handle small durations correctly
                    const roundedDuration = Number(diffInHours.toFixed(2));
                    form.setValue('duration', roundedDuration > 0 ? roundedDuration : 0.01);
                } else {
                    form.setValue('duration', 0);
                }
            } catch (error) {
                console.error('Error calculating duration:', error);
                form.setValue('duration', 0);
            }
        } else {
            form.setValue('duration', 0);
        }
    }, [startDate, endDate, form]);

    const handleSubmit = async (values: z.infer<typeof eventSchema>) => {
        try {
            // Ensure price and duration are numbers (not strings) for Decimal fields
            await onSubmit({
                ...values,
                endDate: values.endDate ?? null,
                venue: values.venue ?? null,
                imageUrls: values.imageUrls ?? [],
                price: typeof values.price === 'string' ? parseFloat(values.price) : Number(values.price),
                duration: typeof values.duration === 'string' ? parseFloat(values.duration) : Number(values.duration),
                capacity: typeof values.capacity === 'string' ? parseInt(values.capacity, 10) : Number(values.capacity),
            });
            form.reset();
            onClose();
        } catch (error) {
            console.error('Form submission error:', error);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Edit Event"
            description="Update the event information."
            form={form}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Title <span className="text-red-500">*</span>
                                </FormLabel>
                                <FormControl>
                                    <input
                                        {...field}
                                        type="text"
                                        placeholder="Enter name"
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Description <span className="text-red-500">*</span>
                                </FormLabel>
                                <FormControl>
                                    <input
                                        {...field}
                                        type="text"
                                        placeholder="Enter description"
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="startDate"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Start Date & Time <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <input
                                        type="datetime-local"
                                        value={field.value ? new Date(field.value.getTime() - field.value.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                                        onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                                        onBlur={field.onBlur}
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="endDate"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>End Date & Time</FormLabel>
                                <FormControl>
                                    <input
                                        type="datetime-local"
                                        value={field.value ? new Date(field.value.getTime() - field.value.getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''}
                                        onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
                                        onBlur={field.onBlur}
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Duration (hours) <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <input
                                        type="number"
                                        value={field.value}
                                        readOnly
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "bg-gray-50 cursor-not-allowed",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                                <p className="text-xs text-gray-500 mt-1">
                                    Automatically calculated from start and end dates/times
                                </p>
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="venue"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Location <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <LocationPicker
                                        value={field.value || ''}
                                        onChange={field.onChange}
                                        onBlur={field.onBlur}
                                        placeholder="Введіть адресу або оберіть на карті"
                                        error={form.formState.errors.venue?.message}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="imageUrls"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Image URLs <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <textarea
                                        value={Array.isArray(field.value) ? field.value.join('\n') : ''}
                                        onChange={(e) => {
                                            const urls = e.target.value
                                                .split('\n')
                                                .map(url => url.trim())
                                                .filter(url => url.length > 0);
                                            field.onChange(urls);
                                        }}
                                        onBlur={field.onBlur}
                                        placeholder="Enter image URLs, one per line"
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all min-h-[100px] resize-y"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Price <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={field.value || ''}
                                        onChange={(e) => {
                                            const value = e.target.value === '' ? 0 : parseFloat(e.target.value);
                                            field.onChange(isNaN(value) ? 0 : value);
                                        }}
                                        onBlur={field.onBlur}
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="capacity"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Capacity <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <input
                                        type="number"
                                        value={field.value}
                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                        onBlur={field.onBlur}
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all"
                                        )}
                                    />
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="organizerId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Organizer <span className="text-red-500">*</span></FormLabel>
                                <FormControl>
                                    <select
                                        {...field}
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all bg-white"
                                        )}
                                    >
                                        {users.filter((user) => user.role === 'Organizer').map((user) => (
                                            <option key={user.id} value={user.id}>{user.name}</option>
                                        ))}
                                    </select>   
                                </FormControl>
                                <FormMessage className="text-red-500" />
                            </FormItem>
                        )}
                    />
                    <div className="flex gap-3 pt-4">
                        <Button
                            type="submit"
                            variant="outline"
                            disabled={form.formState.isSubmitting}
                            className="flex-1"
                        >
                            {form.formState.isSubmitting ? 'Updating...' : 'Update'}
                        </Button>
                        <Button
                            type="button"
                            onClick={onClose}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </Form>
        </Modal>
    )
}

