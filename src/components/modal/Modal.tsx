import * as Dialog from "@radix-ui/react-dialog";

type ModalProps = {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string;
    description: string;
    form?: unknown;
}

export default function Modal({
    isOpen,
    onClose,
    title,
    description,
    children,
}: ModalProps) {
     return (
        <Dialog.Root open={isOpen} onOpenChange={onClose}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm" />
                
                <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg shadow-2xl p-6 border border-gray-200 max-h-[90vh] overflow-y-auto">
                    <div className="flex items-center justify-between mb-4">
                        <Dialog.Title className="text-xl font-semibold text-gray-900">
                            {title}
                        </Dialog.Title>
                        <Dialog.Close asChild>
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                                aria-label="Close"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </Dialog.Close>
                    </div>
                    
                    <Dialog.Description className="text-sm text-gray-500 mb-6">
                        {description}
                    </Dialog.Description>

                    {children}

                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    )
}