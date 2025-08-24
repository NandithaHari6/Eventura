declare namespace Express {
    export interface AuthPayload {
        id: number;
        email: string;
    }

    export interface Request {
        auth?: AuthPayload;
    }
}