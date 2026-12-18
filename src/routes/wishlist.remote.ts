import {form,query} from "$app/server";
import * as v from "valibot";
import { db } from "../prisma/db";
import { on, EventEmitter } from 'node:events';
import { getUser } from "#lib/server/auth.ts";
import { error } from "@sveltejs/kit";

const eventEmitter = new EventEmitter();

export const getWishlists = query.live( async function* (){
    yield await db.orm.public.Wishlist.all();

    for await (const event of on(eventEmitter, "wishlist")) {
        let forum = await db.orm.public.Wishlist.all();

        yield forum;
    }
});
export const addWishlists = form(
    v.object({}),
    async({}) =>{
        const user = await getUser();
        if(!user)
            return error(401, "inte inloggad");

        const wishlists = await db.orm.public.Wishlist.where({userId: user.id}).first();
        if(wishlists)
            return{error:"du har redan skapat en önskelista!"}

        await db.orm.public.Wishlist.create({name: user?.username + "'s önskelista", userId: user.id})
        eventEmitter.emit("wishlist");
    },
); 
export const deleteWishlists = form(
    v.object({
        id: v.string(),
    }),
    async({id})=>{
        const user = await getUser();
        if(!user)
            return error(401, "inte inloggad");

        const wishlist = await db.orm.public.Wishlist.where({userId: user.id}).first()
        if(!wishlist || wishlist.userId !== user.id)
            return{error:"inte din önskelista!"}

        await db.orm.public.Wishlist.where({id}).delete()
        eventEmitter.emit("wishlist");
    },
);