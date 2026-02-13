import { create } from 'zustand';
import { userService } from '@/lib/user';
import { User } from '@/types/auth.type';
import { toast } from 'sonner'
type CreateOrganizerData = {
    name: string;
    email: string;
    password: string;
    role: string;
}

interface UserStore {
    users: User[];
    loading: boolean;
    error: string | null;

    fetchUsers: () => Promise<User[]>;
    fetchUserById: (id: string) => Promise<void>;
    createOrganizer: (data: CreateOrganizerData) => Promise<void>;
}

export const useUserStore = create<UserStore>((set) => ({
    users: [],
    loading: false,
    error: null,
    fetchUsers: async (): Promise<User[]> => {
        set({ loading: true, error: null });
        try{
            const users = await userService.getUsers();
            set({ users, loading: false });
            return users;
        }catch(error){
            set({ error: error instanceof Error ? error.message : 'Failed to fetch users', loading: false });
            return [];
        }
    },
    fetchUserById: async (id: string) => {
        set({ loading: true, error: null });
        try {
            const user = await userService.getUserById(id);
            set({ users: [user], loading: false });
        } catch (error) {
            console.error(error);
            set({ error: error instanceof Error ? error.message : 'Failed to fetch user', loading: false });
        }
    },
    createOrganizer: async (data: CreateOrganizerData) => {
        set({ loading: true, error: null });
        try {
            await userService.createOrganizer(data);
            toast.success('Organizer created successfully');
            const users = await userService.getUsers();
            set({ users, loading: false });
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to create organizer', loading: false });
            toast.error('Failed to create organizer');
            throw error;
        }
    },
}))