
export interface UserPayload {
    firstName?: string;
    lastName?: string;
    age?: number;
    username?: string;
    password?: string;
    email?: string;
    expiresInMin?: number;
}

export interface UserResponse extends UserPayload {
    id: number;
    image?: string;
    token?: string;
}