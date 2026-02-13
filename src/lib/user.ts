import { User } from "@/types/auth.type";
import { apiClient } from "./axios";

type CreateOrganizerData = {
    name: string;
    email: string;
    password: string;
    role: string;
}

export const userService = {
    async getUsers(): Promise<User[]> {
        const response = await apiClient.get<User[]>('/user');
        return response.data;
    },
    async getUserById(id: string): Promise<User> {
        const response = await apiClient.get<User>(`/user/${id}`);
        return response.data;
    },
    async createOrganizer(data: CreateOrganizerData): Promise<User> {
        const response = await apiClient.post<User>(
            '/auth/register',
            data
        );
        return response.data;
    },
}