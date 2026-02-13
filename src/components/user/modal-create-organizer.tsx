'use client';
// import * as Dialog from "@radix-ui/react-dialog";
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
import { userSchema } from "@/validation/userSchema";

type CreateOrganizerData = {
    name: string;
    email: string;
    password: string;
    role: string;
}

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CreateOrganizerData) => Promise<void>;
}

export default function ModalCreateOrganizer({ isOpen, onClose, onSubmit }: ModalProps) {
    const form = useForm<z.infer<typeof userSchema>>({
        resolver: zodResolver(userSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            role: 'Organizer',
        },
    });

    const handleSubmit = async (values: z.infer<typeof userSchema>) => {
        try {
            await onSubmit(values);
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
            title="Create Organizer"
            description="Fill in the information to create a new organizer account."
            form={form}
        >
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Name <span className="text-red-500">*</span>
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
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Email <span className="text-red-500">*</span>
                                </FormLabel>
                                <FormControl>
                                    <input
                                        {...field}
                                        type="email"
                                        placeholder="Enter email"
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
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Password <span className="text-red-500">*</span>
                                </FormLabel>
                                <FormControl>
                                    <input
                                        {...field}
                                        type="password"
                                        placeholder="Enter password"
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
                        name="role"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                    Role <span className="text-red-500">*</span>
                                </FormLabel>
                                <FormControl>
                                    <select
                                        {...field}
                                        className={cn(
                                            "w-full px-4 py-2 border border-gray-300 rounded-md",
                                            "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                                            "transition-all bg-white"
                                        )}
                                    >
                                        <option value="Organizer">Organizer</option>
                                        <option value="Admin">Admin</option>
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
                            {form.formState.isSubmitting ? 'Creating...' : 'Create'}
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