import { getRequestEvent } from "$app/server";
import { db } from "../../prisma/db";
import { hashToken } from "./session";

export async function getUser() {
    const { cookies } = getRequestEvent();
    const token = cookies.get("session");
    if (!token) return null;
    
    const session = await db.orm.public.Session.where({tokenHash: hashToken(token)}).first()
    if(!session)
        return null;

    //Vad gör denna?
    if(session.expiresAt.getTime() < Date.now())
        return null;

    const user = await db.orm.public.User.where({ id: session.userid }).first()
    if(!user) 
        return null;

    return user;
}