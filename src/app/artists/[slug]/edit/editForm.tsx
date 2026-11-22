"use client";

import { useState, useActionState } from "react";
import {
  updateSongList,
  type T_EditableArtist,
  type T_EditFormState,
} from "./submitAction";
import { Icon } from "@/app/_components/ui/icon";
import {
  Accordion,
  AccordionTrigger,
  AccordionContent,
  AccordionItem,
} from "@/app/_components/ui/accordion";
import { applicationSources } from "@/lib/game/song-sources";
import { Button } from "@/app/_components/ui/button";
import { Input } from "@/app/_components/ui/input";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/app/_components/ui/field";

const initialState: T_EditFormState = {
  message: "",
};

export function EditForm({ artist }: { artist: T_EditableArtist }) {
  const [state, formAction, pending] = useActionState(
    updateSongList,
    initialState,
  );

  const defaultAccordionValues = applicationSources
    .filter((src) => artist.songs[src.identifier]?.length > 0)
    .map((src) => src.identifier);

  // Adds an id to each song as a key - later additions just use the current time
  let itr = 0;
  const initState = Object.fromEntries(Object.entries(artist.songs).map(([src, songs]) => ([
    src,
    songs.map((song) => ({ ...song, id: itr++ }))
  ])));
  const [songs, setSongs] = useState(initState);

  // Using Fields from shadcn here for accessibility, but I don't really know how it works with useActionState,
  // so once that documentation is there I'll probably update this. Probably...
  return (
    <form action={formAction}>
      <Accordion
        type="multiple"
        defaultValue={defaultAccordionValues}
        className="w-full rounded-none gap-2 border-none"
      >
        {applicationSources.map((src) => (
          <AccordionItem key={src.identifier} value={src.identifier}>
            <AccordionTrigger className="flex items-center justify-between gap-4 bg-button px-4 py-2 text-2xl hover:text-foreground-secondary cursor-pointer">
              <Icon name={src.icon} className="size-6" />
              <h2>{src.name}</h2>
            </AccordionTrigger>
            <AccordionContent>
              <FieldSet>
                {songs[src.identifier]?.map((song) => (
                  <FieldGroup key={song.id}>
                    <Field>
                      <FieldLabel htmlFor="">Link</FieldLabel>
                      <span className="relative">
                        <Input
                          className="pl-8"
                          id={`${src.identifier}.link.${song.id}`}
                          name={`${src.identifier}.link`}
                          defaultValue={song.link}
                          placeholder="https://example.com/song"
                        />
                        <Icon
                          className="absolute top-1/2 -translate-y-1/2 left-2 hover:text-none hover:cursor-default size-5"
                          name="Globe"
                        />
                      </span>
                    </Field>
                    <div className="grid grid-cols-[2fr_1fr] gap-2">
                      <Field>
                        <FieldLabel htmlFor="">Title</FieldLabel>
                        <Input
                          id={`${src.identifier}.title.${song.id}`}
                          name={`${src.identifier}.title`}
                          defaultValue={song.answer}
                          placeholder="Song Title"
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="">Offset</FieldLabel>
                        <Input
                          id={`${src.identifier}.offset.${song.id}`}
                          name={`${src.identifier}.offset`}
                          defaultValue={song.offset ?? ""}
                          placeholder="0"
                        />
                      </Field>
                    </div>
                  </FieldGroup>
                ))}
              </FieldSet>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <Button
        type="submit"
        variant="alt"
        disabled={pending}
        className="w-full my-2"
      >
        {pending ? "Saving..." : "Save Changes"}
      </Button>
      <p aria-live="polite" className="text-center">
        {state?.message}
      </p>
    </form>
  );
}
