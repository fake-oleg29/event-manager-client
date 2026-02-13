'use client';

import { useUserStore } from "@/store/useUserStore";
import { useState, useCallback } from "react";
import ModalCreateOrganizer from '@/components/user/modal-create-organizer';
import { Button } from '@/components/buttons';

type CreateOrganizerData = {
    name: string;
    email: string;
    password: string;
    role: string;
}

export default function UsersLayout({
  children,
}: {
  children: React.ReactNode
}) {
    const { createOrganizer, error } = useUserStore();
    const [isOpen, setIsOpen] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const handleClose = useCallback(() => {
        setIsOpen(false);
        setSubmitError(null);
    }, []);

    const handleOpen = useCallback(() => {
        setIsOpen(true);
        setSubmitError(null);
    }, []);

    const handleSubmit = useCallback(async (data: CreateOrganizerData) => {
        try {
            setSubmitError(null);
            await createOrganizer(data);
            setIsOpen(false);
        } catch (error) {
            const errorMessage = error instanceof Error 
                ? error.message 
                : 'Failed to create organizer. Please try again.';
            setSubmitError(errorMessage);
            console.error('Failed to create organizer:', error);
        }
    }, [createOrganizer]);

    return (
        <div className="w-full space-y-6">
            <div className="flex items-center justify-between">
                <Button 
                    text="Create Organizer" 
                    onClick={handleOpen}
                />
            </div>

            {submitError ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-600 text-sm">{submitError}</p>
                </div>
            ) : null}

            <ModalCreateOrganizer 
                isOpen={isOpen} 
                onClose={handleClose} 
                onSubmit={handleSubmit} 
            />
            
            <div className="w-full">
                {children}
            </div>
        </div>
    )
}