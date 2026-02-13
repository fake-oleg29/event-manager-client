import { z } from "zod";

export const eventSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    startDate: z.date(),
    endDate: z.date().optional(),
    venue: z.string().optional(),
    imageUrls: z.array(z.string()).optional(),
    duration: z.number().min(0.01, "Duration must be at least 1 minute"),
    price: z.number().min(1, "Price is required"),
    capacity: z.number().min(1, "Capacity is required"),
    organizerId: z.string(),
});