import {form,getRequestEvent} from "$app/server";
import {redirect} from "@sveltejs/kit";
import * as v from "valibot";
import { db } from "../../prisma/db";
import { verifyPassword } from "#lib/server/password.ts";
import { randomBytes } from "node:crypto";
import { eventEmitter, hashToken } from "#lib/server/session.ts";

export const login = form(
    v.object({
        username: v.string(),
        _password: v.string(),
            }),
        async({ username, _password }) => {
            const user = await db.orm.public.User.where({ username }).first();
            
            if (!user || !verifyPassword(_password, user.passwordHash))
                return {error:"fel användarnamn eller lösenord"}
            else if(user && verifyPassword(_password, user.passwordHash)){
                const { cookies } = getRequestEvent();

                const token = randomBytes(32).toString("hex");
                const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

                await db.orm.public.Session.create({
                    tokenHash: hashToken(token),
                    expiresAt,
                    userid: user.id,
                })
                eventEmitter.emit("session");
                
                cookies.set('session', token, { path: '/', httpOnly: true });
                redirect(303, "/");
            }},
        );
export const logout = form(
    async() => {
        const { cookies } = getRequestEvent();

        const token = cookies.get("session");
        if(token){
            await db.orm.public.Session.where({ tokenHash: hashToken(token) }).delete()
        }
        cookies.delete("session", { path: "/" });
        redirect(303, "/login");
        }
);