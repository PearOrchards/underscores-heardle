import Navbar from "@/app/_components/(navbar)/navbar";

import { db } from "@prisma/db";
import { getAuth } from "@/lib/who/auth-server";
import { headers } from "next/headers";
import { forbidden, notFound, unauthorized } from "next/navigation";
import { EditForm } from "./editForm";

export default async function EditArtistPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await db.orm.artists
    .where({ slug })
    .select(
      "colour",
      "displayName",
      "slug",
      "songs",
      "createdById",
    )
    .first();

  if (!artist) notFound();

  const session = await getAuth().api.getSession({
    headers: await headers(),
  });

  if (!session) unauthorized();
  if (session.user.id !== artist?.createdById) forbidden();

  return (
    <div className="flex flex-col jusitfy-between items-center min-h-screen">
      <Navbar
        display={artist.displayName}
        createdBy={artist.createdById}
        editMode={true}
      />
      <main className="mt-24 lg:mt-32 grid grid-cols-[2fr_1fr] gap-4 w-[95vw] lg:w-[80vw]">
        <div className="bg-background-secondary px-8 py-4 flex flex-col gap-4 h-full w-full">
          <h1 className="text-4xl font-bold text-center mb-2">song list</h1>
          <EditForm artist={artist} />
        </div>
        <div className="bg-background-secondary px-8 py-4 flex flex-col gap-4 h-full w-full">
          <h1 className="text-4xl font-bold text-center">actions</h1>
        </div>
      </main>
    </div>
  );
}
