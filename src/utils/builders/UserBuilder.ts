import { UserPayload } from '../models/User';
import { faker } from '@faker-js/faker';

export class UserBuilder {
    private user: UserPayload = {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        age: faker.number.int({ min: 18, max: 65 }),
        username: faker.internet.username().toLowerCase(),
        password: faker.internet.password({ length: 8 }),
        email: faker.internet.email().toLowerCase()
    };

    withFirstName(firstName: string): this {
        this.user.firstName = firstName;
        return this;
    }

    withLastName(lastName: string): this {
        this.user.lastName = lastName;
        return this;
    }

    withAge(age: number): this {
        this.user.age = age;
        return this;
    }

    withInvalidEmail(): this {
        this.user.email = faker.string.alphanumeric(10);
        return this;
    }

    build(): UserPayload {
        return this.user;
    }
}
