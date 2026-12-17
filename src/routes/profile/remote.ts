import { form, query } from "$app/server";
import { error, redirect } from "@sveltejs/kit";
import * as v from "valibot";
import { db } from "../../prisma/db";
import { getUser } from "../../lib/server/auth";
import { resize, upload } from "../../lib/server/images";
import { EventEmitter, on } from 'node:events';
import { eventEmitter } from "#lib/server/session.ts";

export const uploadAvatar = form(
  v.object({
    file: v.pipe(
    v.file(),
    v.mimeType(["image/jpeg", "image/png", "image/webp"], "bara bilder, tack"),
    v.maxSize(5 * 1024 * 1024, "max 5 MB"),
    ),
  }),
  async ({ file }) => {
    const user = await getUser();
    if (!user) redirect(303, "/login");

    const shrunk_file = await resize(file)
    const url = await upload(shrunk_file)
    const user_url = await db.orm.public.User.where({ id: user.id }).update({ avatarUrl: url })
  },
);
export const getSessions = query.live(async function* () {
    const user = await getUser();
    if (!user) redirect(303, "/login");

    yield await db.orm.public.Session.where({userid: user.id}).all()

    for await (const event of on(eventEmitter, "session")) {
      let session = await db.orm.public.Session.where({userid: user.id}).all()
      yield session;
    }
  });
export const deleteSession = form(
    v.object({
        id: v.string(),
    }),
    async({id})=>{
        const user = await getUser();
        if(!user)
            return error(401, "inte inloggad");

        const session = await db.orm.public.Session.where({id: id, userid: user.id}).first();
        if(!session)
          return{error:"ingen session hittad"};

        await db.orm.public.Session.where({id: id, userid: user.id}).delete();
        eventEmitter.emit("session");
    },
);