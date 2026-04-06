"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm, useWatch, type FieldValues, type Path, type UseFormRegister } from "react-hook-form";
import { z } from "zod";
import {
  belongingCategorySuggestions,
  characterRoleSuggestions,
  diaryMoodSuggestions,
  diaryWeatherSuggestions,
  drStarterTemplates,
  famePlatformSuggestions,
  fameRoleSuggestions,
  fameVisibilitySuggestions,
  familyRelationSuggestions,
  getDrStarterTemplate,
  locationKindSuggestions,
  musicMoodSuggestions,
  relationshipSuggestions,
  schoolCourseSuggestions,
  scriptSectionStarterPresets,
  sceneMoodSuggestions,
  wardrobeOccasionSuggestions,
  wardrobeVibeSuggestions,
  walletCategorySuggestions,
} from "@/lib/presets";
import { defaultTraitProfile, describeTraitBalance, traitAxes } from "@/lib/traits";
import type {
  AssignmentStatus,
  Character,
  DiaryEntryType,
  EventCategory,
  FamilyMember,
  FameContact,
  Location,
  RelationshipType,
  Scene,
  SceneMode,
  SchoolCourse,
  ScriptSection,
  WalletTransactionType,
  Weekday,
} from "@/lib/types";

const diaryEntryTypes = [
  "personal",
  "memory",
  "dream",
  "reflection",
  "letter",
  "event-recap",
] as const satisfies readonly DiaryEntryType[];

const eventCategories = [
  "school",
  "personal",
  "relationship",
  "family",
  "travel",
  "fame",
  "holiday",
  "scripted",
] as const satisfies readonly EventCategory[];

const sceneModes = ["screenplay", "book", "dialogue"] as const satisfies readonly SceneMode[];

const relationshipTypes = [
  "romantic",
  "friend",
  "enemy",
  "mentor",
  "family",
  "ally",
  "rival",
] as const satisfies readonly RelationshipType[];

const walletTransactionTypes = ["income", "expense"] as const satisfies readonly WalletTransactionType[];

const weekdays = ["mon", "tue", "wed", "thu", "fri"] as const satisfies readonly Weekday[];

const assignmentStatuses = [
  "planned",
  "in-progress",
  "done",
] as const satisfies readonly AssignmentStatus[];

const diarySchema = z.object({
  title: z.string().min(2, "Add a title."),
  date: z.string().min(1, "Choose a date."),
  time: z.string().optional(),
  type: z.enum(diaryEntryTypes),
  mood: z.string().min(2, "Add a mood."),
  weather: z.string().optional(),
  body: z.string().min(12, "Write a little more so the memory has shape."),
  favorite: z.boolean(),
  characterIds: z.array(z.string()),
  locationId: z.string().optional(),
});

const eventSchema = z.object({
  title: z.string().min(2, "Add a title."),
  date: z.string().min(1, "Choose a date."),
  startTime: z.string().min(1, "Add a start time."),
  endTime: z.string().min(1, "Add an end time."),
  category: z.enum(eventCategories),
  description: z.string().min(8, "Add a short description."),
  notes: z.string().optional(),
  characterIds: z.array(z.string()),
  locationId: z.string().optional(),
});

const sceneSchema = z.object({
  title: z.string().min(2, "Add a scene title."),
  mode: z.enum(sceneModes),
  date: z.string().optional(),
  mood: z.string().min(2, "Set the tone."),
  scriptText: z.string().min(18, "Write enough for the scene to breathe."),
  outcome: z.string().optional(),
  notes: z.string().optional(),
  characterIds: z.array(z.string()),
  locationId: z.string().optional(),
});

const characterSchema = z.object({
  name: z.string().min(2, "Add a name."),
  role: z.string().min(2, "Add a role."),
  relationship: z.string().min(2, "Describe the relationship."),
  aesthetic: z.string().min(4, "Add a few visual cues."),
  description: z.string().min(12, "Describe who they are in this DR."),
  kindToCold: z.number().min(0).max(100),
  emotionalToLogical: z.number().min(0).max(100),
  confidentToInsecure: z.number().min(0).max(100),
});

const relationshipSchema = z
  .object({
    fromCharacterId: z.string().min(1, "Choose the first person."),
    toCharacterId: z.string().min(1, "Choose the second person."),
    type: z.enum(relationshipTypes),
    strength: z.number().min(0).max(100),
    note: z.string().optional(),
  })
  .refine((values) => values.fromCharacterId !== values.toCharacterId, {
    message: "Choose two different people.",
    path: ["toCharacterId"],
  });

const scriptSectionSchema = z.object({
  title: z.string().min(2, "Add a section title."),
  summary: z.string().min(8, "Add a more grounded summary."),
  bulletsText: z.string().min(4, "Add at least one bullet."),
});

const traitSchema = z.object({
  kindToCold: z.number().min(0).max(100),
  emotionalToLogical: z.number().min(0).max(100),
  confidentToInsecure: z.number().min(0).max(100),
});

const locationSchema = z.object({
  name: z.string().min(2, "Add a location name."),
  kind: z.string().min(2, "Add a location type."),
  description: z.string().min(12, "Describe how this place feels and functions."),
  parentId: z.string().optional(),
});

const goalSchema = z.object({
  title: z.string().min(2, "Add a goal title."),
  progress: z.number().min(0).max(100),
  targetDate: z.string().optional(),
  linkedSceneIds: z.array(z.string()),
});

const milestoneSchema = z.object({
  title: z.string().min(2, "Add a milestone title."),
  date: z.string().min(1, "Choose a date."),
  description: z.string().min(10, "Describe why this milestone matters."),
  locationId: z.string().optional(),
  linkedSceneIds: z.array(z.string()),
});

const wardrobeSchema = z.object({
  name: z.string().min(2, "Add an outfit name."),
  vibe: z.string().min(2, "Add a vibe tag."),
  occasion: z.string().min(2, "Add an occasion."),
  description: z.string().min(10, "Describe how the outfit feels or looks."),
  linkedSceneIds: z.array(z.string()),
});

const belongingSchema = z.object({
  name: z.string().min(2, "Add a belonging name."),
  category: z.string().min(2, "Add a category."),
  description: z.string().min(10, "Describe what makes this item matter."),
  locationId: z.string().optional(),
  linkedSceneIds: z.array(z.string()),
});

const walletTransactionSchema = z.object({
  title: z.string().min(2, "Add a transaction title."),
  date: z.string().min(1, "Choose a date."),
  amount: z.number().positive("Use a positive amount."),
  type: z.enum(walletTransactionTypes),
  category: z.string().min(2, "Add a category."),
  note: z.string().optional(),
});

const familyMemberSchema = z.object({
  name: z.string().min(2, "Add a family member name."),
  relation: z.string().min(2, "Add the relation."),
  branch: z.string().min(2, "Add a branch or family line."),
  note: z.string().min(10, "Add a little context for this person."),
  parentIds: z.array(z.string()),
  linkedCharacterId: z.string().optional(),
});

const schoolCourseSchema = z.object({
  name: z.string().min(2, "Add a course name."),
  teacher: z.string().min(2, "Add a teacher."),
  room: z.string().min(2, "Add a room."),
  summary: z.string().min(10, "Add a short summary."),
});

const schoolSessionSchema = z.object({
  courseId: z.string().min(1, "Choose a course."),
  weekday: z.enum(weekdays),
  startTime: z.string().min(1, "Add a start time."),
  endTime: z.string().min(1, "Add an end time."),
});

const schoolAssignmentSchema = z.object({
  courseId: z.string().min(1, "Choose a course."),
  title: z.string().min(2, "Add an assignment title."),
  dueDate: z.string().min(1, "Choose a due date."),
  status: z.enum(assignmentStatuses),
  note: z.string().optional(),
});

const schoolYearbookSchema = z.object({
  name: z.string().min(2, "Add a name."),
  title: z.string().min(4, "Add a yearbook title or superlative."),
  quote: z.string().min(6, "Add a short quote."),
  note: z.string().optional(),
  linkedCharacterId: z.string().optional(),
});

const schoolReportCardSchema = z.object({
  courseId: z.string().min(1, "Choose a course."),
  term: z.string().min(2, "Add a term."),
  grade: z.string().min(1, "Add a grade."),
  note: z.string().optional(),
});

const fameContactSchema = z.object({
  name: z.string().min(2, "Add a contact name."),
  role: z.string().min(2, "Add a role."),
  handle: z.string().min(2, "Add a handle."),
  note: z.string().min(8, "Add a short note."),
  linkedCharacterId: z.string().optional(),
});

const fameThreadSchema = z.object({
  contactId: z.string().optional(),
  title: z.string().min(2, "Add a thread title."),
  preview: z.string().min(10, "Write a message preview."),
  unread: z.boolean(),
});

const famePostSchema = z.object({
  platform: z.string().min(2, "Add a platform."),
  caption: z.string().min(10, "Write a short post or caption."),
  mood: z.string().min(2, "Add a mood."),
  date: z.string().min(1, "Choose a date."),
  visibility: z.string().min(2, "Describe who can see it."),
});

const musicTrackSchema = z.object({
  title: z.string().min(2, "Add a song title."),
  artist: z.string().min(2, "Add an artist."),
  album: z.string().optional(),
  mood: z.string().min(2, "Add a mood."),
  listenedOn: z.string().min(1, "Choose a date."),
  linkedSceneId: z.string().optional(),
  note: z.string().optional(),
});

const drSchema = z.object({
  templateId: z.string().optional(),
  includeStarterKit: z.boolean(),
  name: z.string().min(2, "Add a DR name."),
  summary: z.string().min(12, "Add a short summary."),
  note: z.string().min(2, "Add a status note."),
  quote: z.string().optional(),
  coverLabel: z.string().min(4, "Add an aesthetic cover label."),
  currentDate: z.string().min(1, "Choose the DR date."),
  background: z
    .string()
    .regex(/^#([0-9A-Fa-f]{6})$/, "Use a hex color like #f4efe3."),
  surface: z
    .string()
    .regex(/^#([0-9A-Fa-f]{6})$/, "Use a hex color like #f7f1e8."),
  accent: z
    .string()
    .regex(/^#([0-9A-Fa-f]{6})$/, "Use a hex color like #5c7457."),
  highlight: z
    .string()
    .regex(/^#([0-9A-Fa-f]{6})$/, "Use a hex color like #b58b56."),
});

const pinSchema = z
  .object({
    pin: z
      .string()
      .min(4, "Use at least 4 characters.")
      .max(32, "Keep it under 32 characters."),
    confirmPin: z.string().min(4, "Confirm the lock PIN."),
  })
  .refine((values) => values.pin === values.confirmPin, {
    message: "PINs need to match.",
    path: ["confirmPin"],
  });

export type DiaryFormValues = z.infer<typeof diarySchema>;
export type EventFormValues = z.infer<typeof eventSchema>;
export type SceneFormValues = z.infer<typeof sceneSchema>;
export type CharacterFormValues = z.infer<typeof characterSchema>;
export type RelationshipFormValues = z.infer<typeof relationshipSchema>;
export type ScriptSectionFormValues = z.infer<typeof scriptSectionSchema>;
export type TraitFormValues = z.infer<typeof traitSchema>;
export type LocationFormValues = z.infer<typeof locationSchema>;
export type GoalFormValues = z.infer<typeof goalSchema>;
export type MilestoneFormValues = z.infer<typeof milestoneSchema>;
export type WardrobeFormValues = z.infer<typeof wardrobeSchema>;
export type BelongingFormValues = z.infer<typeof belongingSchema>;
export type WalletTransactionFormValues = z.infer<typeof walletTransactionSchema>;
export type FamilyMemberFormValues = z.infer<typeof familyMemberSchema>;
export type SchoolCourseFormValues = z.infer<typeof schoolCourseSchema>;
export type SchoolSessionFormValues = z.infer<typeof schoolSessionSchema>;
export type SchoolAssignmentFormValues = z.infer<typeof schoolAssignmentSchema>;
export type SchoolYearbookFormValues = z.infer<typeof schoolYearbookSchema>;
export type SchoolReportCardFormValues = z.infer<typeof schoolReportCardSchema>;
export type FameContactFormValues = z.infer<typeof fameContactSchema>;
export type FameThreadFormValues = z.infer<typeof fameThreadSchema>;
export type FamePostFormValues = z.infer<typeof famePostSchema>;
export type MusicTrackFormValues = z.infer<typeof musicTrackSchema>;
export type DrFormValues = z.infer<typeof drSchema>;
export type PinFormValues = z.infer<typeof pinSchema>;

const fieldClass =
  "w-full rounded-[1.2rem] border border-stone-200/80 bg-white/85 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:bg-white";
const rangeClass =
  "w-full accent-stone-900";

const labelClass = "text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-stone-500";

function InlineError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="text-xs text-rose-700">{message}</p>;
}

function SuggestionPills({
  onPick,
  suggestions,
}: {
  onPick: (value: string) => void;
  suggestions: string[];
}) {
  if (!suggestions.length) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          className="rounded-full border border-stone-200/80 bg-white/72 px-3 py-2 text-xs text-stone-600 transition hover:bg-white"
          onClick={() => onPick(suggestion)}
          type="button"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}

function PaletteSwatch({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <div className="rounded-[1rem] border border-stone-200/80 bg-white/72 p-3">
      <div
        className="h-10 rounded-[0.8rem] border border-black/5"
        style={{ backgroundColor: color }}
      />
      <p className="mt-2 text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">{label}</p>
      <p className="mt-1 text-xs text-stone-700">{color}</p>
    </div>
  );
}

function ComposerActions({
  cancelLabel = "Cancel",
  onCancel,
  submitLabel,
  submittingLabel,
  submitting,
}: {
  cancelLabel?: string;
  onCancel?: () => void;
  submitLabel: string;
  submittingLabel: string;
  submitting: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {onCancel ? (
        <button
          className="w-full rounded-full border border-stone-200/80 bg-white/70 px-5 py-3 text-sm font-medium text-stone-700 transition hover:bg-white sm:w-auto sm:min-w-32"
          onClick={onCancel}
          type="button"
        >
          {cancelLabel}
        </button>
      ) : null}
      <button
        className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={submitting}
        type="submit"
      >
        {submitting ? submittingLabel : submitLabel}
      </button>
    </div>
  );
}

function TraitSliderField<T extends FieldValues>({
  label,
  leftLabel,
  name,
  register,
  rightLabel,
  value,
}: {
  label: string;
  leftLabel: string;
  name: Path<T>;
  register: UseFormRegister<T>;
  rightLabel: string;
  value: number;
}) {
  return (
    <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className={labelClass}>{label}</p>
          <p className="mt-2 text-sm text-stone-500">
            {leftLabel} to {rightLabel}
          </p>
        </div>
        <span className="rounded-full border border-stone-200/80 bg-stone-100 px-3 py-1 text-xs text-stone-600">
          {describeTraitBalance(value, leftLabel, rightLabel)}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-xs uppercase tracking-[0.22em] text-stone-500">{leftLabel}</span>
        <input
          className={rangeClass}
          max={100}
          min={0}
          step={1}
          type="range"
          {...register(name, { valueAsNumber: true })}
        />
        <span className="text-xs uppercase tracking-[0.22em] text-stone-500">{rightLabel}</span>
      </div>

      <div className="mt-3 text-center text-xs uppercase tracking-[0.24em] text-stone-400">{value}/100</div>
    </div>
  );
}

function TraitFields<T extends TraitFormValues>({
  register,
  values,
}: {
  register: UseFormRegister<T>;
  values: TraitFormValues;
}) {
  return (
    <div className="space-y-4">
      {traitAxes.map((axis) => (
        <TraitSliderField
          key={axis.key}
          label={axis.label}
          leftLabel={axis.leftLabel}
          name={axis.key as Path<T>}
          register={register}
          rightLabel={axis.rightLabel}
          value={values[axis.key]}
        />
      ))}
    </div>
  );
}

function LinkChooser<T extends FieldValues>({
  characterOptions,
  locationOptions,
  register,
}: {
  characterOptions: Pick<Character, "id" | "name">[];
  locationOptions: Pick<Location, "id" | "name">[];
  register: UseFormRegister<T>;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <span className={labelClass}>Linked characters</span>
        <div className="flex flex-wrap gap-2">
          {characterOptions.map((character) => (
            <label
              key={character.id}
              className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-sm text-stone-700"
            >
              <input
                className="size-4 accent-stone-700"
                type="checkbox"
                value={character.id}
                {...register("characterIds" as Path<T>)}
              />
              {character.name}
            </label>
          ))}
        </div>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Linked location</span>
        <select className={fieldClass} {...register("locationId" as Path<T>)}>
          <option value="">No location linked</option>
          {locationOptions.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function DiaryComposer({
  defaultDate,
  characterOptions,
  initialValues,
  locationOptions,
  onCancel,
  onSubmit,
  submitLabel = "Save diary entry",
}: {
  defaultDate: string;
  characterOptions: Pick<Character, "id" | "name">[];
  initialValues?: DiaryFormValues;
  locationOptions: Pick<Location, "id" | "name">[];
  onCancel?: () => void;
  onSubmit: (values: DiaryFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (date: string): DiaryFormValues => ({
    title: "",
    date,
    time: "",
    type: "personal",
    mood: "",
    weather: "",
    body: "",
    favorite: false,
    characterIds: [],
    locationId: "",
  });
  const form = useForm<DiaryFormValues>({
    resolver: zodResolver(diarySchema),
    defaultValues: initialValues ?? createDefaults(defaultDate),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults(defaultDate));
  }, [defaultDate, form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(values.date),
            type: values.type,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Title</span>
          <input className={fieldClass} placeholder="What happened today?" {...form.register("title")} />
          <InlineError message={form.formState.errors.title?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Mood</span>
          <input className={fieldClass} placeholder="Grounded, tender, electric..." {...form.register("mood")} />
          <SuggestionPills onPick={(value) => form.setValue("mood", value, { shouldDirty: true })} suggestions={diaryMoodSuggestions} />
          <InlineError message={form.formState.errors.mood?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2">
          <span className={labelClass}>Date</span>
          <input className={fieldClass} type="date" {...form.register("date")} />
          <InlineError message={form.formState.errors.date?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Time</span>
          <input className={fieldClass} type="time" {...form.register("time")} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Type</span>
          <select className={fieldClass} {...form.register("type")}>
            {diaryEntryTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Weather / Atmosphere</span>
        <input className={fieldClass} placeholder="Rain on the windows, snow, late sun..." {...form.register("weather")} />
        <SuggestionPills
          onPick={(value) => form.setValue("weather", value, { shouldDirty: true })}
          suggestions={diaryWeatherSuggestions}
        />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Entry</span>
        <textarea
          className={`${fieldClass} min-h-36 resize-y`}
          placeholder="Write the feeling of the day, not just the facts."
          {...form.register("body")}
        />
        <InlineError message={form.formState.errors.body?.message} />
      </label>

      <label className="flex items-center gap-3 rounded-[1.1rem] border border-stone-200/80 bg-white/70 px-4 py-3 text-sm text-stone-700">
        <input className="size-4 accent-stone-700" type="checkbox" {...form.register("favorite")} />
        Favorite this memory
      </label>

      <LinkChooser
        characterOptions={characterOptions}
        locationOptions={locationOptions}
        register={form.register}
      />

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving entry..."
      />
    </form>
  );
}

export function EventComposer({
  defaultDate,
  characterOptions,
  initialValues,
  locationOptions,
  onCancel,
  onSubmit,
  submitLabel = "Add calendar event",
}: {
  defaultDate: string;
  characterOptions: Pick<Character, "id" | "name">[];
  initialValues?: EventFormValues;
  locationOptions: Pick<Location, "id" | "name">[];
  onCancel?: () => void;
  onSubmit: (values: EventFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (date: string): EventFormValues => ({
    title: "",
    date,
    startTime: "09:00",
    endTime: "10:00",
    category: "personal",
    description: "",
    notes: "",
    characterIds: [],
    locationId: "",
  });
  const form = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: initialValues ?? createDefaults(defaultDate),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults(defaultDate));
  }, [defaultDate, form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(values.date),
            category: values.category,
            startTime: values.startTime,
            endTime: values.endTime,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Event title</span>
        <input className={fieldClass} placeholder="Yule Ball planning" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-4">
        <label className="space-y-2 sm:col-span-2">
          <span className={labelClass}>Date</span>
          <input className={fieldClass} type="date" {...form.register("date")} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Start</span>
          <input className={fieldClass} type="time" {...form.register("startTime")} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>End</span>
          <input className={fieldClass} type="time" {...form.register("endTime")} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Category</span>
        <select className={fieldClass} {...form.register("category")}>
          {eventCategories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Description</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="Why this moment matters in the DR."
          {...form.register("description")}
        />
        <InlineError message={form.formState.errors.description?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Notes</span>
        <textarea
          className={`${fieldClass} min-h-24 resize-y`}
          placeholder="Optional reminders, outfit notes, linked scene ideas..."
          {...form.register("notes")}
        />
      </label>

      <LinkChooser
        characterOptions={characterOptions}
        locationOptions={locationOptions}
        register={form.register}
      />

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving event..."
      />
    </form>
  );
}

export function SceneComposer({
  characterOptions,
  initialValues,
  locationOptions,
  onCancel,
  onSubmit,
  submitLabel = "Save scene draft",
}: {
  characterOptions: Pick<Character, "id" | "name">[];
  initialValues?: SceneFormValues;
  locationOptions: Pick<Location, "id" | "name">[];
  onCancel?: () => void;
  onSubmit: (values: SceneFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): SceneFormValues => ({
    title: "",
    mode: "screenplay",
    date: "",
    mood: "",
    scriptText: "",
    outcome: "",
    notes: "",
    characterIds: [],
    locationId: "",
  });
  const form = useForm<SceneFormValues>({
    resolver: zodResolver(sceneSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            mode: values.mode,
            date: values.date,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Scene title</span>
          <input className={fieldClass} placeholder="First Potions Class" {...form.register("title")} />
          <InlineError message={form.formState.errors.title?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Mode</span>
          <select className={fieldClass} {...form.register("mode")}>
            {sceneModes.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Date in DR</span>
          <input className={fieldClass} type="date" {...form.register("date")} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Mood / Tone</span>
          <input className={fieldClass} placeholder="Tense, luminous, slow-burn..." {...form.register("mood")} />
          <SuggestionPills onPick={(value) => form.setValue("mood", value, { shouldDirty: true })} suggestions={sceneMoodSuggestions} />
          <InlineError message={form.formState.errors.mood?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Scene body</span>
        <textarea
          className={`${fieldClass} min-h-44 resize-y font-mono text-[13px] leading-6`}
          placeholder="INT. POTIONS CLASSROOM - MORNING&#10;Steam curls around the brass lamps.&#10;&#10;DRACO: You are late."
          {...form.register("scriptText")}
        />
        <InlineError message={form.formState.errors.scriptText?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Outcome</span>
        <input className={fieldClass} placeholder="What changes because of this scene?" {...form.register("outcome")} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Notes</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} placeholder="Pacing, wardrobe, eye contact, callbacks..." {...form.register("notes")} />
      </label>

      <LinkChooser
        characterOptions={characterOptions}
        locationOptions={locationOptions}
        register={form.register}
      />

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving scene..."
      />
    </form>
  );
}

export function CharacterComposer({
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add character",
}: {
  initialValues?: CharacterFormValues;
  onCancel?: () => void;
  onSubmit: (values: CharacterFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): CharacterFormValues => ({
    name: "",
    role: "",
    relationship: "",
    aesthetic: "",
    description: "",
    ...defaultTraitProfile(),
  });
  const form = useForm<CharacterFormValues>({
    resolver: zodResolver(characterSchema),
    defaultValues: initialValues ?? createDefaults(),
  });
  const [kindToCold, emotionalToLogical, confidentToInsecure] = useWatch({
    control: form.control,
    name: ["kindToCold", "emotionalToLogical", "confidentToInsecure"],
  });
  const watchedTraits: TraitFormValues = {
    kindToCold: kindToCold ?? 50,
    emotionalToLogical: emotionalToLogical ?? 50,
    confidentToInsecure: confidentToInsecure ?? 50,
  };

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults());
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Name</span>
          <input className={fieldClass} placeholder="Draco Malfoy" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Role</span>
          <input className={fieldClass} placeholder="Complicated ally" {...form.register("role")} />
          <SuggestionPills onPick={(value) => form.setValue("role", value, { shouldDirty: true })} suggestions={characterRoleSuggestions} />
          <InlineError message={form.formState.errors.role?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Relationship to you</span>
          <input className={fieldClass} placeholder="Tense affection" {...form.register("relationship")} />
          <SuggestionPills
            onPick={(value) => form.setValue("relationship", value, { shouldDirty: true })}
            suggestions={relationshipSuggestions}
          />
          <InlineError message={form.formState.errors.relationship?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Aesthetic cues</span>
          <input className={fieldClass} placeholder="Silver rings, green ties..." {...form.register("aesthetic")} />
          <InlineError message={form.formState.errors.aesthetic?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Description</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="Who they are, how they feel in scenes, what kind of gravity they bring."
          {...form.register("description")}
        />
        <InlineError message={form.formState.errors.description?.message} />
      </label>

      <div>
        <p className={labelClass}>Traits system</p>
        <h4 className="mt-2 text-2xl font-medium text-stone-900">Shape how this person feels in the world</h4>
        <p className="mt-2 text-sm leading-7 text-stone-600">
          Use the sliders to place them between softness and distance, feeling and logic, confidence and insecurity.
        </p>
      </div>

      <TraitFields register={form.register} values={watchedTraits} />

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving character..."
      />
    </form>
  );
}

export function RelationshipComposer({
  characterOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add relationship",
}: {
  characterOptions: Pick<Character, "id" | "name">[];
  initialValues?: RelationshipFormValues;
  onCancel?: () => void;
  onSubmit: (values: RelationshipFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): RelationshipFormValues => ({
    fromCharacterId: "",
    toCharacterId: "",
    type: "friend",
    strength: 50,
    note: "",
  });
  const form = useForm<RelationshipFormValues>({
    resolver: zodResolver(relationshipSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            type: values.type,
            strength: 50,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Person A</span>
          <select className={fieldClass} {...form.register("fromCharacterId")}>
            <option value="">Choose a character</option>
            {characterOptions.map((character) => (
              <option key={character.id} value={character.id}>
                {character.name}
              </option>
            ))}
          </select>
          <InlineError message={form.formState.errors.fromCharacterId?.message} />
        </label>

        <label className="space-y-2">
          <span className={labelClass}>Person B</span>
          <select className={fieldClass} {...form.register("toCharacterId")}>
            <option value="">Choose a character</option>
            {characterOptions.map((character) => (
              <option key={character.id} value={character.id}>
                {character.name}
              </option>
            ))}
          </select>
          <InlineError message={form.formState.errors.toCharacterId?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
        <label className="space-y-2">
          <span className={labelClass}>Type</span>
          <select className={fieldClass} {...form.register("type")}>
            {relationshipTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className={labelClass}>Strength</span>
          <input
            className={fieldClass}
            max={100}
            min={0}
            type="number"
            {...form.register("strength", { valueAsNumber: true })}
          />
          <InlineError message={form.formState.errors.strength?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea
          className={`${fieldClass} min-h-24 resize-y`}
          placeholder="What is the emotional dynamic or narrative use of this relationship?"
          {...form.register("note")}
        />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving relationship..."
      />
    </form>
  );
}

export function ScriptSectionEditor({
  section,
  onCancel,
  onSubmit,
  submitLabel = "Save script section",
}: {
  section?: Pick<ScriptSection, "id" | "title" | "summary" | "bullets">;
  onCancel?: () => void;
  onSubmit: (values: ScriptSectionFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): ScriptSectionFormValues => ({
    title: section?.title ?? "",
    summary: section?.summary ?? "",
    bulletsText: section?.bullets.join("\n") ?? "",
  });
  const form = useForm<ScriptSectionFormValues>({
    resolver: zodResolver(scriptSectionSchema),
    defaultValues: createDefaults(),
  });

  useEffect(() => {
    form.reset({
      title: section?.title ?? "",
      summary: section?.summary ?? "",
      bulletsText: section?.bullets.join("\n") ?? "",
    });
  }, [form, section]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!section) {
          form.reset(createDefaults());
        }
      })}
    >
      <div>
        <p className={labelClass}>{section ? section.title : "New script section"}</p>
        <h4 className="mt-2 text-2xl font-medium text-stone-900">
          {section ? "Shape this section intentionally" : "Create another anchor"}
        </h4>
      </div>

      {!section ? (
        <div className="space-y-3 rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
          <div>
            <p className={labelClass}>Preinstalled section ideas</p>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              Start from a structured anchor if you do not want to build this section from nothing.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {scriptSectionStarterPresets.map((preset) => (
              <button
                key={preset.id}
                className="rounded-[1.2rem] border border-stone-200/80 bg-white/75 p-4 text-left transition hover:bg-white"
                onClick={() => {
                  form.setValue("title", preset.title, { shouldDirty: true });
                  form.setValue("summary", preset.summary, { shouldDirty: true });
                  form.setValue("bulletsText", preset.bullets.join("\n"), { shouldDirty: true });
                }}
                type="button"
              >
                <p className="font-medium text-stone-900">{preset.title}</p>
                <p className="mt-2 text-sm leading-6 text-stone-600">{preset.summary}</p>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <label className="space-y-2">
        <span className={labelClass}>Title</span>
        <input className={fieldClass} placeholder="Abilities, habits, rituals..." {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Summary</span>
        <textarea className={`${fieldClass} min-h-28 resize-y`} {...form.register("summary")} />
        <InlineError message={form.formState.errors.summary?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Bullets</span>
        <textarea
          className={`${fieldClass} min-h-36 resize-y`}
          placeholder="One detail per line"
          {...form.register("bulletsText")}
        />
        <InlineError message={form.formState.errors.bulletsText?.message} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving section..."
      />
    </form>
  );
}

export function TraitComposer({
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Save traits",
}: {
  initialValues?: TraitFormValues;
  onCancel?: () => void;
  onSubmit: (values: TraitFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): TraitFormValues => defaultTraitProfile();
  const form = useForm<TraitFormValues>({
    resolver: zodResolver(traitSchema),
    defaultValues: initialValues ?? createDefaults(),
  });
  const [kindToCold, emotionalToLogical, confidentToInsecure] = useWatch({
    control: form.control,
    name: ["kindToCold", "emotionalToLogical", "confidentToInsecure"],
  });
  const watchedTraits: TraitFormValues = {
    kindToCold: kindToCold ?? 50,
    emotionalToLogical: emotionalToLogical ?? 50,
    confidentToInsecure: confidentToInsecure ?? 50,
  };

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
      })}
    >
      <div>
        <p className={labelClass}>Traits system</p>
        <h4 className="mt-2 text-2xl font-medium text-stone-900">Place the emotional balance</h4>
        <p className="mt-2 text-sm leading-7 text-stone-600">
          These sliders describe how the person at the center of the DR tends to move through scenes and pressure.
        </p>
      </div>

      <TraitFields register={form.register} values={watchedTraits} />

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving traits..."
      />
    </form>
  );
}

export function LocationComposer({
  initialValues,
  locationOptions,
  onCancel,
  onSubmit,
  submitLabel = "Add location",
}: {
  initialValues?: LocationFormValues;
  locationOptions: Pick<Location, "id" | "name">[];
  onCancel?: () => void;
  onSubmit: (values: LocationFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): LocationFormValues => ({
    name: "",
    kind: "",
    description: "",
    parentId: "",
  });
  const form = useForm<LocationFormValues>({
    resolver: zodResolver(locationSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            parentId: values.parentId,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Location name</span>
          <input className={fieldClass} placeholder="Astronomy Tower" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>

        <label className="space-y-2">
          <span className={labelClass}>Kind</span>
          <input className={fieldClass} placeholder="School, room, event, city..." {...form.register("kind")} />
          <SuggestionPills onPick={(value) => form.setValue("kind", value, { shouldDirty: true })} suggestions={locationKindSuggestions} />
          <InlineError message={form.formState.errors.kind?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Parent location</span>
        <select className={fieldClass} {...form.register("parentId")}>
          <option value="">Top-level place</option>
          {locationOptions.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Description</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="How the place looks, feels, and what kind of scenes belong there."
          {...form.register("description")}
        />
        <InlineError message={form.formState.errors.description?.message} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving location..."
      />
    </form>
  );
}

export function GoalComposer({
  initialValues,
  onCancel,
  sceneOptions,
  onSubmit,
  submitLabel = "Add goal",
}: {
  initialValues?: GoalFormValues;
  onCancel?: () => void;
  sceneOptions: Pick<Scene, "id" | "title">[];
  onSubmit: (values: GoalFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): GoalFormValues => ({
    title: "",
    progress: 0,
    targetDate: "",
    linkedSceneIds: [],
  });
  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            targetDate: values.targetDate,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Goal title</span>
        <input className={fieldClass} placeholder="Finish the winter arc" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
        <label className="space-y-2">
          <span className={labelClass}>Progress</span>
          <input
            className={fieldClass}
            max={100}
            min={0}
            type="number"
            {...form.register("progress", { valueAsNumber: true })}
          />
          <InlineError message={form.formState.errors.progress?.message} />
        </label>

        <label className="space-y-2">
          <span className={labelClass}>Target date</span>
          <input className={fieldClass} type="date" {...form.register("targetDate")} />
        </label>
      </div>

      <div className="space-y-2">
        <span className={labelClass}>Linked scenes</span>
        <div className="flex flex-wrap gap-2">
          {sceneOptions.map((scene) => (
            <label
              key={scene.id}
              className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-sm text-stone-700"
            >
              <input
                className="size-4 accent-stone-700"
                type="checkbox"
                value={scene.id}
                {...form.register("linkedSceneIds")}
              />
              {scene.title}
            </label>
          ))}
        </div>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving goal..."
      />
    </form>
  );
}

export function TimelineMilestoneComposer({
  initialValues,
  locationOptions,
  onCancel,
  sceneOptions,
  onSubmit,
  submitLabel = "Add milestone",
}: {
  initialValues?: MilestoneFormValues;
  locationOptions: Pick<Location, "id" | "name">[];
  onCancel?: () => void;
  sceneOptions: Pick<Scene, "id" | "title">[];
  onSubmit: (values: MilestoneFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): MilestoneFormValues => ({
    title: "",
    date: "",
    description: "",
    locationId: "",
    linkedSceneIds: [],
  });
  const form = useForm<MilestoneFormValues>({
    resolver: zodResolver(milestoneSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            date: values.date,
            locationId: values.locationId,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Milestone title</span>
        <input className={fieldClass} placeholder="Trust starts to feel stable" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Date</span>
        <input className={fieldClass} type="date" {...form.register("date")} />
        <InlineError message={form.formState.errors.date?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Location</span>
        <select className={fieldClass} {...form.register("locationId")}>
          <option value="">No location linked</option>
          {locationOptions.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Why it matters</span>
        <textarea className={`${fieldClass} min-h-28 resize-y`} {...form.register("description")} />
        <InlineError message={form.formState.errors.description?.message} />
      </label>

      <div className="space-y-2">
        <span className={labelClass}>Linked scenes</span>
        <div className="flex flex-wrap gap-2">
          {sceneOptions.map((scene) => (
            <label
              key={scene.id}
              className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-sm text-stone-700"
            >
              <input
                className="size-4 accent-stone-700"
                type="checkbox"
                value={scene.id}
                {...form.register("linkedSceneIds")}
              />
              {scene.title}
            </label>
          ))}
        </div>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving milestone..."
      />
    </form>
  );
}

export function WardrobeComposer({
  initialValues,
  onCancel,
  sceneOptions,
  onSubmit,
  submitLabel = "Add wardrobe item",
}: {
  initialValues?: WardrobeFormValues;
  onCancel?: () => void;
  sceneOptions: Pick<Scene, "id" | "title">[];
  onSubmit: (values: WardrobeFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): WardrobeFormValues => ({
    name: "",
    vibe: "",
    occasion: "",
    description: "",
    linkedSceneIds: [],
  });
  const form = useForm<WardrobeFormValues>({
    resolver: zodResolver(wardrobeSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults());
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Look name</span>
          <input className={fieldClass} placeholder="Yule Ball Look" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Vibe</span>
          <input className={fieldClass} placeholder="Winter glamour" {...form.register("vibe")} />
          <SuggestionPills onPick={(value) => form.setValue("vibe", value, { shouldDirty: true })} suggestions={wardrobeVibeSuggestions} />
          <InlineError message={form.formState.errors.vibe?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Occasion</span>
        <input className={fieldClass} placeholder="Formal event, class day..." {...form.register("occasion")} />
        <SuggestionPills
          onPick={(value) => form.setValue("occasion", value, { shouldDirty: true })}
          suggestions={wardrobeOccasionSuggestions}
        />
        <InlineError message={form.formState.errors.occasion?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Description</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="Textures, silhouette, color mood, and why it matters."
          {...form.register("description")}
        />
        <InlineError message={form.formState.errors.description?.message} />
      </label>

      <div className="space-y-2">
        <span className={labelClass}>Linked scenes</span>
        <div className="flex flex-wrap gap-2">
          {sceneOptions.map((scene) => (
            <label
              key={scene.id}
              className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-sm text-stone-700"
            >
              <input
                className="size-4 accent-stone-700"
                type="checkbox"
                value={scene.id}
                {...form.register("linkedSceneIds")}
              />
              {scene.title}
            </label>
          ))}
        </div>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving wardrobe item..."
      />
    </form>
  );
}

export function BelongingComposer({
  initialValues,
  locationOptions,
  onCancel,
  sceneOptions,
  onSubmit,
  submitLabel = "Add belonging",
}: {
  initialValues?: BelongingFormValues;
  locationOptions: Pick<Location, "id" | "name">[];
  onCancel?: () => void;
  sceneOptions: Pick<Scene, "id" | "title">[];
  onSubmit: (values: BelongingFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): BelongingFormValues => ({
    name: "",
    category: "",
    description: "",
    locationId: "",
    linkedSceneIds: [],
  });
  const form = useForm<BelongingFormValues>({
    resolver: zodResolver(belongingSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            locationId: values.locationId,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Item name</span>
          <input className={fieldClass} placeholder="Annotated potions notebook" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Category</span>
          <input className={fieldClass} placeholder="Study, magic, storage..." {...form.register("category")} />
          <SuggestionPills
            onPick={(value) => form.setValue("category", value, { shouldDirty: true })}
            suggestions={belongingCategorySuggestions}
          />
          <InlineError message={form.formState.errors.category?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Current location</span>
        <select className={fieldClass} {...form.register("locationId")}>
          <option value="">No location linked</option>
          {locationOptions.map((location) => (
            <option key={location.id} value={location.id}>
              {location.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Description</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="What it is, why it matters, and what kind of life it implies."
          {...form.register("description")}
        />
        <InlineError message={form.formState.errors.description?.message} />
      </label>

      <div className="space-y-2">
        <span className={labelClass}>Linked scenes</span>
        <div className="flex flex-wrap gap-2">
          {sceneOptions.map((scene) => (
            <label
              key={scene.id}
              className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-sm text-stone-700"
            >
              <input
                className="size-4 accent-stone-700"
                type="checkbox"
                value={scene.id}
                {...form.register("linkedSceneIds")}
              />
              {scene.title}
            </label>
          ))}
        </div>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving belonging..."
      />
    </form>
  );
}

export function WalletTransactionComposer({
  defaultDate,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add wallet transaction",
}: {
  defaultDate: string;
  initialValues?: WalletTransactionFormValues;
  onCancel?: () => void;
  onSubmit: (values: WalletTransactionFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (date: string): WalletTransactionFormValues => ({
    title: "",
    date,
    amount: 0,
    type: "expense",
    category: "",
    note: "",
  });
  const form = useForm<WalletTransactionFormValues>({
    resolver: zodResolver(walletTransactionSchema),
    defaultValues: initialValues ?? createDefaults(defaultDate),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults(defaultDate));
  }, [defaultDate, form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(values.date),
            type: values.type,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Transaction title</span>
        <input className={fieldClass} placeholder="Dress robe tailoring" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2">
          <span className={labelClass}>Date</span>
          <input className={fieldClass} type="date" {...form.register("date")} />
          <InlineError message={form.formState.errors.date?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Amount</span>
          <input
            className={fieldClass}
            min={0}
            step="0.01"
            type="number"
            {...form.register("amount", { valueAsNumber: true })}
          />
          <InlineError message={form.formState.errors.amount?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Type</span>
          <select className={fieldClass} {...form.register("type")}>
            {walletTransactionTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Category</span>
        <input className={fieldClass} placeholder="Wardrobe, school, allowance..." {...form.register("category")} />
        <SuggestionPills
          onPick={(value) => form.setValue("category", value, { shouldDirty: true })}
          suggestions={walletCategorySuggestions}
        />
        <InlineError message={form.formState.errors.category?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} {...form.register("note")} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving transaction..."
      />
    </form>
  );
}

export function FamilyMemberComposer({
  characterOptions,
  familyOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add family member",
}: {
  characterOptions: Pick<Character, "id" | "name">[];
  familyOptions: Pick<FamilyMember, "id" | "name" | "relation">[];
  initialValues?: FamilyMemberFormValues;
  onCancel?: () => void;
  onSubmit: (values: FamilyMemberFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): FamilyMemberFormValues => ({
    name: "",
    relation: "",
    branch: "",
    note: "",
    parentIds: [],
    linkedCharacterId: "",
  });
  const form = useForm<FamilyMemberFormValues>({
    resolver: zodResolver(familyMemberSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            branch: values.branch,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Name</span>
          <input className={fieldClass} placeholder="Mara Rowan" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Relation</span>
          <input className={fieldClass} placeholder="Mother, brother, aunt..." {...form.register("relation")} />
          <SuggestionPills
            onPick={(value) => form.setValue("relation", value, { shouldDirty: true })}
            suggestions={familyRelationSuggestions}
          />
          <InlineError message={form.formState.errors.relation?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Family branch</span>
          <input className={fieldClass} placeholder="Rowan line" {...form.register("branch")} />
          <InlineError message={form.formState.errors.branch?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Linked character</span>
          <select className={fieldClass} {...form.register("linkedCharacterId")}>
            <option value="">No character profile linked</option>
            {characterOptions.map((character) => (
              <option key={character.id} value={character.id}>
                {character.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="What role do they play in the emotional logic of the DR?"
          {...form.register("note")}
        />
        <InlineError message={form.formState.errors.note?.message} />
      </label>

      <div className="space-y-2">
        <span className={labelClass}>Parents / guardians</span>
        <div className="flex flex-wrap gap-2">
          {familyOptions.map((member) => (
            <label
              key={member.id}
              className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-sm text-stone-700"
            >
              <input
                className="size-4 accent-stone-700"
                type="checkbox"
                value={member.id}
                {...form.register("parentIds")}
              />
              {member.name} ({member.relation})
            </label>
          ))}
        </div>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving family member..."
      />
    </form>
  );
}

export function SchoolCourseComposer({
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add course",
}: {
  initialValues?: SchoolCourseFormValues;
  onCancel?: () => void;
  onSubmit: (values: SchoolCourseFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): SchoolCourseFormValues => ({
    name: "",
    teacher: "",
    room: "",
    summary: "",
  });
  const form = useForm<SchoolCourseFormValues>({
    resolver: zodResolver(schoolCourseSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults());
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Course</span>
          <input className={fieldClass} placeholder="Potions" {...form.register("name")} />
          <SuggestionPills onPick={(value) => form.setValue("name", value, { shouldDirty: true })} suggestions={schoolCourseSuggestions} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Teacher</span>
          <input className={fieldClass} placeholder="Severus Snape" {...form.register("teacher")} />
          <InlineError message={form.formState.errors.teacher?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Room</span>
        <input className={fieldClass} placeholder="Dungeon Classroom" {...form.register("room")} />
        <InlineError message={form.formState.errors.room?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Summary</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} {...form.register("summary")} />
        <InlineError message={form.formState.errors.summary?.message} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving course..."
      />
    </form>
  );
}

export function SchoolSessionComposer({
  courseOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add timetable block",
}: {
  courseOptions: Pick<SchoolCourse, "id" | "name">[];
  initialValues?: SchoolSessionFormValues;
  onCancel?: () => void;
  onSubmit: (values: SchoolSessionFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): SchoolSessionFormValues => ({
    courseId: "",
    weekday: "mon",
    startTime: "09:00",
    endTime: "10:00",
  });
  const form = useForm<SchoolSessionFormValues>({
    resolver: zodResolver(schoolSessionSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            weekday: values.weekday,
            startTime: values.startTime,
            endTime: values.endTime,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Course</span>
        <select className={fieldClass} {...form.register("courseId")}>
          <option value="">Choose a course</option>
          {courseOptions.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
        <InlineError message={form.formState.errors.courseId?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-2">
          <span className={labelClass}>Day</span>
          <select className={fieldClass} {...form.register("weekday")}>
            {weekdays.map((weekday) => (
              <option key={weekday} value={weekday}>
                {weekday}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Start</span>
          <input className={fieldClass} type="time" {...form.register("startTime")} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>End</span>
          <input className={fieldClass} type="time" {...form.register("endTime")} />
        </label>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving session..."
      />
    </form>
  );
}

export function SchoolAssignmentComposer({
  courseOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add assignment",
}: {
  courseOptions: Pick<SchoolCourse, "id" | "name">[];
  initialValues?: SchoolAssignmentFormValues;
  onCancel?: () => void;
  onSubmit: (values: SchoolAssignmentFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): SchoolAssignmentFormValues => ({
    courseId: "",
    title: "",
    dueDate: "",
    status: "planned",
    note: "",
  });
  const form = useForm<SchoolAssignmentFormValues>({
    resolver: zodResolver(schoolAssignmentSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            dueDate: values.dueDate,
            status: values.status,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Course</span>
        <select className={fieldClass} {...form.register("courseId")}>
          <option value="">Choose a course</option>
          {courseOptions.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
        <InlineError message={form.formState.errors.courseId?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Assignment</span>
        <input className={fieldClass} placeholder="Antidote comparison essay" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Due date</span>
          <input className={fieldClass} type="date" {...form.register("dueDate")} />
          <InlineError message={form.formState.errors.dueDate?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Status</span>
          <select className={fieldClass} {...form.register("status")}>
            {assignmentStatuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} {...form.register("note")} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving assignment..."
      />
    </form>
  );
}

export function FameContactComposer({
  characterOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add contact",
}: {
  characterOptions: Pick<Character, "id" | "name">[];
  initialValues?: FameContactFormValues;
  onCancel?: () => void;
  onSubmit: (values: FameContactFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): FameContactFormValues => ({
    name: "",
    role: "",
    handle: "",
    note: "",
    linkedCharacterId: "",
  });
  const form = useForm<FameContactFormValues>({
    resolver: zodResolver(fameContactSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults());
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Contact name</span>
          <input className={fieldClass} placeholder="Hermione Granger" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Role</span>
          <input className={fieldClass} placeholder="Closest contact, press risk..." {...form.register("role")} />
          <SuggestionPills onPick={(value) => form.setValue("role", value, { shouldDirty: true })} suggestions={fameRoleSuggestions} />
          <InlineError message={form.formState.errors.role?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Handle</span>
          <input className={fieldClass} placeholder="@granger.notes" {...form.register("handle")} />
          <InlineError message={form.formState.errors.handle?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Linked character</span>
          <select className={fieldClass} {...form.register("linkedCharacterId")}>
            <option value="">No character profile linked</option>
            {characterOptions.map((character) => (
              <option key={character.id} value={character.id}>
                {character.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} {...form.register("note")} />
        <InlineError message={form.formState.errors.note?.message} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving contact..."
      />
    </form>
  );
}

export function FameThreadComposer({
  contactOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add thread",
}: {
  contactOptions: Pick<FameContact, "id" | "name">[];
  initialValues?: FameThreadFormValues;
  onCancel?: () => void;
  onSubmit: (values: FameThreadFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): FameThreadFormValues => ({
    contactId: "",
    title: "",
    preview: "",
    unread: true,
  });
  const form = useForm<FameThreadFormValues>({
    resolver: zodResolver(fameThreadSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(),
            contactId: values.contactId,
          });
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Contact</span>
        <select className={fieldClass} {...form.register("contactId")}>
          <option value="">No contact linked</option>
          {contactOptions.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Thread title</span>
        <input className={fieldClass} placeholder="Library table tonight?" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Preview</span>
        <textarea
          className={`${fieldClass} min-h-24 resize-y`}
          placeholder="A line that captures the latest tone of the conversation."
          {...form.register("preview")}
        />
        <InlineError message={form.formState.errors.preview?.message} />
      </label>

      <label className="flex items-center gap-3 rounded-[1.1rem] border border-stone-200/80 bg-white/70 px-4 py-3 text-sm text-stone-700">
        <input className="size-4 accent-stone-700" type="checkbox" {...form.register("unread")} />
        Mark as unread
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving thread..."
      />
    </form>
  );
}

export function FamePostComposer({
  defaultDate,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add post",
}: {
  defaultDate: string;
  initialValues?: FamePostFormValues;
  onCancel?: () => void;
  onSubmit: (values: FamePostFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (date: string): FamePostFormValues => ({
    platform: "Feed",
    caption: "",
    mood: "",
    date,
    visibility: "Close circle",
  });
  const form = useForm<FamePostFormValues>({
    resolver: zodResolver(famePostSchema),
    defaultValues: initialValues ?? createDefaults(defaultDate),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults(defaultDate));
  }, [defaultDate, form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset({
            ...createDefaults(values.date),
            platform: values.platform,
            visibility: values.visibility,
          });
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Platform</span>
          <input className={fieldClass} placeholder="Feed, notes, stories..." {...form.register("platform")} />
          <SuggestionPills
            onPick={(value) => form.setValue("platform", value, { shouldDirty: true })}
            suggestions={famePlatformSuggestions}
          />
          <InlineError message={form.formState.errors.platform?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Mood</span>
          <input className={fieldClass} placeholder="Polished, guarded, playful..." {...form.register("mood")} />
          <SuggestionPills onPick={(value) => form.setValue("mood", value, { shouldDirty: true })} suggestions={sceneMoodSuggestions} />
          <InlineError message={form.formState.errors.mood?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Date</span>
          <input className={fieldClass} type="date" {...form.register("date")} />
          <InlineError message={form.formState.errors.date?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Visibility</span>
          <input className={fieldClass} placeholder="Public, close circle, draft..." {...form.register("visibility")} />
          <SuggestionPills
            onPick={(value) => form.setValue("visibility", value, { shouldDirty: true })}
            suggestions={fameVisibilitySuggestions}
          />
          <InlineError message={form.formState.errors.visibility?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Caption / post</span>
        <textarea
          className={`${fieldClass} min-h-28 resize-y`}
          placeholder="Write the public-facing version or the saved draft of the moment."
          {...form.register("caption")}
        />
        <InlineError message={form.formState.errors.caption?.message} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving post..."
      />
    </form>
  );
}

export function SchoolYearbookComposer({
  characterOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add yearbook entry",
}: {
  characterOptions: Pick<Character, "id" | "name">[];
  initialValues?: SchoolYearbookFormValues;
  onCancel?: () => void;
  onSubmit: (values: SchoolYearbookFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): SchoolYearbookFormValues => ({
    name: "",
    title: "",
    quote: "",
    note: "",
    linkedCharacterId: "",
  });
  const form = useForm<SchoolYearbookFormValues>({
    resolver: zodResolver(schoolYearbookSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults());
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Name</span>
          <input className={fieldClass} placeholder="Hermione Granger" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Linked character</span>
          <select className={fieldClass} {...form.register("linkedCharacterId")}>
            <option value="">No character profile linked</option>
            {characterOptions.map((character) => (
              <option key={character.id} value={character.id}>
                {character.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Yearbook title</span>
        <input className={fieldClass} placeholder="Most likely to quietly save the class" {...form.register("title")} />
        <InlineError message={form.formState.errors.title?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Quote</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} {...form.register("quote")} />
        <InlineError message={form.formState.errors.quote?.message} />
      </label>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea
          className={`${fieldClass} min-h-24 resize-y`}
          placeholder="Optional memory, signature detail, or caption note."
          {...form.register("note")}
        />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving entry..."
      />
    </form>
  );
}

export function SchoolReportCardComposer({
  courseOptions,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Add report card line",
}: {
  courseOptions: Pick<SchoolCourse, "id" | "name">[];
  initialValues?: SchoolReportCardFormValues;
  onCancel?: () => void;
  onSubmit: (values: SchoolReportCardFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (): SchoolReportCardFormValues => ({
    courseId: "",
    term: "",
    grade: "",
    note: "",
  });
  const form = useForm<SchoolReportCardFormValues>({
    resolver: zodResolver(schoolReportCardSchema),
    defaultValues: initialValues ?? createDefaults(),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults());
  }, [form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults());
        }
      })}
    >
      <label className="space-y-2">
        <span className={labelClass}>Course</span>
        <select className={fieldClass} {...form.register("courseId")}>
          <option value="">Choose a course</option>
          {courseOptions.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
        <InlineError message={form.formState.errors.courseId?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Term</span>
          <input className={fieldClass} placeholder="Winter term" {...form.register("term")} />
          <InlineError message={form.formState.errors.term?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Grade</span>
          <input className={fieldClass} placeholder="A-" {...form.register("grade")} />
          <InlineError message={form.formState.errors.grade?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Teacher note</span>
        <textarea className={`${fieldClass} min-h-24 resize-y`} {...form.register("note")} />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving grade..."
      />
    </form>
  );
}

export function MusicTrackComposer({
  defaultDate,
  initialValues,
  onCancel,
  onSubmit,
  sceneOptions,
  submitLabel = "Add track",
}: {
  defaultDate: string;
  initialValues?: MusicTrackFormValues;
  onCancel?: () => void;
  onSubmit: (values: MusicTrackFormValues) => Promise<void>;
  sceneOptions: Pick<Scene, "id" | "title">[];
  submitLabel?: string;
}) {
  const createDefaults = (date: string): MusicTrackFormValues => ({
    title: "",
    artist: "",
    album: "",
    mood: "",
    listenedOn: date,
    linkedSceneId: "",
    note: "",
  });
  const form = useForm<MusicTrackFormValues>({
    resolver: zodResolver(musicTrackSchema),
    defaultValues: initialValues ?? createDefaults(defaultDate),
  });

  useEffect(() => {
    form.reset(initialValues ?? createDefaults(defaultDate));
  }, [defaultDate, form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults(values.listenedOn));
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Song</span>
          <input className={fieldClass} placeholder="Snow On The Lake" {...form.register("title")} />
          <InlineError message={form.formState.errors.title?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Artist</span>
          <input className={fieldClass} placeholder="Taylor Swift" {...form.register("artist")} />
          <InlineError message={form.formState.errors.artist?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Album</span>
          <input className={fieldClass} placeholder="Midnights" {...form.register("album")} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Mood</span>
          <input className={fieldClass} placeholder="Winter ache" {...form.register("mood")} />
          <SuggestionPills onPick={(value) => form.setValue("mood", value, { shouldDirty: true })} suggestions={musicMoodSuggestions} />
          <InlineError message={form.formState.errors.mood?.message} />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Listened on</span>
          <input className={fieldClass} type="date" {...form.register("listenedOn")} />
          <InlineError message={form.formState.errors.listenedOn?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Linked scene</span>
          <select className={fieldClass} {...form.register("linkedSceneId")}>
            <option value="">No scene linked</option>
            {sceneOptions.map((scene) => (
              <option key={scene.id} value={scene.id}>
                {scene.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Note</span>
        <textarea
          className={`${fieldClass} min-h-24 resize-y`}
          placeholder="Why this track belongs to the DR."
          {...form.register("note")}
        />
      </label>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving track..."
      />
    </form>
  );
}

export function DrComposer({
  defaultDate,
  initialValues,
  onCancel,
  onSubmit,
  submitLabel = "Create DR",
}: {
  defaultDate: string;
  initialValues?: DrFormValues;
  onCancel?: () => void;
  onSubmit: (values: DrFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const createDefaults = (date: string): DrFormValues => ({
    templateId: "",
    includeStarterKit: false,
    name: "",
    summary: "",
    note: "Draft",
    quote: "",
    coverLabel: "",
    currentDate: date,
    background: "#f4efe3",
    surface: "#f7f1e8",
    accent: "#5c7457",
    highlight: "#b58b56",
  });
  const form = useForm<DrFormValues>({
    resolver: zodResolver(drSchema),
    defaultValues: initialValues ?? createDefaults(defaultDate),
  });
  const watchedTemplateId = useWatch({
    control: form.control,
    name: "templateId",
  });
  const activeTemplate = getDrStarterTemplate(watchedTemplateId);

  useEffect(() => {
    form.reset(initialValues ?? createDefaults(defaultDate));
  }, [defaultDate, form, initialValues]);

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);

        if (!initialValues) {
          form.reset(createDefaults(values.currentDate));
        }
      })}
    >
      {!initialValues ? (
        <div className="space-y-4 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
          <div className="flex flex-col gap-2">
            <p className={labelClass}>Preinstalled world templates</p>
            <h4 className="text-2xl font-medium text-stone-900">Start with a world that already has shape</h4>
            <p className="text-sm leading-7 text-stone-600">
              Pick a template to preload the palette, current date, script anchors, and an optional starter kit of people, places, and scenes.
            </p>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {drStarterTemplates.map((template) => {
              const active = template.id === watchedTemplateId;

              return (
                <button
                  key={template.id}
                  className={
                    active
                      ? "rounded-[1.4rem] border border-stone-900 bg-stone-900 p-4 text-left text-stone-50 transition"
                      : "rounded-[1.4rem] border border-stone-200/80 bg-white/80 p-4 text-left text-stone-800 transition hover:bg-white"
                  }
                  onClick={() => {
                    form.setValue("templateId", template.id, { shouldDirty: true });
                    form.setValue("includeStarterKit", true, { shouldDirty: true });
                    form.setValue("name", template.name, { shouldDirty: true });
                    form.setValue("summary", template.description, { shouldDirty: true });
                    form.setValue("note", template.shortLabel, { shouldDirty: true });
                    form.setValue("quote", template.quote ?? "", { shouldDirty: true });
                    form.setValue("coverLabel", template.coverLabel, { shouldDirty: true });
                    form.setValue("currentDate", template.defaultDate, { shouldDirty: true });
                    form.setValue("background", template.palette.background, { shouldDirty: true });
                    form.setValue("surface", template.palette.surface, { shouldDirty: true });
                    form.setValue("accent", template.palette.accent, { shouldDirty: true });
                    form.setValue("highlight", template.palette.highlight, { shouldDirty: true });
                  }}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{template.name}</p>
                    <span
                      className={
                        active
                          ? "rounded-full bg-white/16 px-3 py-1 text-[0.68rem] uppercase tracking-[0.22em] text-stone-50/85"
                          : "rounded-full bg-stone-100 px-3 py-1 text-[0.68rem] uppercase tracking-[0.22em] text-stone-500"
                      }
                    >
                      {template.shortLabel}
                    </span>
                  </div>
                  <p className={active ? "mt-3 text-sm leading-6 text-stone-100/82" : "mt-3 text-sm leading-6 text-stone-600"}>
                    {template.description}
                  </p>
                  <p className={active ? "mt-3 text-xs leading-6 text-stone-200/80" : "mt-3 text-xs leading-6 text-stone-500"}>
                    {template.focus}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              className="rounded-full border border-stone-200/80 bg-white/75 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
              onClick={() => {
                form.reset(createDefaults(form.getValues("currentDate") || defaultDate));
              }}
              type="button"
            >
              Blank start
            </button>
            <label className="flex items-center gap-3 rounded-full border border-stone-200/80 bg-white/75 px-4 py-2 text-sm text-stone-700">
              <input
                className="size-4 accent-stone-700"
                disabled={!activeTemplate}
                type="checkbox"
                {...form.register("includeStarterKit")}
              />
              Add starter kit for this template
            </label>
          </div>

          {activeTemplate ? (
            <div className="rounded-[1.4rem] border border-stone-200/70 bg-[rgba(248,244,238,0.75)] p-4">
              <p className={labelClass}>Selected template</p>
              <p className="mt-2 text-sm leading-7 text-stone-600">{activeTemplate.focus}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <PaletteSwatch color={activeTemplate.palette.background} label="Background" />
                <PaletteSwatch color={activeTemplate.palette.surface} label="Surface" />
                <PaletteSwatch color={activeTemplate.palette.accent} label="Accent" />
                <PaletteSwatch color={activeTemplate.palette.highlight} label="Highlight" />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Reality name</span>
          <input className={fieldClass} placeholder="Hogwarts Year 5" {...form.register("name")} />
          <InlineError message={form.formState.errors.name?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Status note</span>
          <input className={fieldClass} placeholder="Draft, active, winter arc..." {...form.register("note")} />
          <InlineError message={form.formState.errors.note?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Summary</span>
        <textarea
          className={`${fieldClass} min-h-24 resize-y`}
          placeholder="A one-paragraph feeling for the reality."
          {...form.register("summary")}
        />
        <InlineError message={form.formState.errors.summary?.message} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Cover label</span>
          <input className={fieldClass} placeholder="Velvet green, candlelight, old paper" {...form.register("coverLabel")} />
          <InlineError message={form.formState.errors.coverLabel?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Current DR date</span>
          <input className={fieldClass} type="date" {...form.register("currentDate")} />
          <InlineError message={form.formState.errors.currentDate?.message} />
        </label>
      </div>

      <label className="space-y-2">
        <span className={labelClass}>Optional quote</span>
        <input className={fieldClass} placeholder="Everything feels more vivid when time, memory, and story agree." {...form.register("quote")} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-2">
          <span className={labelClass}>Background</span>
          <input className={fieldClass} {...form.register("background")} />
          <InlineError message={form.formState.errors.background?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Surface</span>
          <input className={fieldClass} {...form.register("surface")} />
          <InlineError message={form.formState.errors.surface?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Accent</span>
          <input className={fieldClass} {...form.register("accent")} />
          <InlineError message={form.formState.errors.accent?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Highlight</span>
          <input className={fieldClass} {...form.register("highlight")} />
          <InlineError message={form.formState.errors.highlight?.message} />
        </label>
      </div>

      <ComposerActions
        onCancel={onCancel}
        submitLabel={submitLabel}
        submitting={form.formState.isSubmitting}
        submittingLabel="Saving DR..."
      />
    </form>
  );
}

export function SecuritySetupForm({
  onSubmit,
}: {
  onSubmit: (values: PinFormValues) => Promise<void>;
}) {
  const form = useForm<PinFormValues>({
    resolver: zodResolver(pinSchema),
    defaultValues: {
      pin: "",
      confirmPin: "",
    },
  });

  return (
    <form
      className="space-y-4"
      onSubmit={form.handleSubmit(async (values) => {
        await onSubmit(values);
        form.reset();
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-2">
          <span className={labelClass}>Lock PIN</span>
          <input className={fieldClass} type="password" placeholder="At least 4 characters" {...form.register("pin")} />
          <InlineError message={form.formState.errors.pin?.message} />
        </label>
        <label className="space-y-2">
          <span className={labelClass}>Confirm PIN</span>
          <input className={fieldClass} type="password" placeholder="Repeat the PIN" {...form.register("confirmPin")} />
          <InlineError message={form.formState.errors.confirmPin?.message} />
        </label>
      </div>

      <button
        className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={form.formState.isSubmitting}
        type="submit"
      >
        {form.formState.isSubmitting ? "Securing app..." : "Enable app lock"}
      </button>
    </form>
  );
}
