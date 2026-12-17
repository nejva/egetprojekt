import {form,query} from "$app/server";
import * as v from "valibot";
import { db } from "../../../prisma/db";
import { getUser } from "#lib/server/auth.ts";
import { on, EventEmitter } from 'node:events';
import { error } from "@sveltejs/kit";
import { resize, upload } from "#lib/server/images.ts";

const eventEmitter = new EventEmitter();

export const getWishlist = query(
    v.object({
        id: v.string(),
    }),
    async ({ id }) => {
        return db.orm.public.Wishlist.where({id}).all()
    });
export const getItems = query.live(v.string(), async function* (wishlistId) {
    yield await db.orm.public.Item.where({ wishlistId }).all();
    
    for await (const event of on(eventEmitter, "item")) {
        let item = await db.orm.public.Item.where({wishlistId}).all();

        yield item;
    }
});

export const createItem = form(
    v.object({
        text: v.string(),
        wishlistId: v.string(),
        imageUrl: v.optional(v.pipe( 
            v.file(),
            v.mimeType(["image/jpeg", "image/png", "image/webp"], "bara bilder, tack"),
            v.maxSize(5 * 1024 * 1024, "max 5 MB"),
            ),
        )
    }),
    async({ wishlistId, text, imageUrl }) => {
        const user = await getUser();
        if(!user) return error(401, "inte inloggad");

        const wishlist = await db.orm.public.Wishlist.where({userId: user.id, id: wishlistId}).first()
        if(!wishlist || wishlist.userId !== user.id)
            return{error:"inte din önskelista!"}

        if(text.trim()==="" || text=== null)
            return{error:"Du måste lägga till text"};

        let url = null;
        if(imageUrl){
            const shrunk_file = await resize(imageUrl)
            url = await upload(shrunk_file)
        }

        await db.orm.public.Item.create({ text, wishlistId, imageUrl: url});
        eventEmitter.emit("item");
    },
);
export const deleteItem = form(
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

        await db.orm.public.Item.where({id}).delete()
        eventEmitter.emit("item");
    },
);