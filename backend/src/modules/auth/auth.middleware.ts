import { FastifyReply, FastifyRequest } from "fastify";
import { auth } from "../../lib/auth.js";
import { fromNodeHeaders } from "better-auth/node";
import { eq } from "drizzle-orm";
import { db } from "../../infrastructure/database/db.index.js";
import { appUsers } from "../../infrastructure/database/schemas/db.users.schema.js";
import { AuthenticatedUser } from "./auth.types.js";

export async function authenticateMiddleware(req: FastifyRequest, res: FastifyReply){
    const session = await auth.api.getSession({
        headers: fromNodeHeaders(req.headers)
    });

    if(!session){
        return res.status(401).send({success: false, message: "authentication required"});
    }

    const [user] = await db.select({
        id: appUsers.id,
        publicId: appUsers.publicId,
        authUserId: appUsers.authUserId
    })
    .from(appUsers)
    .where(eq(appUsers.authUserId, session.user.id))
    .limit(1)

    if(!user){
        return res.status(403).send({
            success: false,
            message: "user profile not found"
        })
    }

    req.authUser = {
        authUserId: user.authUserId,
        userId: user.id,
        publicId: user.publicId,
        email: session.user.email
    } satisfies AuthenticatedUser
}