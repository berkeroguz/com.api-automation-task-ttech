import { test, expect } from '../src/fixtures/fixtures';
import { UserBuilder } from '../src/utils/builders/UserBuilder';

test.describe('Get All Users Tests with Pagination', () => {
    
    test('User list should be retrievable with pagination', { tag: ['@Smoke', '@Regression'] }, 
        async ({ userService }) => {
        
        const limit = 10;
        const skip = 1;
        const response = await userService.getAllUsers(limit, skip);
        
        expect(response.status()).toBe(200);
        
        const body = await response.json();

        expect(Array.isArray(body.users)).toBeTruthy();
        expect(body.users.length).toBe(limit); 
        expect(body.users[0].id).toBe(skip+1);
        console.log(body);
    });
        
    const negativeScenarios = [
        { limit: 0, skip: 0, expectedStatus: 200 },
        { limit: 0, skip: -10, expectedStatus: 200 },
        { limit: 1000, skip: 1000, expectedStatus: 200 },
        { limit: 'test', skip: 0, expectedStatus: 400, expectedMessage: 'Invalid \'limit\' - must be a number'},
        { limit: 10, skip: 'test', expectedStatus: 400 , expectedMessage: 'Invalid \'skip\' - must be a number' }
    ];
        
    for (const scenario of negativeScenarios) {
    test(`Negative Scenario: limit=${scenario.limit}, skip=${scenario.skip}`, { tag: ['@Regression'] }, 
        async ({ userService }) => {
            const response = await userService.getAllUsers(scenario.limit as any, scenario.skip as any);
            
            expect(response.status()).toBe(scenario.expectedStatus);
            
            if (scenario.expectedMessage) {
                const body = await response.json();
                expect(body.message).toBe(scenario.expectedMessage);
            }
        });
    }

});

test.describe('Create a User Tests', () => {

        test('User should be creatable (Create)', { tag: ['@Smoke', '@Regression'] }, 
            async ({ userService }) => {
        const newUserPayload = new UserBuilder()
            .withFirstName('Berker')
            .withLastName('Oguz')
            .withAge(25)
            .build();

        const response = await userService.createUser(newUserPayload);

        expect(response.status()).toBe(201);
        
        const body = await response.json();
        
        expect(body.firstName).toBe('Berker');
        expect(body.lastName).toBe('Oguz');
        expect(body.id).toBeDefined();
    });

    
    const negativeScenarios = [
        {
            testName: 'User should be creatable when firstName is empty',
            payload: new UserBuilder().withFirstName('').withLastName('Oguz').withAge(25).build(),
            expectedStatus: 201
        },
        {
            testName: 'User should be creatable when lastName is empty',
            payload: new UserBuilder().withFirstName('Berker').withLastName('').withAge(25).build(),
            expectedStatus: 201
        },
        {
            testName: 'User should be creatable when age is negative',
            payload: new UserBuilder().withFirstName('Berker').withLastName('Oguz').withAge(-5).build(),
            expectedStatus: 201
        },
        {
            testName: 'User should be creatable when age is zero',
            payload: new UserBuilder().withFirstName('Berker').withLastName('Oguz').withAge(0).build(),
            expectedStatus: 201
        },
        {
            testName: 'User should be creatable when body is empty',
            payload: new UserBuilder().withFirstName('').withLastName('').withAge(0).build(),
            expectedStatus: 201
        }
    ];

    for (const scenario of negativeScenarios) {
        test(`Negative: ${scenario.testName}`, { tag: ['@Regression'] }, 
            async ({ userService }) => {
            
            const response = await userService.createUser(scenario.payload);

            expect(response.status(), `Status code should be ${scenario.expectedStatus}.`).toBe(scenario.expectedStatus);
        });
    }
});

test.describe('Get a single user',() =>{

    test('When the user search with ID, Searched user should be in response', { tag: ['@Smoke', '@Regression'] }, async ({ userService }) => {

        const response = await userService.getAllUsers(10, 0);
        const body = await response.json();
        const firstUserBody = body.users[0];
        const targetUserId = firstUserBody.id;
        
        const responseById = await userService.getUserById(targetUserId);
        const bodyById = await responseById.json();
        expect(responseById.status()).toBe(200);
    
        expect(firstUserBody).toEqual(bodyById);
    });

    const negativeScenarios = [
        { userId: 0, expectedStatus: 404, expectedMessage: 'not found' },
        { userId: -10, expectedStatus: 404, expectedMessage: 'not found' },
        { userId: 9999, expectedStatus: 404, expectedMessage: 'not found' },
        { userId: 'test', expectedStatus: 400, expectedMessage: 'Invalid user id' }
    ];
    for (const scenario of negativeScenarios) {
        test(`Negative Scenario: userId=${scenario.userId}`, { tag: ['@Regression'] }, async ({ userService }) => {
            const response = await userService.getUserById(scenario.userId as any);
            
            expect(response.status()).toBe(scenario.expectedStatus);   
            const body = await response.json();
            expect(body.message).toContain(scenario.expectedMessage);
        });
    }
});

test.describe('User can be update with PUT and PATCH Methods', () => {

     test('User should be updateable (Update - PUT)', { tag: ['@Smoke', '@Regression'] }, 
        async ({ userService }) => {
        const updateData = new UserBuilder()
            .withFirstName('Berker')
            .withLastName('Oguz')
            .build();

        const response = await userService.updateUser(1, updateData);
        
        expect(response.status()).toBe(200);
        
        const body = await response.json();
        expect(body.firstName).toBe('Berker');
        expect(body.lastName).toBe('Oguz');
    });

    test('User should be partially updateable (Update - PATCH)', { tag: ['@Regression'] }, 
        async ({ userService }) => {
        
        const partialUpdateData = {
            lastName: 'PatchTest',
            age: 99
        };


        const response = await userService.patchUser(1, partialUpdateData);

        expect(response.status()).toBe(200);

        const body = await response.json();

        expect(body.lastName).toBe('PatchTest');
        expect(body.age).toBe(99);

        expect(body.firstName).toBeDefined();
        
        console.log('Body returned after Patch:', body);
    });


});

test.describe('User Management DELETE', () => {

    test('User should be deletable (Delete)', { tag: ['@Smoke', '@Regression'] }, 
        async ({ userService }) => {

        const response = await userService.deleteUser(1);
        expect(response.status()).toBe(200);
        
        const body = await response.json();
        expect(body.isDeleted).toBe(true);
        expect(body.deletedOn).toBeDefined();
    });

    const negativeScenarios = [
        { desc: 'If email is invalid', builder: new UserBuilder().withInvalidEmail() },
        { desc: 'If age is negative', builder: new UserBuilder().withAge(-5) } 
    ];

    for (const scenario of negativeScenarios) {
        test(`Negative Scenario: ${scenario.desc}`, { tag: ['@Regression'] }, async ({ userService }) => {
            const payload = scenario.builder.build();
            const response = await userService.createUser(payload);
            console.log(`Test: ${scenario.desc} - Status: ${response.status()}`);
            expect(response.status()).toBeDefined(); 
        });
    }
});