import { db } from "../../prisma/db";
import * as v from "valibot";
import {form} from "$app/server";
import { hashPassword } from "#lib/server/password.ts";
import { redirect } from "@sveltejs/kit";

export const register = form(
    v.object({
            username: v.string(),
            _password: v.string(),
            }),
        async ({ username, _password }, issue) => {
            const taken = await db.orm.public.User.first({ username });
            if (taken) {
                return{error:'användarnamnet är upptaget'}
            }else{
                const user = await db.orm.public.User.create({
                    username,
                    passwordHash: hashPassword(_password),
                });
            redirect(303, "/login")
        }});