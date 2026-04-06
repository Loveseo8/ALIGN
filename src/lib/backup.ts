import { z } from "zod";
import type { AppSnapshot } from "@/lib/types";
import { defaultTraitProfile } from "@/lib/traits";

const traitProfileSchema = z.object({
  kindToCold: z.number(),
  emotionalToLogical: z.number(),
  confidentToInsecure: z.number(),
});

const scriptSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  summary: z.string(),
  bullets: z.array(z.string()),
});

const desiredRealitySchema = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  note: z.string(),
  quote: z.string().optional(),
  coverLabel: z.string(),
  palette: z.object({
    background: z.string(),
    surface: z.string(),
    accent: z.string(),
    highlight: z.string(),
  }),
  active: z.boolean(),
  archived: z.boolean(),
  currentDate: z.string().optional(),
  modules: z.array(z.string()),
  scriptSections: z.array(scriptSectionSchema),
  selfTraits: traitProfileSchema.optional().default(defaultTraitProfile()),
  updatedAt: z.string(),
});

const characterSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  role: z.string(),
  description: z.string(),
  relationship: z.string(),
  aesthetic: z.string(),
  traits: traitProfileSchema.optional().default(defaultTraitProfile()),
});

const relationshipSchema = z.object({
  id: z.string(),
  drId: z.string(),
  fromCharacterId: z.string(),
  toCharacterId: z.string(),
  type: z.string(),
  strength: z.number(),
  note: z.string().optional(),
});

const familyMemberSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  relation: z.string(),
  branch: z.string(),
  note: z.string(),
  parentIds: z.array(z.string()),
  linkedCharacterId: z.string().optional(),
});

const locationSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  kind: z.string(),
  description: z.string(),
  parentId: z.string().optional(),
});

const diaryEntrySchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  type: z.string(),
  date: z.string(),
  time: z.string().optional(),
  mood: z.string(),
  weather: z.string().optional(),
  body: z.string().optional(),
  encryptedBody: z.string().optional(),
  characterIds: z.array(z.string()),
  locationId: z.string().optional(),
  favorite: z.boolean(),
  createdAt: z.string(),
});

const calendarEventSchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  date: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  category: z.string(),
  description: z.string(),
  characterIds: z.array(z.string()),
  locationId: z.string().optional(),
  notes: z.string().optional(),
});

const sceneCollectionSchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  kind: z.string(),
  summary: z.string(),
  order: z.number(),
});

const sceneSchema = z.object({
  id: z.string(),
  drId: z.string(),
  collectionId: z.string().optional(),
  title: z.string(),
  mode: z.string(),
  date: z.string().optional(),
  mood: z.string(),
  locationId: z.string().optional(),
  characterIds: z.array(z.string()),
  scriptText: z.string().optional(),
  encryptedScriptText: z.string().optional(),
  outcome: z.string().optional(),
  notes: z.string().optional(),
  updatedAt: z.string(),
});

const goalSchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  progress: z.number(),
  linkedSceneIds: z.array(z.string()),
  targetDate: z.string().optional(),
});

const wardrobeItemSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  vibe: z.string(),
  occasion: z.string(),
  description: z.string(),
  linkedSceneIds: z.array(z.string()),
});

const belongingItemSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  locationId: z.string().optional(),
  linkedSceneIds: z.array(z.string()),
});

const walletTransactionSchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  date: z.string(),
  amount: z.number(),
  type: z.string(),
  category: z.string(),
  note: z.string().optional(),
});

const schoolCourseSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  teacher: z.string(),
  room: z.string(),
  summary: z.string(),
});

const schoolSessionSchema = z.object({
  id: z.string(),
  drId: z.string(),
  courseId: z.string(),
  weekday: z.string(),
  startTime: z.string(),
  endTime: z.string(),
});

const schoolAssignmentSchema = z.object({
  id: z.string(),
  drId: z.string(),
  courseId: z.string(),
  title: z.string(),
  dueDate: z.string(),
  status: z.string(),
  note: z.string().optional(),
});

const schoolYearbookEntrySchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  title: z.string(),
  quote: z.string(),
  note: z.string().optional(),
  linkedCharacterId: z.string().optional(),
});

const schoolReportCardSchema = z.object({
  id: z.string(),
  drId: z.string(),
  courseId: z.string(),
  term: z.string(),
  grade: z.string(),
  note: z.string().optional(),
});

const timelineMilestoneSchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  date: z.string(),
  description: z.string(),
  linkedSceneIds: z.array(z.string()),
  locationId: z.string().optional(),
});

const fameContactSchema = z.object({
  id: z.string(),
  drId: z.string(),
  name: z.string(),
  role: z.string(),
  handle: z.string(),
  note: z.string(),
  linkedCharacterId: z.string().optional(),
});

const fameThreadSchema = z.object({
  id: z.string(),
  drId: z.string(),
  contactId: z.string().optional(),
  title: z.string(),
  preview: z.string(),
  unread: z.boolean(),
  updatedAt: z.string(),
});

const famePostSchema = z.object({
  id: z.string(),
  drId: z.string(),
  platform: z.string(),
  caption: z.string(),
  mood: z.string(),
  date: z.string(),
  visibility: z.string(),
});

const musicTrackSchema = z.object({
  id: z.string(),
  drId: z.string(),
  title: z.string(),
  artist: z.string(),
  album: z.string().optional(),
  mood: z.string(),
  listenedOn: z.string(),
  linkedSceneId: z.string().optional(),
  note: z.string().optional(),
});

const securitySchema = z.object({
  id: z.literal("app-lock"),
  salt: z.string(),
  verifier: z.string(),
  configuredAt: z.string(),
});

const appSnapshotSchema = z.object({
  snapshotVersion: z.number().optional().default(1),
  drs: z.array(desiredRealitySchema),
  characters: z.array(characterSchema).default([]),
  relationships: z.array(relationshipSchema).default([]),
  familyMembers: z.array(familyMemberSchema).default([]),
  locations: z.array(locationSchema).default([]),
  diaryEntries: z.array(diaryEntrySchema).default([]),
  calendarEvents: z.array(calendarEventSchema).default([]),
  sceneCollections: z.array(sceneCollectionSchema).default([]),
  scenes: z.array(sceneSchema).default([]),
  goals: z.array(goalSchema).default([]),
  wardrobeItems: z.array(wardrobeItemSchema).default([]),
  belongingItems: z.array(belongingItemSchema).default([]),
  walletTransactions: z.array(walletTransactionSchema).default([]),
  schoolCourses: z.array(schoolCourseSchema).default([]),
  schoolSessions: z.array(schoolSessionSchema).default([]),
  schoolAssignments: z.array(schoolAssignmentSchema).default([]),
  schoolYearbookEntries: z.array(schoolYearbookEntrySchema).default([]),
  schoolReportCards: z.array(schoolReportCardSchema).default([]),
  timelineMilestones: z.array(timelineMilestoneSchema).default([]),
  fameContacts: z.array(fameContactSchema).default([]),
  fameThreads: z.array(fameThreadSchema).default([]),
  famePosts: z.array(famePostSchema).default([]),
  musicTracks: z.array(musicTrackSchema).default([]),
  security: z.array(securitySchema).default([]),
  exportedAt: z.string(),
});

export function parseSnapshot(raw: unknown): AppSnapshot {
  const parsed = appSnapshotSchema.parse(raw);

  return parsed as AppSnapshot;
}
