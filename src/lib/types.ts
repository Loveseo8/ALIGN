export type ModuleId =
  | "script"
  | "diary"
  | "calendar"
  | "characters"
  | "relationships"
  | "family"
  | "scenes"
  | "locations"
  | "goals"
  | "school"
  | "wardrobe"
  | "wallet"
  | "belongings"
  | "fame"
  | "music";

export type DiaryEntryType =
  | "personal"
  | "memory"
  | "dream"
  | "reflection"
  | "letter"
  | "event-recap";

export type EventCategory =
  | "school"
  | "personal"
  | "relationship"
  | "family"
  | "travel"
  | "fame"
  | "holiday"
  | "scripted";

export type SceneMode = "screenplay" | "book" | "dialogue";

export type CollectionKind =
  | "book"
  | "film"
  | "series"
  | "school-year"
  | "arc"
  | "play";

export type RelationshipType =
  | "romantic"
  | "friend"
  | "enemy"
  | "mentor"
  | "family"
  | "ally"
  | "rival";

export type AppScreen =
  | "home"
  | "script"
  | "people"
  | "family"
  | "locations"
  | "timeline"
  | "wardrobe"
  | "wallet"
  | "belongings"
  | "fame"
  | "music"
  | "school"
  | "drs"
  | "diary"
  | "calendar"
  | "scenes"
  | "library"
  | "settings";

export interface ColorPalette {
  background: string;
  surface: string;
  accent: string;
  highlight: string;
}

export interface TraitProfile {
  kindToCold: number;
  emotionalToLogical: number;
  confidentToInsecure: number;
}

export interface ScriptSection {
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}

export interface DesiredReality {
  id: string;
  name: string;
  summary: string;
  note: string;
  quote?: string;
  coverLabel: string;
  palette: ColorPalette;
  active: boolean;
  archived: boolean;
  currentDate?: string;
  modules: ModuleId[];
  scriptSections: ScriptSection[];
  selfTraits: TraitProfile;
  updatedAt: string;
}

export interface Character {
  id: string;
  drId: string;
  name: string;
  role: string;
  description: string;
  relationship: string;
  aesthetic: string;
  traits: TraitProfile;
}

export interface RelationshipLink {
  id: string;
  drId: string;
  fromCharacterId: string;
  toCharacterId: string;
  type: RelationshipType;
  strength: number;
  note?: string;
}

export interface FamilyMember {
  id: string;
  drId: string;
  name: string;
  relation: string;
  branch: string;
  note: string;
  parentIds: string[];
  linkedCharacterId?: string;
}

export interface Location {
  id: string;
  drId: string;
  name: string;
  kind: string;
  description: string;
  parentId?: string;
}

export interface DiaryEntry {
  id: string;
  drId: string;
  title: string;
  type: DiaryEntryType;
  date: string;
  time?: string;
  mood: string;
  weather?: string;
  body?: string;
  encryptedBody?: string;
  characterIds: string[];
  locationId?: string;
  favorite: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  drId: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  category: EventCategory;
  description: string;
  characterIds: string[];
  locationId?: string;
  notes?: string;
}

export interface SceneCollection {
  id: string;
  drId: string;
  title: string;
  kind: CollectionKind;
  summary: string;
  order: number;
}

export interface Scene {
  id: string;
  drId: string;
  collectionId?: string;
  title: string;
  mode: SceneMode;
  date?: string;
  mood: string;
  locationId?: string;
  characterIds: string[];
  scriptText?: string;
  encryptedScriptText?: string;
  outcome?: string;
  notes?: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  drId: string;
  title: string;
  progress: number;
  linkedSceneIds: string[];
  targetDate?: string;
}

export interface WardrobeItem {
  id: string;
  drId: string;
  name: string;
  vibe: string;
  occasion: string;
  description: string;
  linkedSceneIds: string[];
}

export interface BelongingItem {
  id: string;
  drId: string;
  name: string;
  category: string;
  description: string;
  locationId?: string;
  linkedSceneIds: string[];
}

export type WalletTransactionType = "income" | "expense";

export interface WalletTransaction {
  id: string;
  drId: string;
  title: string;
  date: string;
  amount: number;
  type: WalletTransactionType;
  category: string;
  note?: string;
}

export interface SchoolCourse {
  id: string;
  drId: string;
  name: string;
  teacher: string;
  room: string;
  summary: string;
}

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri";

export interface SchoolSession {
  id: string;
  drId: string;
  courseId: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
}

export type AssignmentStatus = "planned" | "in-progress" | "done";

export interface SchoolAssignment {
  id: string;
  drId: string;
  courseId: string;
  title: string;
  dueDate: string;
  status: AssignmentStatus;
  note?: string;
}

export interface SchoolYearbookEntry {
  id: string;
  drId: string;
  name: string;
  title: string;
  quote: string;
  note?: string;
  linkedCharacterId?: string;
}

export interface SchoolReportCard {
  id: string;
  drId: string;
  courseId: string;
  term: string;
  grade: string;
  note?: string;
}

export interface TimelineMilestone {
  id: string;
  drId: string;
  title: string;
  date: string;
  description: string;
  linkedSceneIds: string[];
  locationId?: string;
}

export interface FameContact {
  id: string;
  drId: string;
  name: string;
  role: string;
  handle: string;
  note: string;
  linkedCharacterId?: string;
}

export interface FameThread {
  id: string;
  drId: string;
  contactId?: string;
  title: string;
  preview: string;
  unread: boolean;
  updatedAt: string;
}

export interface FamePost {
  id: string;
  drId: string;
  platform: string;
  caption: string;
  mood: string;
  date: string;
  visibility: string;
}

export interface MusicTrack {
  id: string;
  drId: string;
  title: string;
  artist: string;
  album?: string;
  mood: string;
  listenedOn: string;
  linkedSceneId?: string;
  note?: string;
}

export interface SecurityConfig {
  id: "app-lock";
  salt: string;
  verifier: string;
  configuredAt: string;
}

export interface LibraryItem {
  id: string;
  drId: string;
  type: "character" | "location" | "scene-collection";
  title: string;
  subtitle: string;
}

export interface AppSnapshot {
  snapshotVersion: number;
  drs: DesiredReality[];
  characters: Character[];
  relationships: RelationshipLink[];
  familyMembers: FamilyMember[];
  locations: Location[];
  diaryEntries: DiaryEntry[];
  calendarEvents: CalendarEvent[];
  sceneCollections: SceneCollection[];
  scenes: Scene[];
  goals: Goal[];
  wardrobeItems: WardrobeItem[];
  belongingItems: BelongingItem[];
  walletTransactions: WalletTransaction[];
  schoolCourses: SchoolCourse[];
  schoolSessions: SchoolSession[];
  schoolAssignments: SchoolAssignment[];
  schoolYearbookEntries: SchoolYearbookEntry[];
  schoolReportCards: SchoolReportCard[];
  timelineMilestones: TimelineMilestone[];
  fameContacts: FameContact[];
  fameThreads: FameThread[];
  famePosts: FamePost[];
  musicTracks: MusicTrack[];
  security: SecurityConfig[];
  exportedAt: string;
}
