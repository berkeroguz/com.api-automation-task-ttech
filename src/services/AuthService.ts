import { BaseAPI } from '../api/BaseAPI';
import { UserPayload } from '../utils/models/User';

export class AuthService {
    private api: BaseAPI;

    constructor(api: BaseAPI) {
        this.api = api;
    }

    async login(credentials: UserPayload) {
        return this.api.post('/auth/login', {
            username: credentials.username,
            password: credentials.password,
            expiresInMins: credentials.expiresInMin,
        });
    }

    async getCurrentAuthUser(token: string) {
        return this.api.get('/auth/me', {
            'Authorization': `Bearer ${token}`
        });
    }
    
    async getCurrentAuthUserWithCustomHeaders(headers: { [key: string]: string }) {
        return this.api.get('/auth/me', headers);
    }

    async refreshToken(payload?: { refreshToken?: string, expiresInMins?: number }) {
        return this.api.post('/auth/refresh', payload);
    }
}