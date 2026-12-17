import { error, redirect } from "@sveltejs/kit";
import type { LayoutServerLoad } from "./$types";
import { db } from "../prisma/db";
import { hashToken } from "#lib/server/session.ts";
import { getUser } from "#lib/server/auth.ts";

export const load = (async ({ cookies, url }) => {
    const token = cookies.get("session");

    if(!token && url.pathname !== "/login" && url.pathname !== "/register")
        redirect(303, "/login")
    if (!token) return

    const session = await db.orm.public.Session.where({tokenHash: hashToken(token)}).first()
    if(!session){
        if(url.pathname !== "/login" && url.pathname !== "/register") 
            redirect(303, "/login")
        return
    }
    if (session.expiresAt.getTime() < Date.now()) {
        cookies.delete("session", { path: "/" });
        redirect(303, "/login");
    }
    
    const user = await getUser();
    if (!user) error(401, "inte inloggad");

    if(!user && url.pathname !== "/login" && url.pathname !== "/register") 
        redirect(303, "/login")

    return user;
}) satisfies LayoutServerLoad;