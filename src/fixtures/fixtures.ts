import { test as base } from '@playwright/test';
import { BaseAPI } from '../api/BaseAPI';
import { UserService } from '../services/UserService';
import { AuthService } from '../services/AuthService';
export { expect } from '@playwright/test';

type MyFixtures = {
    baseApi: BaseAPI;
    userService: UserService;
    authService: AuthService;
};

export const test = base.extend<MyFixtures>({
    
    baseApi: async ({ request }, use, testInfo) => {
        const apiInstance = new BaseAPI(request, testInfo.title);
        await use(apiInstance);
    },

    userService: async ({ baseApi }, use) => {
        const service = new UserService(baseApi);
        await use(service);
    },

    authService: async ({ baseApi }, use) => {
        const service = new AuthService(baseApi);
        await use(service);
    },
});
