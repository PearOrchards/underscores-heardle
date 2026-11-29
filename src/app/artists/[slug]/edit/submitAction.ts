"use server";

import { z } from "zod";
import { db } from "@prisma/db";
import { headers } from "next/headers";
import { forbidden, unauthorized } from "next/navigation";
import { getAuth } from "@/lib/who/auth-server";
import { applicationSources } from "@/lib/game/song-sources";

const Z_SongList = z.array(z.object({
  answer: z.string().min(1, "Answer can't be empty - how are people supposed to guess otherwise?"),
  link: z.url("Must be a valid URL"),
  offset: z.preprocess(
    (val) => (val === "" || val === null || val === undefined) ? null : Number(val),
    z.number().nullable()
  ),
  id: z.string().optional(),
})).readonly()

const Z_EditableArtist = z.object({
  _id: z.string(),
  colour: z.string(),
  displayName: z.string(),
  slug: z.string(),
  songs: z.record(z.string(), Z_SongList),
  createdById: z.string().nullable(),
});
export type T_EditableArtist = z.infer<typeof Z_EditableArtist>;

export type T_EditFormState = {
  message: string;
  errors?: Partial<Record<keyof T_EditableArtist, string[]>>;
  success?: boolean;
};

function parseSongList(formData: FormData, source: string) {
  const answers = formData.getAll(`${source}.answer`);
  const links = formData.getAll(`${source}.link`);
  const offsets = formData.getAll(`${source}.offset`);

  const ans =  answers.map((answer, i) => ({
    answer: answer,
    link: links[i],
    offset: offsets[i],
  }));

  return ans;
}

export async function updateSongList(prevState: T_EditFormState, formData: FormData): Promise<T_EditFormState> {
  const session = await getAuth().api.getSession({
    headers: await headers(),
  });
  if (!session) unauthorized();

  const colour = formData.get("colour");
  const displayName = formData.get("displayName");
  const slug = formData.get("slug");
  const _id = formData.get("_id");

  const rawData = {
    _id,
    colour,
    displayName,
    slug,
    songs: Object.fromEntries(applicationSources.map((src) => [src.identifier, parseSongList(formData, src.identifier)])),
    createdById: session.user.id,
  }

  const validatedData = Z_EditableArtist.safeParse(rawData)
  if (!validatedData.success) {
    return {
      message: "Data sent was invalid",
      errors: validatedData.error.flatten().fieldErrors,
    }
  }

  const artist = await db.orm.artists.where({ _id: validatedData.data._id }).first();
  if (!artist) return { message: "Artist not found" };
  if (session.user.id !== artist.createdById) forbidden();



  return { message: "Saved" }
}
