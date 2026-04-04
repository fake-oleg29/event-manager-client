"use client";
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
import { useUserStore } from "@/store/useUserStore";
import { useEffect, useState } from "react";
import LocationPicker from "@/components/location/LocationPicker";

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  // send JSON with proper number types
  onSubmit: (data: any) => Promise<void>;
};

export default function ModalCreateEvent({
  isOpen,
  onClose,
  onSubmit,
}: ModalProps) {
  const { users, fetchUsers } = useUserStore();

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const form = useForm<z.infer<typeof eventSchema>>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      startDate: new Date(),
      endDate: undefined,
      venue: undefined,
      duration: 0,
      price: 0,
      capacity: 0,
      organizerId: "",
    },
  });

  // local state for file uploads
  const [files, setFiles] = useState<File[]>([]);

  // Calculate duration automatically based on start and end dates/times
  const startDate = form.watch("startDate");
  const endDate = form.watch("endDate");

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
          form.setValue(
            "duration",
            roundedDuration > 0 ? roundedDuration : 0.01,
          );
        } else {
          form.setValue("duration", 0);
        }
      } catch (error) {
        console.error("Error calculating duration:", error);
        form.setValue("duration", 0);
      }
    } else {
      form.setValue("duration", 0);
    }
  }, [startDate, endDate, form]);

  const handleSubmit = async (values: z.infer<typeof eventSchema>) => {
    try {
      console.log("=== handleSubmit START ===");
      console.log("files array:", files);
      console.log("files.length:", files.length);

      // Always send as FormData for consistency with backend
      const formData = new FormData();
      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("startDate", values.startDate.toISOString());
      if (values.endDate)
        formData.append("endDate", values.endDate.toISOString());
      if (values.venue) formData.append("venue", values.venue);
      // formData.append("duration", values.duration.toString());
      // formData.append("price", values.price.toString());
      // formData.append("capacity", values.capacity.toString());
      formData.append("organizerId", values.organizerId);

      if (files.length > 0) {
        formData.append("file", files[0]);
      }

      console.log("=== FormData відправляється ===");
      for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
      }

      await onSubmit(formData);

      form.reset();
      setFiles([]);
      onClose();
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Event"
      description="Fill in the information to create a new event."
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
                      "transition-all",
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
                      "transition-all",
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
                <FormLabel>
                  Start Date & Time <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <input
                    type="datetime-local"
                    value={
                      field.value
                        ? new Date(
                            field.value.getTime() -
                              field.value.getTimezoneOffset() * 60000,
                          )
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? new Date(e.target.value) : null,
                      )
                    }
                    onBlur={field.onBlur}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-md",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "transition-all",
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
                    value={
                      field.value
                        ? new Date(
                            field.value.getTime() -
                              field.value.getTimezoneOffset() * 60000,
                          )
                            .toISOString()
                            .slice(0, 16)
                        : ""
                    }
                    onChange={(e) =>
                      field.onChange(
                        e.target.value ? new Date(e.target.value) : null,
                      )
                    }
                    onBlur={field.onBlur}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-md",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "transition-all",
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
                <FormLabel>
                  Duration (hours) <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <input
                    type="number"
                    value={field.value}
                    readOnly
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-md",
                      "bg-gray-50 cursor-not-allowed",
                      "transition-all",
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
                <FormLabel>
                  Location <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <LocationPicker
                    value={field.value || ""}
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

          {/* file input for drag/drop or desktop images (max 1) */}
          <FormItem>
            <FormLabel>Upload Image (max 1)</FormLabel>
            <FormControl>
              <label className="inline-block bg-blue-600 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-700 transition">
                Select Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files) {
                      const incoming = Array.from(e.target.files);
                      const combined = [...files, ...incoming].slice(0, 1);
                      setFiles(combined);
                    }
                  }}
                  className="sr-only"
                />
              </label>
            </FormControl>
            <div className="mt-2 flex gap-2">
              {files.map((file, idx) => (
                <div key={idx} className="relative w-20 h-20">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="object-cover w-full h-full rounded"
                  />
                  <button
                    type="button"
                    onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                    className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </FormItem>

          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Price <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <input
                    type="number"
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    onBlur={field.onBlur}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-md",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "transition-all",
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
                <FormLabel>
                  Capacity <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <input
                    type="number"
                    value={field.value}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                    onBlur={field.onBlur}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-md",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "transition-all",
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
                <FormLabel>
                  Organizer <span className="text-red-500">*</span>
                </FormLabel>
                <FormControl>
                  <select
                    {...field}
                    className={cn(
                      "w-full px-4 py-2 border border-gray-300 rounded-md",
                      "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                      "transition-all bg-white",
                    )}
                  >
                    {users
                      .filter((user) => user.role === "Organizer")
                      .map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name}
                        </option>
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
              {form.formState.isSubmitting ? "Creating..." : "Create"}
            </Button>
            <Button type="button" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  );
}
