export interface AuthenticatedUser {
    authUserId: string;
    userId: number;
    publicId: string;
    email: string;
}

declare module "fastify" {
    interface FastifyRequest {
        authUser: AuthenticatedUser | null
    }
}