import { test, expect } from '../src/fixtures/fixtures';
import { AuthService } from '../src/services/AuthService';

test.describe('Login and get tokens ', () => {

    const loginPositiveScenarios = [
        {
            testName: 'Standard Login (Default Params)',
            payload: { username: 'emilys', password: 'emilyspass' },
            tags: ['@Smoke', '@Regression'],
            expectedStatus: 200
        },
        {
            testName: 'Login with Optional Expiry Time',
            payload: { username: 'emilys', password: 'emilyspass', expiresInMins: 30 }, 
            tags: ['@Smoke', '@Regression'],
            expectedStatus: 200
        }
    ];

    for (const data of loginPositiveScenarios) {

        test(`TC: ${data.testName}`, { tag: data.tags }, 
            async ({ authService }) => {
            
            const response = await authService.login(data.payload);

            expect(response.status(), `Status code must be ${data.expectedStatus}`).toBe(data.expectedStatus);

            const body = await response.json();

            expect(body.accessToken, 'Access Token should be defined').toBeDefined();
            expect(body.username, 'Payload.username should be equal to response.username').toBe(data.payload.username);
            
            if(data.payload.expiresInMins) {
                console.log(`Expire time tested as ${data.payload.expiresInMins} minutes`);
            }
        });
    }

});


test.describe('Login and get tokens - Negative Scenarios', () => {

    const negativeLoginScenarios = [
    {
        testName: 'When the user enters invalidUsername',
        payload: { username: 'invalidUser', password: 'emilyspass', expiresInMin: 10 },
        tags: ['@Regression'],
        expectedStatus: 400,
        expectedMessage: 'Invalid credentials'
    },
    {
        testName: 'Invalid Password',
        payload: { username: 'emilys', password: 'invalidPass', expiresInMin: 10 },
        tags: ['@Smoke', '@Regression'],
        expectedStatus: 400,
        expectedMessage: 'Invalid credentials'
    },
    {
        testName: 'Username and Password Missing (Undefined)',
        payload: {},
        tags: ['@Regression'],
        expectedStatus: 400,
        expectedMessage: 'Username and password required'
    },
    {
        testName: 'Username and Password Empty String',
        payload: { username: '', password: '', expiresInMin: 10 },
        tags: ['@Regression'],
        expectedStatus: 400,
        expectedMessage: 'Username and password required'
    },
    {
        testName: 'Only Username Present, No Password',
        payload: { username: 'emilys', expiresInMin: 10 },
        tags: ['@Regression'],
        expectedStatus: 400,
        expectedMessage: 'Username and password required'
    },
    {
        testName: 'Only Password Present, No Username',
        payload: { password: 'emilyspass', expiresInMin: 10 },
        tags: ['@Regression'],
        expectedStatus: 400,
        expectedMessage: 'Username and password required'
    },
    {
        testName: 'ExpiresInMin Negative Value (Boundary Value Analysis)',
        payload: { username: 'emilys', password: 'emilyspass', expiresInMin: -1 },
        tags: ['@Regression'],
        expectedStatus: 500,
        expectedMessage: 'Maximum access token expire time can be 43200 minutes'
    }
];

    for (const data of negativeLoginScenarios) {
        
        test(`TC: ${data.testName} -> Expected: ${data.expectedStatus}`, { tag: data.tags }, 
            async ({ authService }) => {
            
            const response = await authService.login(data.payload);

            expect(response.status(), `Status code should return ${data.expectedStatus}.`)
                .toBe(data.expectedStatus);

            const body = await response.json();
            expect(body.message, `Error message should be: "${data.expectedMessage}".`)
                .toBe(data.expectedMessage);
        });
    }
});

test.describe('GET /auth/me - User Profile Scenarios', () => {
        
        let validToken: string;

        // Preparation that will run only for this describe block (Profile tests)
        // This way, we get a fresh token independent of Login tests.
        test.beforeAll(async ({ authService }) => {
            const response = await authService.login({ username: 'emilys', password: 'emilyspass'});   
            const body = await response.json();
            validToken = body.accessToken;
        });

        test('Happy Path: Profile information should be returned with a valid token', { tag: ['@Smoke', '@Regression'] }, 
            async ({ authService }) => {
            // Using the new method we added to AuthService
            const response = await authService.getCurrentAuthUser(validToken);

            expect(response.status()).toBe(200);
            const body = await response.json();
            expect(body.id).toBeDefined();
            expect(body.email).toContain('dummyjson.com');
        });

        const invalidTokens = [
            { desc: 'No Token', headers: {'Authorization': ''}, status: 401 },
            { desc: 'Invalid Token', headers: { 'Authorization': 'Bearer broken.token' }, status: 401 }
        ];

        for (const scenario of invalidTokens) {
            test(`Negative: ${scenario.desc}`, { tag: '@Regression' }, 
                async ({ authService }) => {
                const response = await authService.getCurrentAuthUserWithCustomHeaders(scenario.headers);
                expect(response.status()).toBe(scenario.status);
            });
        }
    });


test.describe('POST /auth/refresh - Token Refresh Scenarios', () => {
        
        let currentRefreshToken: string;

        test.beforeAll(async ({ authService }) => {
            const response = await authService.login({
                username: 'emilys',
                password: 'emilyspass'
            });
            const resBody = await response.json();
            currentRefreshToken = resBody.refreshToken;
            await new Promise(resolve => setTimeout(resolve, 1000));
            console.log('login service response: = ', resBody)
            console.log('Token Received for Refresh Token Test.');
        });

        test('Happy Path: New access token should be received with a valid refresh token', { tag: ['@Smoke', '@Regression'] }, 
            async ({ authService }) => {
            
            const response = await authService.refreshToken({
                refreshToken: currentRefreshToken,
                expiresInMins: 30 
            });

            expect(response.status()).toBe(200);

            const body = await response.json();
            
            expect(body.accessToken).toBeDefined();
            expect(body.refreshToken).toBeDefined();
            console.log('refresh token service response: = ', body)

            expect(body.refreshToken).not.toBe(currentRefreshToken); 
            
        });
        
        const invalidRefreshScenarios = [
            { 
                desc: 'Invalid (Random) Refresh Token', 
                payload: { refreshToken: 'invalid.token.string' }, 
                expectedStatus: 403, // or 403
                expectedMessage: 'Invalid refresh token'
            },
            { 
                desc: 'If Refresh Token is not Sent', 
                payload: { expiresInMins: 30 }, // Only optional field exists
                expectedStatus: 401, // or 401
                expectedMessage: 'Refresh token required'

            }
        ];

        for (const data of invalidRefreshScenarios) {
            test(`Negative: ${data.desc}`, { tag: '@Regression' }, 
                async ({ authService }) => {
                const response = await authService.refreshToken(data.payload);
                expect([400, 401, 403]).toContain(response.status());
            });
        }

    });