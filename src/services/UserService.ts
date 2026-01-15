// src/services/UserService.ts
import { BaseAPI } from '../api/BaseAPI';
import { UserPayload } from '../utils/models/User';

export class UserService {
    private api: BaseAPI;

    constructor(api: BaseAPI) {
        this.api = api;
    }

    async getAllUsers(limit?: number, skip?: number) {
        return this.api.get(`/users?limit=${limit}&skip=${skip}`);
    }

    async getUserById(id: number) {
        return this.api.get(`/users/${id}`);
    }

    async searchUsers(query: string) {
        return this.api.get(`/users/search?q=${query}`);
    }

    async createUser(payload: UserPayload) {
        return this.api.post('/users/add', payload);
    }

    async updateUser(id: number, payload: UserPayload) {
        return this.api.put(`/users/${id}`, payload);
    }

    async patchUser(id: number, payload: Partial<UserPayload>) {
        return this.api.patch(`/users/${id}`, payload);
    }

    async deleteUser(id: number) {
        return this.api.delete(`/users/${id}`);
    }
}