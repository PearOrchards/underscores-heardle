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
  FieldSeparator,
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
  const initState = Object.fromEntries(
    Object.entries(artist.songs).map(([src, songs]) => [
      src,
      songs.map((song) => ({ ...song, id: itr++ })),
    ]),
  );
  const [songs, setSongs] = useState(initState);

  // Using Fields from shadcn here for accessibility, but I don't really know how it works with useActionState,
  // so once that documentation is there I'll probably update this. Probably...
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="bg-background-secondary px-8 py-4 flex flex-col gap-4 h-full w-full">
        <h1 className="text-4xl font-bold text-center mb-2">properties</h1>
        <FieldSet>
          <Input type="hidden" name="_id" value={artist._id} />
          <FieldGroup className="flex flex-row gap-2">
            <Field>
              <FieldLabel htmlFor="displayName">Display Name</FieldLabel>
              <Input
                name="displayName"
                id="displayName"
                defaultValue={artist.displayName}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="colour">Colour</FieldLabel>
              <Input id="colour" name="colour" defaultValue={artist.colour} />
            </Field>
          </FieldGroup>
          <Field>
            <FieldLabel htmlFor="slug">Slug</FieldLabel>
            <Input id="slug" name="slug" defaultValue={artist.slug} />
            <FieldLabel className="text-sm text-foreground-secondary">
              The unique identifier for this heardle, used in the URL. You should not
              change this unless absolutely necessary, as it will break existing links.
            </FieldLabel>
          </Field>
        </FieldSet>
      </div>
      <div className="bg-background-secondary px-8 py-4 flex flex-col gap-4 h-full w-full">
        <h1 className="text-4xl font-bold text-center mb-2">song list</h1>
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
                <span className="text-sm text-foreground-secondary">
                  {songs[src.identifier]?.length || 0}
                </span>
              </AccordionTrigger>
              <AccordionContent className="p-2 h-[60vh] overflow-y-auto">
                <FieldSet className="gap-0">
                  {songs[src.identifier]?.map((song, idx) => (
                    <FieldGroup key={song.id} className="content-auto">
                      <Field>
                        <FieldLabel
                          htmlFor={`${src.identifier}.link.${song.id}`}
                        >
                          Link
                        </FieldLabel>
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
                          <FieldLabel
                            htmlFor={`${src.identifier}.answer.${song.id}`}
                          >
                            Answer
                          </FieldLabel>
                          <Input
                            id={`${src.identifier}.answer.${song.id}`}
                            name={`${src.identifier}.answer`}
                            defaultValue={song.answer}
                            placeholder="Artist - Song Title"
                          />
                        </Field>
                        <Field>
                          <FieldLabel
                            htmlFor={`${src.identifier}.offset.${song.id}`}
                          >
                            Offset
                          </FieldLabel>
                          <Input
                            id={`${src.identifier}.offset.${song.id}`}
                            name={`${src.identifier}.offset`}
                            defaultValue={song.offset ?? ""}
                            placeholder="0"
                          />
                        </Field>
                      </div>
                      <div className="flex justify-end">
                        <Button
                          className="text-base"
                          type="button"
                          onClick={() => {
                            setSongs((prev) => ({
                              ...prev,
                              [src.identifier]: prev[src.identifier].filter(
                                (s) => s.id !== song.id,
                              ),
                            }));
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                      {idx < songs[src.identifier].length - 1 && (
                        <FieldSeparator />
                      )}
                    </FieldGroup>
                  ))}
                  <Button
                    type="button"
                    variant="alt"
                    className="w-full my-4 text-base"
                    onClick={() => {
                      setSongs((prev) => ({
                        ...prev,
                        [src.identifier]: [
                          ...(prev[src.identifier] || []),
                          { id: Date.now(), link: "", answer: "", offset: 0 },
                        ],
                      }));
                    }}
                  >
                    Add Song
                  </Button>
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
      </div>
    </form>
  );
}
