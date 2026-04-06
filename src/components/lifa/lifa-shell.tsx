"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { useLiveQuery } from "dexie-react-hooks";
import {
  ArrowUpRight,
  BookOpenText,
  GitBranch,
  CalendarDays,
  Compass,
  Disc3,
  Download,
  Drama,
  FolderHeart,
  GraduationCap,
  Home,
  LibraryBig,
  Lock,
  LockKeyhole,
  MapPinned,
  NotebookPen,
  Package,
  PencilLine,
  Plus,
  ScrollText,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from "lucide-react";
import { type ChangeEvent, useDeferredValue, useEffect, useState } from "react";
import {
  BelongingComposer,
  GoalComposer,
  DiaryComposer,
  CharacterComposer,
  EventComposer,
  FamilyMemberComposer,
  FameContactComposer,
  FamePostComposer,
  FameThreadComposer,
  LocationComposer,
  MusicTrackComposer,
  DrComposer,
  SchoolAssignmentComposer,
  SchoolCourseComposer,
  SchoolReportCardComposer,
  SchoolSessionComposer,
  SchoolYearbookComposer,
  TimelineMilestoneComposer,
  RelationshipComposer,
  SceneComposer,
  SecuritySetupForm,
  ScriptSectionEditor,
  TraitComposer,
  type CharacterFormValues,
  type BelongingFormValues,
  type DiaryFormValues,
  type EventFormValues,
  type FamilyMemberFormValues,
  type FameContactFormValues,
  type FamePostFormValues,
  type FameThreadFormValues,
  type GoalFormValues,
  type DrFormValues,
  type LocationFormValues,
  type MilestoneFormValues,
  type MusicTrackFormValues,
  type PinFormValues,
  type RelationshipFormValues,
  type SchoolAssignmentFormValues,
  type SchoolCourseFormValues,
  type SchoolReportCardFormValues,
  type SchoolSessionFormValues,
  type SchoolYearbookFormValues,
  type SceneFormValues,
  type ScriptSectionFormValues,
  type TraitFormValues,
  type WalletTransactionFormValues,
  type WardrobeFormValues,
  WalletTransactionComposer,
  WardrobeComposer,
} from "@/components/lifa/composers";
import { parseSnapshot } from "@/lib/backup";
import { decryptText, encryptText, verifyPin } from "@/lib/crypto";
import {
  addBelongingItem,
  addFamilyMember,
  addFameContact,
  addFamePost,
  addFameThread,
  addGoal,
  addCalendarEvent,
  addCharacter,
  addDiaryEntry,
  addLocation,
  addMusicTrack,
  addRelationship,
  addScene,
  addScriptSection,
  addSchoolAssignment,
  addSchoolCourse,
  addSchoolReportCard,
  addSchoolSession,
  addSchoolYearbookEntry,
  addTimelineMilestone,
  addWalletTransaction,
  addWardrobeItem,
  db,
  deleteScriptSection,
  deleteCalendarEvent,
  deleteDiaryEntry,
  deleteScene,
  enableAppLock,
  ensureSeedData,
  exportSnapshot,
  replaceSnapshot,
  updateDesiredReality,
  updateDesiredRealityTraits,
  updateScriptSection,
} from "@/lib/db";
import {
  buildScriptSectionsFromDrafts,
  defaultDrModules,
  defaultScriptSectionDrafts,
  getDrStarterTemplate,
} from "@/lib/presets";
import { defaultTraitProfile, describeTraitBalance, normalizeTraitProfile, traitAxes } from "@/lib/traits";
import type {
  AppScreen,
  Character,
  DiaryEntry,
  DiaryEntryType,
  EventCategory,
  Location,
  ModuleId,
  SchoolSession,
  Weekday,
  Scene,
  SceneMode,
  SecurityConfig,
} from "@/lib/types";
import { useUiStore } from "@/store/ui-store";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const moduleDetails: Record<
  ModuleId,
  {
    label: string;
    description: string;
    icon: typeof ScrollText;
    screen: AppScreen;
  }
> = {
  script: {
    label: "Script",
    description: "Structured identity, rules, abilities, and safety.",
    icon: ScrollText,
    screen: "script",
  },
  diary: {
    label: "Diary",
    description: "Memory, feeling, and inner continuity.",
    icon: NotebookPen,
    screen: "diary",
  },
  calendar: {
    label: "Calendar",
    description: "Routine, events, and lived-in time.",
    icon: CalendarDays,
    screen: "calendar",
  },
  characters: {
    label: "Characters",
    description: "Profiles, tensions, and emotional anchors.",
    icon: Users,
    screen: "people",
  },
  relationships: {
    label: "Relationships",
    description: "Dynamics, intensity, and narrative gravity.",
    icon: FolderHeart,
    screen: "people",
  },
  family: {
    label: "Family Tree",
    description: "Branches, roots, and personal history around the DR.",
    icon: GitBranch,
    screen: "family",
  },
  scenes: {
    label: "Plays / Scenes",
    description: "Cinematic writing in screenplay, book, or dialogue mode.",
    icon: Drama,
    screen: "scenes",
  },
  locations: {
    label: "Locations",
    description: "Linked places with atmosphere and memory.",
    icon: MapPinned,
    screen: "locations",
  },
  goals: {
    label: "Goals",
    description: "Progress tracking across scenes and calendar events.",
    icon: Compass,
    screen: "timeline",
  },
  wardrobe: {
    label: "Wardrobe",
    description: "Outfits, textures, and visual motifs.",
    icon: Shirt,
    screen: "wardrobe",
  },
  wallet: {
    label: "Wallet",
    description: "Balances, spending, and grounded detail.",
    icon: Wallet,
    screen: "wallet",
  },
  belongings: {
    label: "Belongings",
    description: "Objects, keepsakes, and items that make the world tactile.",
    icon: Package,
    screen: "belongings",
  },
  fame: {
    label: "Phone",
    description: "Contacts, threads, and feed posts written by you.",
    icon: Smartphone,
    screen: "fame",
  },
  music: {
    label: "Music App",
    description: "Soundtrack the DR with the songs you keep returning to.",
    icon: Disc3,
    screen: "music",
  },
  school: {
    label: "School",
    description: "Timetable, subjects, and assignments in one calm place.",
    icon: GraduationCap,
    screen: "school",
  },
};

const screenDetails: Record<
  AppScreen,
  {
    label: string;
    icon: typeof Home;
    group: string;
    description: string;
    focusHint: string;
    relatedScreens: AppScreen[];
  }
> = {
  home: {
    label: "Home",
    icon: Home,
    group: "Overview",
    description: "See the current DR clearly, understand what is active, and jump into the next meaningful area.",
    focusHint:
      "If the app feels overwhelming, start from the three anchors: Script for truth, Calendar for time, and Diary for feeling.",
    relatedScreens: ["script", "calendar", "diary"],
  },
  drs: {
    label: "DR Manager",
    icon: Sparkles,
    group: "Overview",
    description: "Switch between realities and make sure you are editing the right world before changing anything else.",
    focusHint: "Use this space whenever you want to reorient before writing or planning.",
    relatedScreens: ["home", "script", "library"],
  },
  script: {
    label: "Script",
    icon: ScrollText,
    group: "Foundation",
    description: "Define the stable truth of the DR: identity, rules, abilities, time, safety, and what is fixed.",
    focusHint:
      "When the world feels fuzzy, tighten the script first. Then move into People or Locations once the basics are stable.",
    relatedScreens: ["people", "locations", "timeline"],
  },
  people: {
    label: "People",
    icon: Users,
    group: "Worldbuilding",
    description: "Understand who matters, how they connect, and which relationships carry the most weight.",
    focusHint:
      "Start with a few anchor characters and their strongest links. You do not need everyone mapped at once.",
    relatedScreens: ["script", "family", "scenes"],
  },
  family: {
    label: "Family Tree",
    icon: GitBranch,
    group: "Worldbuilding",
    description: "Map the roots, branches, and home relationships that make the DR feel personally grounded.",
    focusHint:
      "Keep the tree readable. Start with the closest people first, then add wider branches only where they matter.",
    relatedScreens: ["people", "diary", "home"],
  },
  locations: {
    label: "Locations",
    icon: MapPinned,
    group: "Worldbuilding",
    description: "Keep places readable so scenes, memories, and events stay grounded in a believable map.",
    focusHint:
      "Define the big places first, then nest rooms or smaller spaces only where the story really uses them.",
    relatedScreens: ["calendar", "scenes", "timeline"],
  },
  timeline: {
    label: "Timeline",
    icon: Compass,
    group: "Worldbuilding",
    description: "Track long arcs, goals, milestones, and the larger shape of the DR over time.",
    focusHint: "Use goals for direction and milestones for the unforgettable points that change everything.",
    relatedScreens: ["calendar", "scenes", "script"],
  },
  diary: {
    label: "Diary",
    icon: NotebookPen,
    group: "Lived experience",
    description: "Capture the emotional memory of the DR so it feels experienced, not just documented.",
    focusHint:
      "Write what the day felt like, then link the people or place so the memory stays connected to the world.",
    relatedScreens: ["calendar", "people", "scenes"],
  },
  calendar: {
    label: "Calendar",
    icon: CalendarDays,
    group: "Lived experience",
    description: "Give the DR a real rhythm by placing people, scenes, and events onto actual days.",
    focusHint:
      "Pick a day first, then add only the events that make the week feel believable and easy to follow.",
    relatedScreens: ["diary", "scenes", "school"],
  },
  scenes: {
    label: "Scenes",
    icon: Drama,
    group: "Lived experience",
    description: "Write the dramatic version here, whether that means screenplay, prose, or dialogue-first scenes.",
    focusHint:
      "Use Scenes after Calendar or Timeline gives you the setup, then let People and Locations deepen the moment.",
    relatedScreens: ["calendar", "people", "locations"],
  },
  wardrobe: {
    label: "Wardrobe",
    icon: Shirt,
    group: "Daily systems",
    description: "Keep signature looks and aesthetics attached to the moments and moods where they matter.",
    focusHint: "A few recurring looks will make scenes feel sharper than a huge list of disconnected outfits.",
    relatedScreens: ["scenes", "belongings", "library"],
  },
  wallet: {
    label: "Wallet",
    icon: Wallet,
    group: "Daily systems",
    description: "Track balances, expenses, and grounded material detail without turning it into a finance app.",
    focusHint:
      "Keep this light. A handful of income and expense patterns already makes the world feel more lived-in.",
    relatedScreens: ["calendar", "belongings", "home"],
  },
  belongings: {
    label: "Belongings",
    icon: Package,
    group: "Daily systems",
    description: "Track meaningful items so the DR has tactile detail, memory anchors, and a sense of ownership.",
    focusHint:
      "Focus on the few objects that keep showing up in scenes or memory. Those items do more than long inventory lists.",
    relatedScreens: ["locations", "scenes", "wardrobe"],
  },
  fame: {
    label: "Phone",
    icon: Smartphone,
    group: "Daily systems",
    description: "Write the private messages, contacts, and public-facing posts that shape the DR's social surface.",
    focusHint:
      "Use this as a narrative layer, not a full social network. A few threads and posts already make the world feel active.",
    relatedScreens: ["people", "calendar", "diary"],
  },
  music: {
    label: "Music App",
    icon: Disc3,
    group: "Daily systems",
    description: "Keep the DR soundtrack close so songs, moods, and scenes reinforce each other.",
    focusHint:
      "Save the tracks that actually recur. A small soundtrack is easier to feel than a giant dumped playlist.",
    relatedScreens: ["scenes", "diary", "home"],
  },
  school: {
    label: "School",
    icon: GraduationCap,
    group: "Daily systems",
    description: "Manage classes, timetable blocks, and assignments in one place that stays readable.",
    focusHint: "Start with courses, then build the weekly timetable, then add assignments as they appear.",
    relatedScreens: ["calendar", "people", "scenes"],
  },
  library: {
    label: "Library",
    icon: LibraryBig,
    group: "System",
    description: "Browse reusable assets across realities so repeated characters, places, and collections stay visible.",
    focusHint: "Use the library when you want a calmer cross-DR view instead of opening each reality separately.",
    relatedScreens: ["drs", "people", "locations"],
  },
  settings: {
    label: "Settings",
    icon: LockKeyhole,
    group: "System",
    description: "Protect the notebook, manage backup and restore, and keep the app portable across devices.",
    focusHint: "Enable lock when sensitive writing matters, and export a snapshot before major changes.",
    relatedScreens: ["home", "drs", "library"],
  },
};

const screenOrder: AppScreen[] = [
  "home",
  "script",
  "timeline",
  "diary",
  "calendar",
  "scenes",
  "people",
  "family",
  "locations",
  "school",
  "wardrobe",
  "belongings",
  "wallet",
  "fame",
  "music",
  "drs",
  "library",
  "settings",
];

const screenGroups: Array<{
  id: string;
  label: string;
  description: string;
  screens: AppScreen[];
}> = [
  {
    id: "core",
    label: "Core",
    description: "Start with truth, then long-form direction.",
    screens: ["home", "script", "timeline"],
  },
  {
    id: "life",
    label: "Life",
    description: "Move through time, memory, and scenes without losing context.",
    screens: ["diary", "calendar", "scenes"],
  },
  {
    id: "world",
    label: "World",
    description: "People, family, and places that make the DR feel inhabited.",
    screens: ["people", "family", "locations"],
  },
  {
    id: "systems",
    label: "Systems",
    description: "Daily structures and supporting layers that keep the world lived-in.",
    screens: ["school", "wardrobe", "belongings", "wallet", "fame", "music"],
  },
  {
    id: "other",
    label: "Other",
    description: "Manage realities, browse shared assets, and protect the app.",
    screens: ["drs", "library", "settings"],
  },
];

const mobilePrimaryScreens: AppScreen[] = ["home", "drs", "library", "settings"];

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function matchesCommand(query: string, ...parts: Array<string | undefined>) {
  if (!query) {
    return true;
  }

  return parts
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
    .includes(query);
}

function formatDateLabel(value?: string) {
  if (!value) {
    return "Unscheduled";
  }

  return format(parseISO(value), "EEE, MMM d");
}

function formatWorldDateLabel(value?: string) {
  if (!value) {
    return "No date set";
  }

  return format(parseISO(value), "d MMMM yyyy");
}

function scenePreviewBlocks(text: string) {
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((line) => {
      if (/^(INT\.|EXT\.)/.test(line)) {
        return { kind: "heading", text: line };
      }

      if (/^[A-Z][A-Z\s.'-]+:/.test(line)) {
        return { kind: "dialogue", text: line };
      }

      if (/^\(.+\)$/.test(line)) {
        return { kind: "direction", text: line };
      }

      return { kind: "narration", text: line };
    });
}

function buildDownload(snapshot: unknown, name: string) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = name;
  anchor.click();

  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function findById<T extends { id: string }>(items: T[] | undefined, id?: string | null) {
  return items?.find((item) => item.id === id);
}

function characterNamesForIds(ids: string[], characters: Character[] | undefined) {
  return ids
    .map((id) => findById(characters, id)?.name)
    .filter(Boolean)
    .join(", ");
}

function getDiaryBody(entry: DiaryEntry, decryptedBodies: Record<string, string>) {
  return decryptedBodies[entry.id] ?? entry.body ?? "";
}

function getSceneText(scene: Scene, decryptedScenes: Record<string, string>) {
  return decryptedScenes[scene.id] ?? scene.scriptText ?? "";
}

function formatWeekdayLabel(weekday: SchoolSession["weekday"]) {
  return (
    {
      mon: "Mon",
      tue: "Tue",
      wed: "Wed",
      thu: "Thu",
      fri: "Fri",
    }[weekday] ?? weekday
  );
}

function humanizeToken(value: string) {
  return value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

interface SchoolCalendarBlock {
  id: string;
  courseId: string;
  courseName: string;
  room: string;
  weekday: Weekday;
  startTime: string;
  endTime: string;
  date: string;
}

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function weekdayForDate(date: Date): Weekday | null {
  const day = date.getDay();

  switch (day) {
    case 1:
      return "mon";
    case 2:
      return "tue";
    case 3:
      return "wed";
    case 4:
      return "thu";
    case 5:
      return "fri";
    default:
      return null;
  }
}

function buildLocationTrail(location: Location | undefined, locations: Location[] | undefined) {
  if (!location || !locations?.length) {
    return [];
  }

  const trail: Location[] = [];
  let current: Location | undefined = location;

  while (current) {
    trail.unshift(current);
    current = current.parentId ? findById(locations, current.parentId) : undefined;
  }

  return trail;
}

function wouldCreateLocationCycle(locationId: string, nextParentId: string | undefined, locations: Location[] | undefined) {
  if (!nextParentId || !locations?.length) {
    return false;
  }

  let currentId: string | undefined = nextParentId;

  while (currentId) {
    if (currentId === locationId) {
      return true;
    }

    currentId = findById(locations, currentId)?.parentId;
  }

  return false;
}

function buildSchoolCalendarBlocks(
  date: Date,
  sessions: SchoolSession[] | undefined,
  courses: Array<{ id: string; name: string; room: string }> | undefined,
): SchoolCalendarBlock[] {
  const weekday = weekdayForDate(date);

  if (!weekday || !sessions?.length) {
    return [];
  }

  return sessions
    .filter((session) => session.weekday === weekday)
    .map((session) => {
      const course = findById(courses, session.courseId);

      return {
        id: `schedule-${session.id}-${format(date, "yyyy-MM-dd")}`,
        courseId: session.courseId,
        courseName: course?.name ?? "Course",
        room: course?.room ?? "",
        weekday: session.weekday,
        startTime: session.startTime,
        endTime: session.endTime,
        date: format(date, "yyyy-MM-dd"),
      };
    })
    .sort((left, right) => left.startTime.localeCompare(right.startTime));
}

function LocationTreeList({
  activeLocationId,
  backlinkCounts,
  draggingLocationId,
  locations,
  onDragEnd,
  onDragStart,
  onDropOnLocation,
  onSelect,
}: {
  activeLocationId?: string | null;
  backlinkCounts: Record<string, number>;
  draggingLocationId?: string | null;
  locations: Location[];
  onDragEnd: () => void;
  onDragStart: (locationId: string) => void;
  onDropOnLocation: (locationId: string) => void;
  onSelect: (locationId: string) => void;
}) {
  const renderBranch = (parentId: string | undefined, depth: number): React.ReactNode => {
    const branch = locations
      .filter((location) => (location.parentId ?? undefined) === parentId)
      .sort((left, right) => left.name.localeCompare(right.name));

    return branch.map((location) => {
      const isActive = location.id === activeLocationId;
      const childCount = locations.filter((item) => item.parentId === location.id).length;

      return (
        <div key={location.id} className="space-y-2">
          <button
            className={cx(
              "w-full rounded-[1.45rem] border p-4 text-left transition",
              isActive
                ? "border-stone-900 bg-stone-900 text-stone-50"
                : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
              draggingLocationId === location.id && "opacity-60",
            )}
            draggable
            onClick={() => onSelect(location.id)}
            onDragOver={(event) => {
              event.preventDefault();
            }}
            onDrop={(event) => {
              event.preventDefault();
              onDropOnLocation(location.id);
            }}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", location.id);
              onDragStart(location.id);
            }}
            onDragEnd={onDragEnd}
            style={{ marginLeft: `${depth * 18}px` }}
            type="button"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-medium">{location.name}</p>
                <p className={cx("mt-1 text-sm", isActive ? "text-stone-100/82" : "text-stone-500")}>
                  {location.kind}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {childCount ? (
                  <span
                    className={cx(
                      "rounded-full px-3 py-1 text-xs",
                      isActive ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                    )}
                  >
                    {childCount} nested
                  </span>
                ) : null}
                <span
                  className={cx(
                    "rounded-full px-3 py-1 text-xs",
                    isActive ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                  )}
                >
                  {backlinkCounts[location.id] ?? 0} links
                </span>
              </div>
            </div>
            <p className={cx("mt-3 text-sm leading-7", isActive ? "text-stone-100/82" : "text-stone-600")}>
              {location.description}
            </p>
          </button>

          {renderBranch(location.id, depth + 1)}
        </div>
      );
    });
  };

  return <div className="space-y-2">{renderBranch(undefined, 0)}</div>;
}

function SurfaceCard({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx(
        "rounded-[2rem] border border-[rgba(189,156,109,0.18)] bg-[rgba(25,18,15,0.82)] p-5 shadow-[0_28px_90px_rgba(0,0,0,0.34)] backdrop-blur-xl sm:p-6",
        className,
      )}
    >
      {children}
    </section>
  );
}

function FilterPill({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      className={cx(
        "rounded-full border px-3 py-2 text-sm transition",
        active
          ? "border-stone-900 bg-stone-900 text-stone-50"
          : "border-stone-200/80 bg-white/70 text-stone-600 hover:bg-white",
      )}
      onClick={onClick}
      type="button"
    >
      {label}
      {typeof count === "number" ? ` (${count})` : ""}
    </button>
  );
}

function StatPill({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-[1.35rem] border border-stone-200/80 bg-white/65 px-4 py-3">
      <p className="text-[0.68rem] uppercase tracking-[0.24em] text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-stone-900">{value}</p>
    </div>
  );
}

type ScreenCounterMap = Partial<Record<AppScreen, string>>;

type WorkspaceAction = {
  id: string;
  label: string;
  icon: typeof Plus;
  onClick: () => void;
  tone?: "primary" | "neutral" | "danger";
  disabled?: boolean;
};

type CommandPaletteItem = {
  id: string;
  label: string;
  description: string;
  keywords: string;
  section: string;
  icon: typeof Search;
  meta?: string;
  onSelect: () => void;
};

function WorkspaceActionBar({
  actions,
}: {
  actions: WorkspaceAction[];
}) {
  if (!actions.length) {
    return null;
  }

  return (
    <SurfaceCard className="overflow-hidden">
      <div className="rounded-[1.7rem] border border-[rgba(197,164,116,0.18)] bg-[linear-gradient(145deg,rgba(22,16,13,0.92),rgba(39,29,23,0.82))] p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Workspace actions</p>
            <h3 className="mt-2 font-serif text-2xl text-stone-900">Add, edit, or clean up from one place</h3>
            <p className="mt-2 text-sm leading-7 text-stone-600">
              Use these shortcuts when you already know what you want to change in the current workspace.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            const tone = action.tone ?? "neutral";

            return (
              <button
                key={action.id}
                className={cx(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-3 text-sm transition disabled:cursor-not-allowed disabled:opacity-55",
                  tone === "primary" && "border-stone-900 bg-stone-900 text-stone-50 hover:bg-stone-700",
                  tone === "neutral" && "border-stone-200/80 bg-white/80 text-stone-700 hover:bg-white",
                  tone === "danger" && "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
                )}
                disabled={action.disabled}
                onClick={action.onClick}
                type="button"
              >
                <Icon className="size-4" />
                <span>{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </SurfaceCard>
  );
}

function ModuleBadge({
  active,
  hovered,
  meta,
  module,
  onHoverEnd,
  onHoverStart,
  onOpen,
  onSelect,
}: {
  active: boolean;
  hovered: boolean;
  meta: {
    count: string;
    note: string;
    highlights: string[];
  };
  module: ModuleId;
  onHoverEnd: () => void;
  onHoverStart: () => void;
  onOpen: () => void;
  onSelect: () => void;
}) {
  const details = moduleDetails[module];
  const Icon = details.icon;
  const previewHighlights = meta.highlights.slice(0, 2);

  return (
    <div
      className={cx(
        "lifa-module-card group rounded-[1.5rem] border p-4 text-left transition",
        active
          ? "border-[rgba(197,164,116,0.38)] bg-[rgba(73,52,40,0.88)] shadow-[0_16px_40px_rgba(0,0,0,0.24)]"
          : hovered
            ? "border-[rgba(197,164,116,0.3)] bg-[rgba(68,49,38,0.82)] shadow-[0_12px_34px_rgba(0,0,0,0.2)]"
            : "border-stone-200/70 bg-white/70 hover:border-[rgba(197,164,116,0.28)] hover:bg-[rgba(68,49,38,0.82)]",
      )}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      role="button"
      tabIndex={0}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cx(
              "flex size-10 items-center justify-center rounded-full transition",
              active ? "bg-stone-900 text-stone-50" : "bg-[rgba(44,31,24,0.88)] text-[#efe2cf]",
            )}
          >
            <Icon className="size-4" />
          </span>
          <div>
            <p className="font-medium text-stone-900">{details.label}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-stone-500">{meta.count}</p>
          </div>
        </div>

        <button
          aria-label={`Open ${details.label}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-stone-200/70 bg-[rgba(33,24,19,0.72)] text-stone-400 transition hover:border-[rgba(197,164,116,0.3)] hover:text-[#f2e5d2]"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          type="button"
        >
          <ArrowUpRight className="size-4" />
        </button>
      </div>

      <p className="mt-3 text-sm leading-7 text-stone-600">{details.description}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {previewHighlights.length ? (
          previewHighlights.map((highlight) => (
            <span
              key={highlight}
              className="rounded-full border border-stone-200/70 bg-[rgba(39,28,22,0.78)] px-3 py-1 text-[0.68rem] uppercase tracking-[0.18em] text-stone-500"
            >
              {highlight}
            </span>
          ))
        ) : (
          <span className="rounded-full border border-stone-200/70 bg-[rgba(39,28,22,0.78)] px-3 py-1 text-[0.68rem] uppercase tracking-[0.18em] text-stone-500">
            Empty yet
          </span>
        )}
      </div>
      <p className="mt-3 text-sm leading-6 text-stone-500">{meta.note}</p>
    </div>
  );
}

function TraitReadout({
  palette,
  traits,
}: {
  palette: {
    accent: string;
    highlight: string;
  };
  traits: ReturnType<typeof normalizeTraitProfile>;
}) {
  return (
    <div className="space-y-4">
      {traitAxes.map((axis) => {
        const value = traits[axis.key];

        return (
          <div key={axis.key} className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-stone-900">{axis.label}</p>
              <span className="rounded-full border border-stone-200/80 bg-stone-100 px-3 py-1 text-xs text-stone-600">
                {describeTraitBalance(value, axis.leftLabel, axis.rightLabel)}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="min-w-16 text-xs uppercase tracking-[0.22em] text-stone-500">{axis.leftLabel}</span>
              <div className="relative h-2 flex-1 rounded-full bg-stone-200">
                <div
                  className="absolute top-1/2 size-4 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_6px_16px_rgba(79,65,49,0.2)]"
                  style={{
                    left: `calc(${value}% - 0.5rem)`,
                    background: `linear-gradient(135deg, ${palette.accent}, ${palette.highlight})`,
                  }}
                />
              </div>
              <span className="min-w-16 text-right text-xs uppercase tracking-[0.22em] text-stone-500">
                {axis.rightLabel}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NavigationRail({
  activeScreen,
  counts,
  onChange,
}: {
  activeScreen: AppScreen;
  counts: ScreenCounterMap;
  onChange: (screen: AppScreen) => void;
}) {
  return (
    <SurfaceCard>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Workspace map</p>
          <h2 className="mt-2 font-serif text-3xl text-stone-900">Move through one world at a time</h2>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            The app is grouped in the same order you build a reality: core truth, lived time, then the world around it.
          </p>
        </div>
        <Compass className="mt-1 size-5 text-stone-400" />
      </div>

      <div className="mt-6 space-y-4">
        {screenGroups.map((group) => (
          <div key={group.id} className="rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-4">
            <p className="text-[0.68rem] uppercase tracking-[0.24em] text-stone-500">{group.label}</p>
            <p className="mt-2 text-sm leading-6 text-stone-600">{group.description}</p>

            <div className="mt-4 space-y-2">
              {group.screens.map((screenId) => {
                const screen = screenDetails[screenId];
                const Icon = screen.icon;
                const active = screenId === activeScreen;
                const count = counts[screenId];

                return (
                  <button
                    key={screenId}
                    className={cx(
                      "flex w-full items-start gap-3 rounded-[1.3rem] border px-4 py-3 text-left transition",
                      active
                        ? "border-stone-900 bg-stone-900 text-stone-50"
                        : "border-stone-200/70 bg-white/70 text-stone-800 hover:bg-white",
                    )}
                    onClick={() => onChange(screenId)}
                    type="button"
                  >
                    <span
                      className={cx(
                        "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full",
                        active ? "bg-white/14 text-stone-50" : "bg-stone-100 text-stone-600",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-3">
                        <span className="block text-sm font-medium">{screen.label}</span>
                        {count ? (
                          <span
                            className={cx(
                              "rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]",
                              active ? "bg-white/16 text-stone-50" : "bg-stone-100 text-stone-500",
                            )}
                          >
                            {count}
                          </span>
                        ) : null}
                      </span>
                      <span
                        className={cx(
                          "mt-1 block text-sm leading-6",
                          active ? "text-stone-100/82" : "text-stone-500",
                        )}
                      >
                        {screen.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </SurfaceCard>
  );
}

function CompactScreenSwitcher({
  activeScreen,
  counts,
  onChange,
}: {
  activeScreen: AppScreen;
  counts: ScreenCounterMap;
  onChange: (screen: AppScreen) => void;
}) {
  const activeGroupId =
    screenGroups.find((group) => group.screens.includes(activeScreen))?.id ?? screenGroups[0].id;
  const [visibleGroupId, setVisibleGroupId] = useState<string | null>(null);
  const visibleGroup =
    screenGroups.find((group) => group.id === (visibleGroupId ?? activeGroupId)) ?? screenGroups[0];
  const visibleScreens = screenOrder.filter((screenId) => visibleGroup.screens.includes(screenId));

  return (
    <SurfaceCard className="lg:hidden">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Workspace switcher</p>
          <h2 className="mt-2 font-serif text-2xl text-stone-900">{visibleGroup.label}</h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">{visibleGroup.description}</p>
        </div>
        <span className="rounded-full border border-stone-200/80 bg-white/75 px-3 py-1 text-xs uppercase tracking-[0.22em] text-stone-500">
          {screenDetails[activeScreen].label}
        </span>
      </div>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
        {screenGroups.map((group) => {
          const active = group.id === visibleGroup.id;

          return (
            <button
              key={group.id}
              className={cx(
                "shrink-0 rounded-full border px-4 py-2 text-sm transition",
                active
                  ? "border-stone-900 bg-stone-900 text-stone-50"
                  : "border-stone-200/70 bg-white/70 text-stone-600 hover:bg-white",
              )}
              onClick={() => setVisibleGroupId(group.id)}
              type="button"
            >
              {group.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {visibleScreens.map((screenId) => {
          const screen = screenDetails[screenId];
          const Icon = screen.icon;
          const active = screenId === activeScreen;
          const count = counts[screenId];

          return (
            <button
              key={screenId}
              className={cx(
                "rounded-[1.35rem] border px-4 py-4 text-left transition",
                active
                  ? "border-stone-900 bg-stone-900 text-stone-50"
                  : "border-stone-200/70 bg-white/72 text-stone-700 hover:bg-white",
              )}
              onClick={() => {
                setVisibleGroupId(
                  screenGroups.find((group) => group.screens.includes(screenId))?.id ?? null,
                );
                onChange(screenId);
              }}
              type="button"
            >
              <div className="flex items-start gap-3">
                <span
                  className={cx(
                    "mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full",
                    active ? "bg-white/14 text-stone-50" : "bg-stone-100 text-stone-600",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-3">
                    <span className="block text-sm font-medium">{screen.label}</span>
                    {count ? (
                      <span
                        className={cx(
                          "rounded-full px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]",
                          active ? "bg-white/16 text-stone-50" : "bg-stone-100 text-stone-500",
                        )}
                      >
                        {count}
                      </span>
                    ) : null}
                  </span>
                  <span className={cx("mt-1 block text-sm leading-6", active ? "text-stone-100/82" : "text-stone-500")}>
                    {screen.description}
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </SurfaceCard>
  );
}

function WorkspaceHeader({
  activeScreen,
  activePalette,
  selectedDrName,
  drCurrentDate,
  stats,
  onChange,
}: {
  activeScreen: AppScreen;
  activePalette: {
    background: string;
    surface: string;
    accent: string;
    highlight: string;
  };
  selectedDrName: string;
  drCurrentDate: string;
  stats: Array<{ label: string; value: string }>;
  onChange: (screen: AppScreen) => void;
}) {
  const screen = screenDetails[activeScreen];
  const Icon = screen.icon;
  const activeGroup = screenGroups.find((group) => group.screens.includes(activeScreen));

  return (
    <SurfaceCard className="overflow-hidden">
      <div
        className="rounded-[1.85rem] border border-[rgba(197,164,116,0.18)] p-5 sm:p-6"
        style={{
          background: `linear-gradient(145deg, rgba(22,16,13,0.92), rgba(37,27,21,0.84) 45%, ${activePalette.accent}26 100%)`,
        }}
      >
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/70 bg-white/55 px-3 py-1 text-[0.68rem] uppercase tracking-[0.24em] text-stone-600">
                {activeGroup?.label ?? screen.group}
              </span>
              <span className="rounded-full border border-white/70 bg-white/55 px-3 py-1 text-[0.68rem] uppercase tracking-[0.24em] text-stone-600">
                {selectedDrName}
              </span>
              <span className="rounded-full border border-white/70 bg-white/55 px-3 py-1 text-[0.68rem] uppercase tracking-[0.24em] text-stone-600">
                {formatWorldDateLabel(drCurrentDate)}
              </span>
            </div>

            <div className="mt-4 flex items-start gap-4">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-stone-900 text-stone-50 shadow-[0_18px_40px_rgba(60,50,40,0.16)]">
                <Icon className="size-6" />
              </span>

              <div>
                <p className="text-xs uppercase tracking-[0.26em] text-stone-500">
                  {selectedDrName} | {formatWorldDateLabel(drCurrentDate)}
                </p>
                <h2 className="font-serif text-4xl text-stone-900 sm:text-5xl">{screen.label}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-600">{screen.description}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {stats.map((stat) => (
              <StatPill key={stat.label} label={stat.label} value={stat.value} />
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Related workspaces</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {screen.relatedScreens.map((screenId) => {
                const related = screenDetails[screenId];
                const RelatedIcon = related.icon;

                return (
                  <button
                    key={screenId}
                    className="flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/68 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                    onClick={() => onChange(screenId)}
                    type="button"
                  >
                    <RelatedIcon className="size-4" />
                    {related.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-w-md rounded-[1.5rem] border border-stone-200/70 bg-white/65 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-stone-500">How to use this area</p>
            <p className="mt-2 text-sm leading-7 text-stone-600">{screen.focusHint}</p>
          </div>
        </div>
      </div>
    </SurfaceCard>
  );
}

function BottomNav({
  activeScreen,
  onChange,
  onQuickCreate,
}: {
  activeScreen: AppScreen;
  onChange: (screen: AppScreen) => void;
  onQuickCreate: () => void;
}) {
  return (
    <nav className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-between rounded-[1.8rem] border border-[rgba(189,156,109,0.18)] bg-[rgba(24,17,14,0.94)] px-3 py-2 shadow-[0_18px_50px_rgba(0,0,0,0.32)] backdrop-blur-xl lg:hidden">
      {mobilePrimaryScreens.slice(0, 2).map((screenId) => {
        const screen = screenDetails[screenId];
        const Icon = screen.icon;
        const active = activeScreen === screenId;

        return (
          <button
            key={screenId}
            className={cx(
              "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-full px-2 py-2 text-[11px] transition",
              active ? "bg-stone-900 text-stone-50" : "text-stone-500",
            )}
            onClick={() => onChange(screenId)}
            type="button"
          >
            <Icon className="size-4" />
            <span className="truncate">{screen.label}</span>
          </button>
        );
      })}

      <button
        aria-label="Quick create"
        className="mx-2 flex size-14 shrink-0 items-center justify-center rounded-full bg-stone-900 text-stone-50 shadow-[0_12px_35px_rgba(74,63,49,0.24)] transition hover:bg-stone-700"
        onClick={onQuickCreate}
        type="button"
      >
        <Plus className="size-5" />
      </button>

      {mobilePrimaryScreens.slice(2).map((screenId) => {
        const screen = screenDetails[screenId];
        const Icon = screen.icon;
        const active = activeScreen === screenId;

        return (
          <button
            key={screenId}
            className={cx(
              "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-full px-2 py-2 text-[11px] transition",
              active ? "bg-stone-900 text-stone-50" : "text-stone-500",
            )}
            onClick={() => onChange(screenId)}
            type="button"
          >
            <Icon className="size-4" />
            <span className="truncate">{screen.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

function CommandPalette({
  items,
  onClose,
  onQueryChange,
  query,
}: {
  items: CommandPaletteItem[];
  onClose: () => void;
  onQueryChange: (value: string) => void;
  query: string;
}) {
  const firstItem = items[0];
  const groupedItems = Array.from(
    items.reduce((map, item) => {
      const bucket = map.get(item.section) ?? [];
      bucket.push(item);
      map.set(item.section, bucket);
      return map;
    }, new Map<string, CommandPaletteItem[]>()),
  );

  return (
    <>
      <button
        aria-label="Close command palette"
        className="fixed inset-0 z-40 bg-[rgba(8,6,5,0.62)] backdrop-blur-[3px]"
        onClick={onClose}
        type="button"
      />

      <div className="fixed inset-x-4 top-6 z-50 mx-auto w-full max-w-4xl">
        <div className="rounded-[2rem] border border-[rgba(197,164,116,0.24)] bg-[linear-gradient(180deg,rgba(33,24,19,0.96),rgba(22,16,13,0.96))] p-5 shadow-[0_35px_120px_rgba(0,0,0,0.45)] backdrop-blur-xl">
          <div className="flex items-center gap-3 rounded-[1.4rem] border border-[rgba(197,164,116,0.2)] bg-[rgba(45,32,25,0.84)] px-4 py-3">
            <Search className="size-4 text-[#c7b08d]" />
            <form
              className="flex-1"
              onSubmit={(event) => {
                event.preventDefault();
                if (firstItem) {
                  firstItem.onSelect();
                }
              }}
            >
              <input
                autoFocus
                className="w-full bg-transparent text-sm text-[#f4ead9] outline-none placeholder:text-[#9b876d]"
                onChange={(event) => onQueryChange(event.target.value)}
                placeholder="Search worlds, screens, scenes, people, and quick actions..."
                value={query}
              />
            </form>
            <button
              className="rounded-full border border-[rgba(197,164,116,0.24)] bg-[rgba(79,57,41,0.65)] px-3 py-1 text-xs uppercase tracking-[0.22em] text-[#ccb491] transition hover:bg-[rgba(96,68,48,0.72)]"
              onClick={onClose}
              type="button"
            >
              Esc
            </button>
          </div>

          <div className="mt-5 max-h-[70vh] space-y-5 overflow-y-auto pr-1">
            {groupedItems.length ? (
              groupedItems.map(([section, sectionItems]) => (
                <div key={section}>
                  <p className="text-[0.68rem] uppercase tracking-[0.24em] text-[#a99478]">{section}</p>
                  <div className="mt-3 grid gap-3">
                    {sectionItems.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          className="rounded-[1.45rem] border border-[rgba(197,164,116,0.16)] bg-[rgba(56,40,31,0.78)] p-4 text-left transition hover:bg-[rgba(70,50,38,0.84)]"
                          onClick={item.onSelect}
                          type="button"
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-[rgba(18,12,10,0.78)] text-[#e7d8c2]">
                              <Icon className="size-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <p className="font-medium text-[#f6ead8]">{item.label}</p>
                                {item.meta ? (
                                  <span className="rounded-full border border-[rgba(197,164,116,0.16)] bg-[rgba(22,16,13,0.68)] px-3 py-1 text-[0.68rem] uppercase tracking-[0.2em] text-[#a99478]">
                                    {item.meta}
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-2 text-sm leading-7 text-[#cbb89f]">{item.description}</p>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] border border-[rgba(197,164,116,0.18)] bg-[rgba(45,32,25,0.8)] p-5 text-sm leading-7 text-[#c8b69d]">
                Nothing matched this search yet. Try a screen name, a person, a place, or “new scene”.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function QuickCreateTray({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (screen: "diary" | "calendar" | "scenes" | "people" | "locations" | "timeline" | "music" | "school") => void;
}) {
  const quickActions = [
    {
      screen: "diary" as const,
      label: "Diary entry",
      description: "Capture what happened and how it felt.",
      icon: NotebookPen,
    },
    {
      screen: "calendar" as const,
      label: "Calendar event",
      description: "Place something in time and connect it to the day.",
      icon: CalendarDays,
    },
    {
      screen: "scenes" as const,
      label: "Scene draft",
      description: "Open the writing studio and keep the story moving.",
      icon: Drama,
    },
    {
      screen: "people" as const,
      label: "Character",
      description: "Add a person and stop the world feeling empty.",
      icon: Users,
    },
    {
      screen: "locations" as const,
      label: "Location",
      description: "Give the DR another place it can actually happen in.",
      icon: MapPinned,
    },
    {
      screen: "timeline" as const,
      label: "Goal or milestone",
      description: "Push the longer arc forward with a clear target or turning point.",
      icon: Compass,
    },
    {
      screen: "music" as const,
      label: "Track",
      description: "Add the song that makes the current mood legible.",
      icon: Disc3,
    },
    {
      screen: "school" as const,
      label: "School block",
      description: "Create a course, timetable block, or assignment for the week.",
      icon: GraduationCap,
    },
  ];

  return (
    <>
      <button
        aria-label="Close quick create"
        className="fixed inset-0 z-30 bg-[rgba(41,34,26,0.18)] backdrop-blur-[1px] lg:hidden"
        onClick={onClose}
        type="button"
      />

      <div className="fixed inset-x-4 bottom-24 z-40 lg:hidden">
        <div className="rounded-[2rem] border border-[rgba(189,156,109,0.18)] bg-[linear-gradient(180deg,rgba(31,22,17,0.96),rgba(24,17,14,0.96))] p-5 shadow-[0_26px_70px_rgba(0,0,0,0.36)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Quick create</p>
              <h2 className="mt-2 font-serif text-3xl text-stone-900">Begin from the center</h2>
              <p className="mt-2 text-sm leading-7 text-stone-600">
                Start the next memory, event, or scene without searching for the right screen first.
              </p>
            </div>

            <button
              className="rounded-full border border-stone-200/80 bg-white/80 px-4 py-2 text-sm text-stone-600 transition hover:bg-white"
              onClick={onClose}
              type="button"
            >
              Close
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  key={action.screen}
                  className="rounded-[1.5rem] border border-stone-200/70 bg-white/78 p-4 text-left transition hover:bg-white"
                  onClick={() => onCreate(action.screen)}
                  type="button"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-stone-900 text-stone-50">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="font-medium text-stone-900">{action.label}</p>
                      <p className="mt-1 text-sm leading-6 text-stone-600">{action.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

function LockOverlay({
  onUnlock,
}: {
  onUnlock: (pin: string) => Promise<boolean>;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <div className="lifa-dark-academia fixed inset-0 z-40 flex items-center justify-center bg-[rgba(37,30,22,0.45)] px-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-[2rem] border border-[rgba(197,164,116,0.18)] bg-[linear-gradient(180deg,rgba(27,19,15,0.96),rgba(21,15,12,0.96))] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.42)]">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-stone-900 text-stone-50">
            <Lock className="size-5" />
          </span>
          <div>
            <p className="text-sm uppercase tracking-[0.26em] text-stone-500">App lock</p>
            <h2 className="font-serif text-3xl text-stone-900">Unlock your notebook</h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-7 text-stone-600">
          Sensitive writing is encrypted locally. Enter your PIN to reveal diary entries and scene drafts.
        </p>

        <form
          className="mt-6 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setIsSubmitting(true);
            setError(null);

            const unlocked = await onUnlock(pin);
            if (!unlocked) {
              setError("That PIN does not match this device.");
            }

            setIsSubmitting(false);
          }}
        >
          <input
            className="w-full rounded-[1.2rem] border border-stone-200/80 bg-white/90 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-400"
            onChange={(event) => setPin(event.target.value)}
            placeholder="Enter lock PIN"
            type="password"
            value={pin}
          />

          {error ? <p className="text-sm text-rose-700">{error}</p> : null}

          <button
            className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting || pin.length < 4}
            type="submit"
          >
            {isSubmitting ? "Checking PIN..." : "Unlock app"}
          </button>
        </form>
      </div>
    </div>
  );
}

export function LifaShell() {
  const activeScreen = useUiStore((state) => state.activeScreen);
  const selectedDrId = useUiStore((state) => state.selectedDrId);
  const selectedDate = useUiStore((state) => state.selectedDate);
  const selectedSceneId = useUiStore((state) => state.selectedSceneId);
  const sessionPin = useUiStore((state) => state.sessionPin);
  const setActiveScreen = useUiStore((state) => state.setActiveScreen);
  const setSelectedDate = useUiStore((state) => state.setSelectedDate);
  const setSelectedDrId = useUiStore((state) => state.setSelectedDrId);
  const setSelectedSceneId = useUiStore((state) => state.setSelectedSceneId);
  const unlockApp = useUiStore((state) => state.unlockApp);
  const lockApp = useUiStore((state) => state.lockApp);

  const [booted, setBooted] = useState(false);
  const [diaryQuery, setDiaryQuery] = useState("");
  const [diaryFilter, setDiaryFilter] = useState<"all" | "favorites" | DiaryEntryType>("all");
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installState, setInstallState] = useState<"idle" | "available" | "installed">("idle");
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator === "undefined" ? true : navigator.onLine,
  );
  const [decryptedBodies, setDecryptedBodies] = useState<Record<string, string>>({});
  const [decryptedScenes, setDecryptedScenes] = useState<Record<string, string>>({});
  const [selectedDiaryEntryId, setSelectedDiaryEntryId] = useState<string | null>(null);
  const [isEditingDiary, setIsEditingDiary] = useState(false);
  const [selectedScriptSectionId, setSelectedScriptSectionId] = useState<string | null>(null);
  const [isCreatingScriptSection, setIsCreatingScriptSection] = useState(false);
  const [editingDrId, setEditingDrId] = useState<string | null>(null);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);
  const [isEditingCharacter, setIsEditingCharacter] = useState(false);
  const [editingRelationshipId, setEditingRelationshipId] = useState<string | null>(null);
  const [selectedFamilyMemberId, setSelectedFamilyMemberId] = useState<string | null>(null);
  const [isEditingFamilyMember, setIsEditingFamilyMember] = useState(false);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [calendarCategoryFilter, setCalendarCategoryFilter] = useState<"all" | EventCategory>("all");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [isEditingEvent, setIsEditingEvent] = useState(false);
  const [sceneModeFilter, setSceneModeFilter] = useState<"all" | SceneMode>("all");
  const [sceneCollectionFilter, setSceneCollectionFilter] = useState<string>("all");
  const [isEditingScene, setIsEditingScene] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editingMilestoneId, setEditingMilestoneId] = useState<string | null>(null);
  const [editingWardrobeId, setEditingWardrobeId] = useState<string | null>(null);
  const [editingTransactionId, setEditingTransactionId] = useState<string | null>(null);
  const [editingBelongingId, setEditingBelongingId] = useState<string | null>(null);
  const [editingFameContactId, setEditingFameContactId] = useState<string | null>(null);
  const [selectedFameThreadId, setSelectedFameThreadId] = useState<string | null>(null);
  const [isEditingFameThread, setIsEditingFameThread] = useState(false);
  const [editingFamePostId, setEditingFamePostId] = useState<string | null>(null);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [editingAssignmentId, setEditingAssignmentId] = useState<string | null>(null);
  const [editingYearbookId, setEditingYearbookId] = useState<string | null>(null);
  const [editingReportCardId, setEditingReportCardId] = useState<string | null>(null);
  const [selectedMusicTrackId, setSelectedMusicTrackId] = useState<string | null>(null);
  const [editingMusicTrackId, setEditingMusicTrackId] = useState<string | null>(null);
  const [draggingLocationId, setDraggingLocationId] = useState<string | null>(null);
  const [syncedDrDateId, setSyncedDrDateId] = useState<string | null>(null);
  const [selectedHomeModuleId, setSelectedHomeModuleId] = useState<ModuleId | null>(null);
  const [hoveredHomeModuleId, setHoveredHomeModuleId] = useState<ModuleId | null>(null);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState("");
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);

  const deferredDiaryQuery = useDeferredValue(diaryQuery.trim().toLowerCase());
  const deferredCommandQuery = useDeferredValue(commandQuery.trim().toLowerCase());

  const drs = useLiveQuery(() => db.drs.toArray(), []);
  const characters = useLiveQuery(() => db.characters.toArray(), []);
  const relationships = useLiveQuery(() => db.relationships.toArray(), []);
  const familyMembers = useLiveQuery(() => db.familyMembers.toArray(), []);
  const locations = useLiveQuery(() => db.locations.toArray(), []);
  const diaryEntries = useLiveQuery(() => db.diaryEntries.toArray(), []);
  const calendarEvents = useLiveQuery(() => db.calendarEvents.toArray(), []);
  const sceneCollections = useLiveQuery(() => db.sceneCollections.toArray(), []);
  const scenes = useLiveQuery(() => db.scenes.toArray(), []);
  const goals = useLiveQuery(() => db.goals.toArray(), []);
  const wardrobeItems = useLiveQuery(() => db.wardrobeItems.toArray(), []);
  const belongingItems = useLiveQuery(() => db.belongingItems.toArray(), []);
  const walletTransactions = useLiveQuery(() => db.walletTransactions.toArray(), []);
  const schoolCourses = useLiveQuery(() => db.schoolCourses.toArray(), []);
  const schoolSessions = useLiveQuery(() => db.schoolSessions.toArray(), []);
  const schoolAssignments = useLiveQuery(() => db.schoolAssignments.toArray(), []);
  const schoolYearbookEntries = useLiveQuery(() => db.schoolYearbookEntries.toArray(), []);
  const schoolReportCards = useLiveQuery(() => db.schoolReportCards.toArray(), []);
  const timelineMilestones = useLiveQuery(() => db.timelineMilestones.toArray(), []);
  const fameContacts = useLiveQuery(() => db.fameContacts.toArray(), []);
  const fameThreads = useLiveQuery(() => db.fameThreads.toArray(), []);
  const famePosts = useLiveQuery(() => db.famePosts.toArray(), []);
  const musicTracks = useLiveQuery(() => db.musicTracks.toArray(), []);
  const securityRecords = useLiveQuery(() => db.security.toArray(), []);

  const security = securityRecords?.[0] as SecurityConfig | undefined;

  useEffect(() => {
    void ensureSeedData().then(() => setBooted(true));
  }, []);

  useEffect(() => {
    if (!drs?.length) {
      return;
    }

    if (!selectedDrId) {
      setSelectedDrId(drs.find((dr) => dr.active)?.id ?? drs[0].id);
    }
  }, [drs, selectedDrId, setSelectedDrId]);

  useEffect(() => {
    setIsQuickCreateOpen(false);
  }, [activeScreen, selectedDrId]);

  useEffect(() => {
    if (isQuickCreateOpen) {
      setIsCommandPaletteOpen(false);
    }
  }, [isQuickCreateOpen]);

  useEffect(() => {
    setIsCommandPaletteOpen(false);
    setCommandQuery("");
  }, [activeScreen, selectedDrId]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsQuickCreateOpen(false);
        setIsCommandPaletteOpen(true);
      }

      if (event.key === "Escape") {
        setIsCommandPaletteOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (activeScreen !== "script" && isCreatingScriptSection) {
      setIsCreatingScriptSection(false);
    }
  }, [activeScreen, isCreatingScriptSection]);

  useEffect(() => {
    if (activeScreen !== "drs" && editingDrId) {
      setEditingDrId(null);
    }
  }, [activeScreen, editingDrId]);

  useEffect(() => {
    if (!scenes?.length || selectedSceneId) {
      return;
    }

    setSelectedSceneId(scenes[0].id);
  }, [scenes, selectedSceneId, setSelectedSceneId]);

  useEffect(() => {
    if (!diaryEntries?.length || selectedDiaryEntryId) {
      return;
    }

    setSelectedDiaryEntryId(diaryEntries[0].id);
  }, [diaryEntries, selectedDiaryEntryId]);

  useEffect(() => {
    if (!familyMembers?.length || selectedFamilyMemberId) {
      return;
    }

    setSelectedFamilyMemberId(familyMembers[0].id);
  }, [familyMembers, selectedFamilyMemberId]);

  useEffect(() => {
    if (!fameThreads?.length || selectedFameThreadId) {
      return;
    }

    setSelectedFameThreadId(fameThreads[0].id);
  }, [fameThreads, selectedFameThreadId]);

  useEffect(() => {
    const syncStatus = () => setIsOnline(window.navigator.onLine);

    window.addEventListener("online", syncStatus);
    window.addEventListener("offline", syncStatus);

    return () => {
      window.removeEventListener("online", syncStatus);
      window.removeEventListener("offline", syncStatus);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    void navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
  }, []);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event) => {
      const promptEvent = event as BeforeInstallPromptEvent;
      promptEvent.preventDefault();
      setInstallPrompt(promptEvent);
      setInstallState("available");
    };

    const onInstalled = () => {
      setInstallState("installed");
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!security) {
      return;
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        lockApp();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [lockApp, security]);

  useEffect(() => {
    let cancelled = false;

    async function hydrateDiaryBodies() {
      if (!diaryEntries?.length) {
        setDecryptedBodies({});
        return;
      }

      const nextBodies: Record<string, string> = {};

      for (const entry of diaryEntries) {
        if (entry.encryptedBody && security?.salt && sessionPin) {
          nextBodies[entry.id] = await decryptText(entry.encryptedBody, sessionPin, security.salt);
        } else {
          nextBodies[entry.id] = entry.body ?? "";
        }
      }

      if (!cancelled) {
        setDecryptedBodies(nextBodies);
      }
    }

    void hydrateDiaryBodies();

    return () => {
      cancelled = true;
    };
  }, [diaryEntries, security?.salt, sessionPin]);

  useEffect(() => {
    let cancelled = false;

    async function hydrateScenes() {
      if (!scenes?.length) {
        setDecryptedScenes({});
        return;
      }

      const nextScenes: Record<string, string> = {};

      for (const scene of scenes) {
        if (scene.encryptedScriptText && security?.salt && sessionPin) {
          nextScenes[scene.id] = await decryptText(scene.encryptedScriptText, sessionPin, security.salt);
        } else {
          nextScenes[scene.id] = scene.scriptText ?? "";
        }
      }

      if (!cancelled) {
        setDecryptedScenes(nextScenes);
      }
    }

    void hydrateScenes();

    return () => {
      cancelled = true;
    };
  }, [scenes, security?.salt, sessionPin]);

  const selectedDr = drs?.find((dr) => dr.id === selectedDrId) ?? drs?.find((dr) => dr.active) ?? drs?.[0];
  const editingDr = drs?.find((dr) => dr.id === editingDrId);
  const drCurrentDate = selectedDr?.currentDate ?? todayIsoDate();
  const selectedDrTraits = normalizeTraitProfile(selectedDr?.selfTraits);
  const selectedDiaryEntries = diaryEntries
    ?.filter((entry) => entry.drId === selectedDr?.id)
    .sort((left, right) => right.date.localeCompare(left.date) || right.createdAt.localeCompare(left.createdAt));
  const selectedEvents = calendarEvents
    ?.filter((event) => event.drId === selectedDr?.id)
    .sort((left, right) => left.date.localeCompare(right.date) || left.startTime.localeCompare(right.startTime));
  const selectedScenes = scenes
    ?.filter((scene) => scene.drId === selectedDr?.id)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  const selectedGoals = goals?.filter((goal) => goal.drId === selectedDr?.id);
  const selectedCharacters = characters?.filter((character) => character.drId === selectedDr?.id);
  const selectedRelationships = relationships?.filter((relationship) => relationship.drId === selectedDr?.id);
  const selectedFamilyMembers = familyMembers
    ?.filter((member) => member.drId === selectedDr?.id)
    .sort((left, right) => left.name.localeCompare(right.name));
  const selectedLocations = locations?.filter((location) => location.drId === selectedDr?.id);
  const selectedCollections = sceneCollections
    ?.filter((collection) => collection.drId === selectedDr?.id)
    .sort((left, right) => left.order - right.order);
  const selectedWardrobe = wardrobeItems
    ?.filter((item) => item.drId === selectedDr?.id)
    .sort((left, right) => left.name.localeCompare(right.name));
  const selectedBelongings = belongingItems
    ?.filter((item) => item.drId === selectedDr?.id)
    .sort((left, right) => left.name.localeCompare(right.name));
  const selectedTransactions = walletTransactions
    ?.filter((transaction) => transaction.drId === selectedDr?.id)
    .sort((left, right) => right.date.localeCompare(left.date));
  const selectedCourses = schoolCourses
    ?.filter((course) => course.drId === selectedDr?.id)
    .sort((left, right) => left.name.localeCompare(right.name));
  const selectedSchoolSessions = schoolSessions
    ?.filter((session) => session.drId === selectedDr?.id)
    .sort(
      (left, right) =>
        left.weekday.localeCompare(right.weekday) || left.startTime.localeCompare(right.startTime),
    );
  const selectedAssignments = schoolAssignments
    ?.filter((assignment) => assignment.drId === selectedDr?.id)
    .sort((left, right) => left.dueDate.localeCompare(right.dueDate));
  const selectedYearbookEntries = schoolYearbookEntries
    ?.filter((entry) => entry.drId === selectedDr?.id)
    .sort((left, right) => left.name.localeCompare(right.name));
  const selectedReportCards = schoolReportCards
    ?.filter((card) => card.drId === selectedDr?.id)
    .sort(
      (left, right) =>
        left.term.localeCompare(right.term) ||
        (findById(selectedCourses, left.courseId)?.name ?? "").localeCompare(
          findById(selectedCourses, right.courseId)?.name ?? "",
        ),
    );
  const selectedMilestones = timelineMilestones
    ?.filter((milestone) => milestone.drId === selectedDr?.id)
    .sort((left, right) => left.date.localeCompare(right.date));
  const selectedFameContacts = fameContacts
    ?.filter((contact) => contact.drId === selectedDr?.id)
    .sort((left, right) => left.name.localeCompare(right.name));
  const selectedFameThreads = fameThreads
    ?.filter((thread) => thread.drId === selectedDr?.id)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  const selectedFamePosts = famePosts
    ?.filter((post) => post.drId === selectedDr?.id)
    .sort((left, right) => right.date.localeCompare(left.date));
  const selectedMusicTracks = musicTracks
    ?.filter((track) => track.drId === selectedDr?.id)
    .sort((left, right) => right.listenedOn.localeCompare(left.listenedOn) || left.title.localeCompare(right.title));

  useEffect(() => {
    if (!selectedDr?.modules.length) {
      setSelectedHomeModuleId(null);
      setHoveredHomeModuleId(null);
      return;
    }

    if (!selectedHomeModuleId || !selectedDr.modules.includes(selectedHomeModuleId)) {
      setSelectedHomeModuleId(selectedDr.modules[0]);
    }
    if (hoveredHomeModuleId && !selectedDr.modules.includes(hoveredHomeModuleId)) {
      setHoveredHomeModuleId(null);
    }
  }, [hoveredHomeModuleId, selectedDr?.id, selectedDr?.modules, selectedHomeModuleId]);

  useEffect(() => {
    if (!selectedDr?.id) {
      return;
    }

    if (selectedDr.id !== syncedDrDateId) {
      setSelectedDate(selectedDr.currentDate ?? todayIsoDate());
      setSyncedDrDateId(selectedDr.id);
    }
  }, [selectedDr?.currentDate, selectedDr?.id, setSelectedDate, syncedDrDateId]);

  const diaryTypeOptions = Array.from(new Set((selectedDiaryEntries ?? []).map((entry) => entry.type)));
  const eventCategoryOptions = Array.from(new Set((selectedEvents ?? []).map((event) => event.category)));
  const sceneModeOptions = Array.from(new Set((selectedScenes ?? []).map((scene) => scene.mode)));

  const filteredDiaryEntries =
    selectedDiaryEntries?.filter((entry) => {
      if (diaryFilter === "favorites" && !entry.favorite) {
        return false;
      }

      if (diaryFilter !== "all" && diaryFilter !== "favorites" && entry.type !== diaryFilter) {
        return false;
      }

      if (!deferredDiaryQuery) {
        return true;
      }

      const haystack = `${entry.title} ${entry.mood} ${getDiaryBody(entry, decryptedBodies)}`.toLowerCase();
      return haystack.includes(deferredDiaryQuery);
    }) ?? [];
  const filteredCalendarEvents =
    selectedEvents?.filter((event) => {
      if (calendarCategoryFilter === "all") {
        return true;
      }

      return event.category === calendarCategoryFilter;
    }) ?? [];
  const filteredScenes =
    selectedScenes?.filter((scene) => {
      if (sceneModeFilter !== "all" && scene.mode !== sceneModeFilter) {
        return false;
      }

      if (sceneCollectionFilter !== "all" && scene.collectionId !== sceneCollectionFilter) {
        return false;
      }

      return true;
    }) ?? [];

  const activeDiaryEntry =
    filteredDiaryEntries.find((entry) => entry.id === selectedDiaryEntryId) ?? filteredDiaryEntries[0];
  const activeScene = filteredScenes.find((scene) => scene.id === selectedSceneId) ?? filteredScenes[0];
  const activeScriptSection =
    selectedDr?.scriptSections.find((section) => section.id === selectedScriptSectionId) ??
    selectedDr?.scriptSections[0];
  const activeCharacter =
    selectedCharacters?.find((character) => character.id === selectedCharacterId) ?? selectedCharacters?.[0];
  const activeFamilyMember =
    selectedFamilyMembers?.find((member) => member.id === selectedFamilyMemberId) ?? selectedFamilyMembers?.[0];
  const rootFamilyMembers =
    selectedFamilyMembers?.filter((member) => member.parentIds.length === 0) ?? [];
  const activeFamilyParents =
    selectedFamilyMembers?.filter((member) => activeFamilyMember?.parentIds.includes(member.id)) ?? [];
  const activeFamilyChildren =
    selectedFamilyMembers?.filter((member) => member.parentIds.includes(activeFamilyMember?.id ?? "")) ?? [];
  const activeCharacterRelationships =
    selectedRelationships?.filter(
      (relationship) =>
        relationship.fromCharacterId === activeCharacter?.id || relationship.toCharacterId === activeCharacter?.id,
    ) ?? [];
  const activeLocation =
    selectedLocations?.find((location) => location.id === selectedLocationId) ?? selectedLocations?.[0];
  const childLocations =
    selectedLocations?.filter((location) => location.parentId === activeLocation?.id) ?? [];
  const diaryAtLocation =
    selectedDiaryEntries?.filter((entry) => entry.locationId === activeLocation?.id) ?? [];
  const eventsAtLocation =
    selectedEvents?.filter((event) => event.locationId === activeLocation?.id) ?? [];
  const scenesAtLocation =
    selectedScenes?.filter((scene) => scene.locationId === activeLocation?.id) ?? [];
  const milestonesAtLocation =
    selectedMilestones?.filter((milestone) => milestone.locationId === activeLocation?.id) ?? [];
  const belongingsAtLocation =
    selectedBelongings?.filter((item) => item.locationId === activeLocation?.id) ?? [];
  const activeFameThread =
    selectedFameThreads?.find((thread) => thread.id === selectedFameThreadId) ?? selectedFameThreads?.[0];
  const activeFameContact = findById(selectedFameContacts, activeFameThread?.contactId);
  const editingRelationship = findById(selectedRelationships, editingRelationshipId);
  const editingGoal = findById(selectedGoals, editingGoalId);
  const editingMilestone = findById(selectedMilestones, editingMilestoneId);
  const editingWardrobe = findById(selectedWardrobe, editingWardrobeId);
  const editingTransaction = findById(selectedTransactions, editingTransactionId);
  const editingBelonging = findById(selectedBelongings, editingBelongingId);
  const editingFameContact = findById(selectedFameContacts, editingFameContactId);
  const editingFamePost = findById(selectedFamePosts, editingFamePostId);
  const editingCourse = findById(selectedCourses, editingCourseId);
  const editingSession = findById(selectedSchoolSessions, editingSessionId);
  const editingAssignment = findById(selectedAssignments, editingAssignmentId);
  const editingYearbook = findById(selectedYearbookEntries, editingYearbookId);
  const editingReportCard = findById(selectedReportCards, editingReportCardId);
  const activeMusicTrack =
    selectedMusicTracks?.find((track) => track.id === selectedMusicTrackId) ?? selectedMusicTracks?.[0];
  const editingMusicTrack = findById(selectedMusicTracks, editingMusicTrackId);
  const activeCharacterTraits = normalizeTraitProfile(activeCharacter?.traits);
  const selectedDay = parseISO(selectedDate);
  const drNowDay = parseISO(drCurrentDate);
  const calendarDays = eachDayOfInterval({
    start: startOfWeek(startOfMonth(selectedDay), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(selectedDay), { weekStartsOn: 1 }),
  });
  const schoolBlocksForSelectedDay = buildSchoolCalendarBlocks(selectedDay, selectedSchoolSessions, selectedCourses);
  const schoolBlocksForDrNow = buildSchoolCalendarBlocks(drNowDay, selectedSchoolSessions, selectedCourses);

  const eventsForSelectedDay =
    filteredCalendarEvents.filter((event) => isSameDay(parseISO(event.date), selectedDay)) ?? [];
  const diaryForSelectedDay =
    selectedDiaryEntries?.filter((entry) => isSameDay(parseISO(entry.date), selectedDay)) ?? [];
  const scenesForSelectedDay = filteredScenes.filter(
    (scene) => scene.date && isSameDay(parseISO(scene.date), selectedDay),
  );
  const eventsForDrNow =
    filteredCalendarEvents.filter((event) => isSameDay(parseISO(event.date), drNowDay)) ?? [];
  const diaryForDrNow =
    selectedDiaryEntries?.filter((entry) => isSameDay(parseISO(entry.date), drNowDay)) ?? [];
  const scenesForDrNow = filteredScenes.filter((scene) => scene.date && isSameDay(parseISO(scene.date), drNowDay));
  const upcomingFilteredEvents = filteredCalendarEvents
    .filter((event) => event.date >= selectedDate)
    .slice(0, 4);
  const diaryMonthCount =
    selectedDiaryEntries?.filter((entry) => isSameMonth(parseISO(entry.date), selectedDay)).length ?? 0;
  const firstFilteredDiaryEntryId = filteredDiaryEntries[0]?.id ?? null;
  const isSelectedDiaryEntryVisible = selectedDiaryEntryId
    ? filteredDiaryEntries.some((entry) => entry.id === selectedDiaryEntryId)
    : false;
  const firstFilteredSceneId = filteredScenes[0]?.id ?? null;
  const isSelectedSceneVisible = selectedSceneId
    ? filteredScenes.some((scene) => scene.id === selectedSceneId)
    : false;
  const activeDiaryLocation = findById(selectedLocations, activeDiaryEntry?.locationId);
  const activeDiaryCharacterNames = activeDiaryEntry
    ? characterNamesForIds(activeDiaryEntry.characterIds, selectedCharacters)
    : "";
  const activeSceneCollection = findById(selectedCollections, activeScene?.collectionId);
  const activeCalendarEvent =
    eventsForSelectedDay.find((event) => event.id === selectedEventId) ?? eventsForSelectedDay[0];
  const activeEventLocation = findById(selectedLocations, activeCalendarEvent?.locationId);
  const activeEventCharacterNames = activeCalendarEvent
    ? characterNamesForIds(activeCalendarEvent.characterIds, selectedCharacters)
    : "";
  const activeSceneLocation = findById(selectedLocations, activeScene?.locationId);
  const activeSceneCharacterNames = activeScene
    ? characterNamesForIds(activeScene.characterIds, selectedCharacters)
    : "";
  const activeMusicScene = findById(selectedScenes, activeMusicTrack?.linkedSceneId);
  const selectedDayEventIds = eventsForSelectedDay.map((event) => event.id).join("|");
  const firstSelectedDayEventId = eventsForSelectedDay[0]?.id ?? null;
  const isSelectedEventVisible = selectedEventId
    ? eventsForSelectedDay.some((event) => event.id === selectedEventId)
    : false;
  const diaryInitialValues = activeDiaryEntry
    ? {
        title: activeDiaryEntry.title,
        date: activeDiaryEntry.date,
        time: activeDiaryEntry.time ?? "",
        type: activeDiaryEntry.type,
        mood: activeDiaryEntry.mood,
        weather: activeDiaryEntry.weather ?? "",
        body: getDiaryBody(activeDiaryEntry, decryptedBodies),
        favorite: activeDiaryEntry.favorite,
        characterIds: activeDiaryEntry.characterIds,
        locationId: activeDiaryEntry.locationId ?? "",
      }
    : undefined;
  const eventInitialValues = activeCalendarEvent
    ? {
        title: activeCalendarEvent.title,
        date: activeCalendarEvent.date,
        startTime: activeCalendarEvent.startTime,
        endTime: activeCalendarEvent.endTime,
        category: activeCalendarEvent.category,
        description: activeCalendarEvent.description,
        notes: activeCalendarEvent.notes ?? "",
        characterIds: activeCalendarEvent.characterIds,
        locationId: activeCalendarEvent.locationId ?? "",
      }
    : undefined;
  const sceneInitialValues = activeScene
    ? {
        title: activeScene.title,
        mode: activeScene.mode,
        date: activeScene.date ?? "",
        mood: activeScene.mood,
        scriptText: getSceneText(activeScene, decryptedScenes),
        outcome: activeScene.outcome ?? "",
        notes: activeScene.notes ?? "",
        characterIds: activeScene.characterIds,
        locationId: activeScene.locationId ?? "",
      }
    : undefined;
  const characterInitialValues = activeCharacter
    ? {
        name: activeCharacter.name,
        role: activeCharacter.role,
        relationship: activeCharacter.relationship,
        aesthetic: activeCharacter.aesthetic,
        description: activeCharacter.description,
        ...normalizeTraitProfile(activeCharacter.traits),
      }
    : undefined;
  const selfTraitInitialValues: TraitFormValues = selectedDrTraits;
  const drInitialValues = editingDr
    ? {
        templateId: "",
        includeStarterKit: false,
        name: editingDr.name,
        summary: editingDr.summary,
        note: editingDr.note,
        quote: editingDr.quote ?? "",
        coverLabel: editingDr.coverLabel,
        currentDate: editingDr.currentDate ?? todayIsoDate(),
        background: editingDr.palette.background,
        surface: editingDr.palette.surface,
        accent: editingDr.palette.accent,
        highlight: editingDr.palette.highlight,
      }
    : undefined;
  const relationshipInitialValues = editingRelationship
    ? {
        fromCharacterId: editingRelationship.fromCharacterId,
        toCharacterId: editingRelationship.toCharacterId,
        type: editingRelationship.type,
        strength: editingRelationship.strength,
        note: editingRelationship.note ?? "",
      }
    : undefined;
  const familyInitialValues = activeFamilyMember
    ? {
        name: activeFamilyMember.name,
        relation: activeFamilyMember.relation,
        branch: activeFamilyMember.branch,
        note: activeFamilyMember.note,
        parentIds: activeFamilyMember.parentIds,
        linkedCharacterId: activeFamilyMember.linkedCharacterId ?? "",
      }
    : undefined;
  const locationInitialValues = activeLocation
    ? {
        name: activeLocation.name,
        kind: activeLocation.kind,
        description: activeLocation.description,
        parentId: activeLocation.parentId ?? "",
      }
    : undefined;
  const goalInitialValues = editingGoal
    ? {
        title: editingGoal.title,
        progress: editingGoal.progress,
        targetDate: editingGoal.targetDate ?? "",
        linkedSceneIds: editingGoal.linkedSceneIds,
      }
    : undefined;
  const milestoneInitialValues = editingMilestone
    ? {
        title: editingMilestone.title,
        date: editingMilestone.date,
        description: editingMilestone.description,
        locationId: editingMilestone.locationId ?? "",
        linkedSceneIds: editingMilestone.linkedSceneIds,
      }
    : undefined;
  const wardrobeInitialValues = editingWardrobe
    ? {
        name: editingWardrobe.name,
        vibe: editingWardrobe.vibe,
        occasion: editingWardrobe.occasion,
        description: editingWardrobe.description,
        linkedSceneIds: editingWardrobe.linkedSceneIds,
      }
    : undefined;
  const transactionInitialValues = editingTransaction
    ? {
        title: editingTransaction.title,
        date: editingTransaction.date,
        amount: editingTransaction.amount,
        type: editingTransaction.type,
        category: editingTransaction.category,
        note: editingTransaction.note ?? "",
      }
    : undefined;
  const belongingInitialValues = editingBelonging
    ? {
        name: editingBelonging.name,
        category: editingBelonging.category,
        description: editingBelonging.description,
        locationId: editingBelonging.locationId ?? "",
        linkedSceneIds: editingBelonging.linkedSceneIds,
      }
    : undefined;
  const fameContactInitialValues = editingFameContact
    ? {
        name: editingFameContact.name,
        role: editingFameContact.role,
        handle: editingFameContact.handle,
        note: editingFameContact.note,
        linkedCharacterId: editingFameContact.linkedCharacterId ?? "",
      }
    : undefined;
  const fameThreadInitialValues = activeFameThread
    ? {
        contactId: activeFameThread.contactId ?? "",
        title: activeFameThread.title,
        preview: activeFameThread.preview,
        unread: activeFameThread.unread,
      }
    : undefined;
  const famePostInitialValues = editingFamePost
    ? {
        platform: editingFamePost.platform,
        caption: editingFamePost.caption,
        mood: editingFamePost.mood,
        date: editingFamePost.date,
        visibility: editingFamePost.visibility,
      }
    : undefined;
  const courseInitialValues = editingCourse
    ? {
        name: editingCourse.name,
        teacher: editingCourse.teacher,
        room: editingCourse.room,
        summary: editingCourse.summary,
      }
    : undefined;
  const sessionInitialValues = editingSession
    ? {
        courseId: editingSession.courseId,
        weekday: editingSession.weekday,
        startTime: editingSession.startTime,
        endTime: editingSession.endTime,
      }
    : undefined;
  const assignmentInitialValues = editingAssignment
    ? {
        courseId: editingAssignment.courseId,
        title: editingAssignment.title,
        dueDate: editingAssignment.dueDate,
        status: editingAssignment.status,
        note: editingAssignment.note ?? "",
      }
    : undefined;
  const yearbookInitialValues = editingYearbook
    ? {
        name: editingYearbook.name,
        title: editingYearbook.title,
        quote: editingYearbook.quote,
        note: editingYearbook.note ?? "",
        linkedCharacterId: editingYearbook.linkedCharacterId ?? "",
      }
    : undefined;
  const reportCardInitialValues = editingReportCard
    ? {
        courseId: editingReportCard.courseId,
        term: editingReportCard.term,
        grade: editingReportCard.grade,
        note: editingReportCard.note ?? "",
      }
    : undefined;
  const musicTrackInitialValues = editingMusicTrack
    ? {
        title: editingMusicTrack.title,
        artist: editingMusicTrack.artist,
        album: editingMusicTrack.album ?? "",
        mood: editingMusicTrack.mood,
        listenedOn: editingMusicTrack.listenedOn,
        linkedSceneId: editingMusicTrack.linkedSceneId ?? "",
        note: editingMusicTrack.note ?? "",
      }
    : undefined;

  useEffect(() => {
    if (diaryFilter !== "all" && diaryFilter !== "favorites" && !diaryTypeOptions.includes(diaryFilter)) {
      setDiaryFilter("all");
    }
  }, [diaryFilter, diaryTypeOptions]);

  useEffect(() => {
    if (calendarCategoryFilter !== "all" && !eventCategoryOptions.includes(calendarCategoryFilter)) {
      setCalendarCategoryFilter("all");
    }
  }, [calendarCategoryFilter, eventCategoryOptions]);

  useEffect(() => {
    if (sceneModeFilter !== "all" && !sceneModeOptions.includes(sceneModeFilter)) {
      setSceneModeFilter("all");
    }
  }, [sceneModeFilter, sceneModeOptions]);

  useEffect(() => {
    if (sceneCollectionFilter !== "all" && !selectedCollections?.some((collection) => collection.id === sceneCollectionFilter)) {
      setSceneCollectionFilter("all");
    }
  }, [sceneCollectionFilter, selectedCollections]);

  const loading =
    !booted ||
    !drs ||
    !characters ||
    !relationships ||
    !familyMembers ||
    !locations ||
    !diaryEntries ||
    !calendarEvents ||
    !sceneCollections ||
    !scenes ||
    !goals ||
    !wardrobeItems ||
    !belongingItems ||
    !walletTransactions ||
    !schoolCourses ||
    !schoolSessions ||
    !schoolAssignments ||
    !schoolYearbookEntries ||
    !schoolReportCards ||
    !timelineMilestones ||
    !fameContacts ||
    !fameThreads ||
    !famePosts ||
    !musicTracks ||
    !securityRecords;

  const isLocked = Boolean(security && !sessionPin);

  useEffect(() => {
    if (!firstFilteredDiaryEntryId) {
      return;
    }

    if (!isSelectedDiaryEntryVisible) {
      setSelectedDiaryEntryId(firstFilteredDiaryEntryId);
    }
  }, [firstFilteredDiaryEntryId, isSelectedDiaryEntryVisible]);

  useEffect(() => {
    if (!firstFilteredSceneId) {
      return;
    }

    if (!isSelectedSceneVisible) {
      setSelectedSceneId(firstFilteredSceneId);
    }
  }, [firstFilteredSceneId, isSelectedSceneVisible, setSelectedSceneId]);

  useEffect(() => {
    if (!selectedDayEventIds) {
      if (selectedEventId !== null) {
        setSelectedEventId(null);
      }
      return;
    }

    if (!selectedEventId || !isSelectedEventVisible) {
      setSelectedEventId(firstSelectedDayEventId);
    }
  }, [firstSelectedDayEventId, isSelectedEventVisible, selectedDayEventIds, selectedEventId]);

  useEffect(() => {
    if (!activeDiaryEntry) {
      setIsEditingDiary(false);
    }
  }, [activeDiaryEntry]);

  useEffect(() => {
    if (!activeCalendarEvent) {
      setIsEditingEvent(false);
    }
  }, [activeCalendarEvent]);

  useEffect(() => {
    if (!activeScene) {
      setIsEditingScene(false);
    }
  }, [activeScene]);

  useEffect(() => {
    if (!activeCharacter) {
      setIsEditingCharacter(false);
    }
  }, [activeCharacter]);

  useEffect(() => {
    if (!editingDr && editingDrId) {
      setEditingDrId(null);
    }
  }, [editingDr, editingDrId]);

  useEffect(() => {
    if (!activeFamilyMember) {
      setIsEditingFamilyMember(false);
    }
  }, [activeFamilyMember]);

  useEffect(() => {
    if (!activeLocation) {
      setIsEditingLocation(false);
    }
  }, [activeLocation]);

  useEffect(() => {
    if (!activeFameThread) {
      setIsEditingFameThread(false);
    }
  }, [activeFameThread]);

  useEffect(() => {
    if (editingRelationshipId && !editingRelationship) {
      setEditingRelationshipId(null);
    }
  }, [editingRelationship, editingRelationshipId]);

  useEffect(() => {
    if (!selectedMusicTracks?.length) {
      if (selectedMusicTrackId !== null) {
        setSelectedMusicTrackId(null);
      }
      return;
    }

    if (!selectedMusicTrackId || !selectedMusicTracks.some((track) => track.id === selectedMusicTrackId)) {
      setSelectedMusicTrackId(selectedMusicTracks[0].id);
    }
  }, [selectedMusicTrackId, selectedMusicTracks]);

  useEffect(() => {
    if (editingGoalId && !editingGoal) {
      setEditingGoalId(null);
    }
  }, [editingGoal, editingGoalId]);

  useEffect(() => {
    if (editingMilestoneId && !editingMilestone) {
      setEditingMilestoneId(null);
    }
  }, [editingMilestone, editingMilestoneId]);

  useEffect(() => {
    if (editingWardrobeId && !editingWardrobe) {
      setEditingWardrobeId(null);
    }
  }, [editingWardrobe, editingWardrobeId]);

  useEffect(() => {
    if (editingTransactionId && !editingTransaction) {
      setEditingTransactionId(null);
    }
  }, [editingTransaction, editingTransactionId]);

  useEffect(() => {
    if (editingBelongingId && !editingBelonging) {
      setEditingBelongingId(null);
    }
  }, [editingBelonging, editingBelongingId]);

  useEffect(() => {
    if (editingFameContactId && !editingFameContact) {
      setEditingFameContactId(null);
    }
  }, [editingFameContact, editingFameContactId]);

  useEffect(() => {
    if (editingFamePostId && !editingFamePost) {
      setEditingFamePostId(null);
    }
  }, [editingFamePost, editingFamePostId]);

  useEffect(() => {
    if (editingCourseId && !editingCourse) {
      setEditingCourseId(null);
    }
  }, [editingCourse, editingCourseId]);

  useEffect(() => {
    if (editingSessionId && !editingSession) {
      setEditingSessionId(null);
    }
  }, [editingSession, editingSessionId]);

  useEffect(() => {
    if (editingAssignmentId && !editingAssignment) {
      setEditingAssignmentId(null);
    }
  }, [editingAssignment, editingAssignmentId]);

  useEffect(() => {
    if (editingYearbookId && !editingYearbook) {
      setEditingYearbookId(null);
    }
  }, [editingYearbook, editingYearbookId]);

  useEffect(() => {
    if (editingReportCardId && !editingReportCard) {
      setEditingReportCardId(null);
    }
  }, [editingReportCard, editingReportCardId]);

  useEffect(() => {
    if (editingMusicTrackId && !editingMusicTrack) {
      setEditingMusicTrackId(null);
    }
  }, [editingMusicTrack, editingMusicTrackId]);

  async function handleUnlock(pin: string) {
    if (!security) {
      return true;
    }

    const valid = await verifyPin(pin, security.salt, security.verifier);

    if (valid) {
      unlockApp(pin);
    }

    return valid;
  }

  async function handleDiarySave(values: DiaryFormValues) {
    if (security && !sessionPin) {
      return;
    }

    const bodyPayload =
      security && sessionPin
        ? {
            body: undefined,
            encryptedBody: await encryptText(values.body, sessionPin, security.salt),
          }
        : {
            body: values.body,
            encryptedBody: undefined,
          };

    await addDiaryEntry({
      id: activeDiaryEntry && isEditingDiary ? activeDiaryEntry.id : crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      title: values.title,
      type: values.type,
      date: values.date,
      time: values.time || undefined,
      mood: values.mood,
      weather: values.weather || undefined,
      characterIds: values.characterIds,
      locationId: values.locationId || undefined,
      favorite: values.favorite,
      createdAt: activeDiaryEntry && isEditingDiary ? activeDiaryEntry.createdAt : new Date().toISOString(),
      ...bodyPayload,
    });

    setIsEditingDiary(false);
  }

  async function handleDiaryDelete() {
    if (!activeDiaryEntry || !window.confirm(`Delete "${activeDiaryEntry.title}" from the diary?`)) {
      return;
    }

    await deleteDiaryEntry(activeDiaryEntry.id);
    setIsEditingDiary(false);
    setSelectedDiaryEntryId(null);
  }

  async function handleEventSave(values: EventFormValues) {
    await addCalendarEvent({
      id: activeCalendarEvent && isEditingEvent ? activeCalendarEvent.id : crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      title: values.title,
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      category: values.category,
      description: values.description,
      characterIds: values.characterIds,
      locationId: values.locationId || undefined,
      notes: values.notes || undefined,
    });

    setSelectedDate(values.date);
    setIsEditingEvent(false);
  }

  async function handleEventDelete() {
    if (!activeCalendarEvent || !window.confirm(`Delete "${activeCalendarEvent.title}" from the calendar?`)) {
      return;
    }

    await deleteCalendarEvent(activeCalendarEvent.id);
    setIsEditingEvent(false);
    setSelectedEventId(null);
  }

  async function handleSceneSave(values: SceneFormValues) {
    if (security && !sessionPin) {
      return;
    }

    const scriptPayload =
      security && sessionPin
        ? {
            scriptText: undefined,
            encryptedScriptText: await encryptText(values.scriptText, sessionPin, security.salt),
          }
        : {
            scriptText: values.scriptText,
            encryptedScriptText: undefined,
          };

    const sceneId = activeScene && isEditingScene ? activeScene.id : crypto.randomUUID();

    await addScene({
      id: sceneId,
      drId: selectedDr?.id ?? "",
      collectionId: activeScene && isEditingScene ? activeScene.collectionId : selectedCollections?.[0]?.id,
      title: values.title,
      mode: values.mode,
      date: values.date || undefined,
      mood: values.mood,
      locationId: values.locationId || undefined,
      characterIds: values.characterIds,
      outcome: values.outcome || undefined,
      notes: values.notes || undefined,
      updatedAt: new Date().toISOString(),
      ...scriptPayload,
    });

    setIsEditingScene(false);
    setSelectedSceneId(sceneId);
  }

  async function handleSceneDelete() {
    if (!activeScene || !window.confirm(`Delete "${activeScene.title}" from scenes?`)) {
      return;
    }

    await db.transaction(
      "rw",
      [db.scenes, db.goals, db.wardrobeItems, db.belongingItems, db.timelineMilestones, db.musicTracks],
      async () => {
        await deleteScene(activeScene.id);

        for (const goal of selectedGoals ?? []) {
          if (goal.linkedSceneIds.includes(activeScene.id)) {
            await db.goals.put({
              ...goal,
              linkedSceneIds: goal.linkedSceneIds.filter((id) => id !== activeScene.id),
            });
          }
        }

        for (const item of selectedWardrobe ?? []) {
          if (item.linkedSceneIds.includes(activeScene.id)) {
            await db.wardrobeItems.put({
              ...item,
              linkedSceneIds: item.linkedSceneIds.filter((id) => id !== activeScene.id),
            });
          }
        }

        for (const item of selectedBelongings ?? []) {
          if (item.linkedSceneIds.includes(activeScene.id)) {
            await db.belongingItems.put({
              ...item,
              linkedSceneIds: item.linkedSceneIds.filter((id) => id !== activeScene.id),
            });
          }
        }

        for (const milestone of selectedMilestones ?? []) {
          if (milestone.linkedSceneIds.includes(activeScene.id)) {
            await db.timelineMilestones.put({
              ...milestone,
              linkedSceneIds: milestone.linkedSceneIds.filter((id) => id !== activeScene.id),
            });
          }
        }

        for (const track of selectedMusicTracks ?? []) {
          if (track.linkedSceneId === activeScene.id) {
            await db.musicTracks.put({
              ...track,
              linkedSceneId: undefined,
            });
          }
        }
      },
    );

    setIsEditingScene(false);
    setSelectedSceneId(null);
  }

  function openLocation(locationId?: string) {
    if (!locationId) {
      return;
    }

    setSelectedLocationId(locationId);
    setActiveScreen("locations");
  }

  function openCharacter(characterId?: string) {
    if (!characterId) {
      return;
    }

    setSelectedCharacterId(characterId);
    setActiveScreen("people");
  }

  function openDiaryEntry(entryId?: string) {
    if (!entryId) {
      return;
    }

    setSelectedDiaryEntryId(entryId);
    setIsEditingDiary(false);
    setActiveScreen("diary");
  }

  function openScene(sceneId?: string) {
    if (!sceneId) {
      return;
    }

    setSelectedSceneId(sceneId);
    setIsEditingScene(false);
    setActiveScreen("scenes");
  }

  function openCalendarEvent(eventId?: string, eventDate?: string) {
    if (!eventId) {
      return;
    }

    setSelectedEventId(eventId);
    setIsEditingEvent(false);

    if (eventDate) {
      setSelectedDate(eventDate);
    }

    setActiveScreen("calendar");
  }

  function openMusicTrack(trackId?: string) {
    if (!trackId) {
      return;
    }

    setSelectedMusicTrackId(trackId);
    setEditingMusicTrackId(null);
    setActiveScreen("music");
  }

  async function handleCharacterSave(values: CharacterFormValues) {
    const characterId = activeCharacter && isEditingCharacter ? activeCharacter.id : crypto.randomUUID();

    await addCharacter({
      id: characterId,
      drId: selectedDr?.id ?? "",
      name: values.name,
      role: values.role,
      description: values.description,
      relationship: values.relationship,
      aesthetic: values.aesthetic,
      traits: normalizeTraitProfile(values),
    });

    setSelectedCharacterId(characterId);
    setIsEditingCharacter(false);
  }

  async function handleCharacterDelete() {
    if (!activeCharacter || !window.confirm(`Delete "${activeCharacter.name}" and clean its links?`)) {
      return;
    }

    await db.transaction(
      "rw",
      [
        db.characters,
        db.relationships,
        db.familyMembers,
        db.fameContacts,
        db.schoolYearbookEntries,
        db.diaryEntries,
        db.calendarEvents,
        db.scenes,
      ],
      async () => {
        await db.characters.delete(activeCharacter.id);

        for (const relationship of selectedRelationships ?? []) {
          if (
            relationship.fromCharacterId === activeCharacter.id ||
            relationship.toCharacterId === activeCharacter.id
          ) {
            await db.relationships.delete(relationship.id);
          }
        }

        for (const member of selectedFamilyMembers ?? []) {
          if (member.linkedCharacterId === activeCharacter.id) {
            await db.familyMembers.put({
              ...member,
              linkedCharacterId: undefined,
            });
          }
        }

        for (const contact of selectedFameContacts ?? []) {
          if (contact.linkedCharacterId === activeCharacter.id) {
            await db.fameContacts.put({
              ...contact,
              linkedCharacterId: undefined,
            });
          }
        }

        for (const entry of selectedYearbookEntries ?? []) {
          if (entry.linkedCharacterId === activeCharacter.id) {
            await db.schoolYearbookEntries.put({
              ...entry,
              linkedCharacterId: undefined,
            });
          }
        }

        for (const entry of selectedDiaryEntries ?? []) {
          if (entry.characterIds.includes(activeCharacter.id)) {
            await db.diaryEntries.put({
              ...entry,
              characterIds: entry.characterIds.filter((id) => id !== activeCharacter.id),
            });
          }
        }

        for (const event of selectedEvents ?? []) {
          if (event.characterIds.includes(activeCharacter.id)) {
            await db.calendarEvents.put({
              ...event,
              characterIds: event.characterIds.filter((id) => id !== activeCharacter.id),
            });
          }
        }

        for (const scene of selectedScenes ?? []) {
          if (scene.characterIds.includes(activeCharacter.id)) {
            await db.scenes.put({
              ...scene,
              characterIds: scene.characterIds.filter((id) => id !== activeCharacter.id),
            });
          }
        }
      },
    );

    setSelectedCharacterId(null);
    setIsEditingCharacter(false);
    setEditingRelationshipId(null);
  }

  async function handleRelationshipSave(values: RelationshipFormValues) {
    await addRelationship({
      id: editingRelationship?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      fromCharacterId: values.fromCharacterId,
      toCharacterId: values.toCharacterId,
      type: values.type,
      strength: values.strength,
      note: values.note || undefined,
    });

    setEditingRelationshipId(null);
  }

  async function handleRelationshipDelete(relationshipId: string) {
    if (!window.confirm("Delete this relationship link?")) {
      return;
    }

    await db.relationships.delete(relationshipId);

    if (editingRelationshipId === relationshipId) {
      setEditingRelationshipId(null);
    }
  }

  async function handleFamilyMemberSave(values: FamilyMemberFormValues) {
    const familyMemberId =
      activeFamilyMember && isEditingFamilyMember ? activeFamilyMember.id : crypto.randomUUID();

    await addFamilyMember({
      id: familyMemberId,
      drId: selectedDr?.id ?? "",
      name: values.name,
      relation: values.relation,
      branch: values.branch,
      note: values.note,
      parentIds: values.parentIds,
      linkedCharacterId: values.linkedCharacterId || undefined,
    });

    setSelectedFamilyMemberId(familyMemberId);
    setIsEditingFamilyMember(false);
  }

  async function handleFamilyMemberDelete() {
    if (!activeFamilyMember || !window.confirm(`Delete "${activeFamilyMember.name}" from the family tree?`)) {
      return;
    }

    await db.transaction("rw", [db.familyMembers], async () => {
      await db.familyMembers.delete(activeFamilyMember.id);

      for (const member of selectedFamilyMembers ?? []) {
        if (member.parentIds.includes(activeFamilyMember.id)) {
          await db.familyMembers.put({
            ...member,
            parentIds: member.parentIds.filter((id) => id !== activeFamilyMember.id),
          });
        }
      }
    });

    setSelectedFamilyMemberId(null);
    setIsEditingFamilyMember(false);
  }

  async function handleLocationSave(values: LocationFormValues) {
    const locationId = activeLocation && isEditingLocation ? activeLocation.id : crypto.randomUUID();
    const parentId = values.parentId || undefined;

    if (parentId === locationId || wouldCreateLocationCycle(locationId, parentId, selectedLocations)) {
      return;
    }

    await addLocation({
      id: locationId,
      drId: selectedDr?.id ?? "",
      name: values.name,
      kind: values.kind,
      description: values.description,
      parentId,
    });

    setSelectedLocationId(locationId);
    setIsEditingLocation(false);
  }

  async function handleLocationMove(locationId: string, nextParentId: string | undefined) {
    const location = findById(selectedLocations, locationId);

    if (!location) {
      return;
    }

    if (location.id === nextParentId || wouldCreateLocationCycle(location.id, nextParentId, selectedLocations)) {
      setDraggingLocationId(null);
      return;
    }

    await db.locations.put({
      ...location,
      parentId: nextParentId,
    });

    setDraggingLocationId(null);
    setSelectedLocationId(location.id);
  }

  async function handleLocationDelete() {
    if (!activeLocation || !window.confirm(`Delete "${activeLocation.name}" and clean its links?`)) {
      return;
    }

    await db.transaction(
      "rw",
      [
        db.locations,
        db.diaryEntries,
        db.calendarEvents,
        db.scenes,
        db.timelineMilestones,
        db.belongingItems,
      ],
      async () => {
        await db.locations.delete(activeLocation.id);

        for (const location of selectedLocations ?? []) {
          if (location.parentId === activeLocation.id) {
            await db.locations.put({
              ...location,
              parentId: undefined,
            });
          }
        }

        for (const entry of selectedDiaryEntries ?? []) {
          if (entry.locationId === activeLocation.id) {
            await db.diaryEntries.put({
              ...entry,
              locationId: undefined,
            });
          }
        }

        for (const event of selectedEvents ?? []) {
          if (event.locationId === activeLocation.id) {
            await db.calendarEvents.put({
              ...event,
              locationId: undefined,
            });
          }
        }

        for (const scene of selectedScenes ?? []) {
          if (scene.locationId === activeLocation.id) {
            await db.scenes.put({
              ...scene,
              locationId: undefined,
            });
          }
        }

        for (const milestone of selectedMilestones ?? []) {
          if (milestone.locationId === activeLocation.id) {
            await db.timelineMilestones.put({
              ...milestone,
              locationId: undefined,
            });
          }
        }

        for (const item of selectedBelongings ?? []) {
          if (item.locationId === activeLocation.id) {
            await db.belongingItems.put({
              ...item,
              locationId: undefined,
            });
          }
        }
      },
    );

    setSelectedLocationId(null);
    setIsEditingLocation(false);
  }

  async function handleGoalSave(values: GoalFormValues) {
    await addGoal({
      id: editingGoal?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      title: values.title,
      progress: values.progress,
      linkedSceneIds: values.linkedSceneIds,
      targetDate: values.targetDate || undefined,
    });

    setEditingGoalId(null);
  }

  async function handleGoalDelete(goalId: string) {
    if (!window.confirm("Delete this goal?")) {
      return;
    }

    await db.goals.delete(goalId);
    if (editingGoalId === goalId) {
      setEditingGoalId(null);
    }
  }

  async function handleMilestoneSave(values: MilestoneFormValues) {
    await addTimelineMilestone({
      id: editingMilestone?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      title: values.title,
      date: values.date,
      description: values.description,
      linkedSceneIds: values.linkedSceneIds,
      locationId: values.locationId || undefined,
    });

    setEditingMilestoneId(null);
  }

  async function handleMilestoneDelete(milestoneId: string) {
    if (!window.confirm("Delete this milestone?")) {
      return;
    }

    await db.timelineMilestones.delete(milestoneId);
    if (editingMilestoneId === milestoneId) {
      setEditingMilestoneId(null);
    }
  }

  async function handleWardrobeSave(values: WardrobeFormValues) {
    await addWardrobeItem({
      id: editingWardrobe?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      name: values.name,
      vibe: values.vibe,
      occasion: values.occasion,
      description: values.description,
      linkedSceneIds: values.linkedSceneIds,
    });

    setEditingWardrobeId(null);
  }

  async function handleWardrobeDelete(itemId: string) {
    if (!window.confirm("Delete this look?")) {
      return;
    }

    await db.wardrobeItems.delete(itemId);
    if (editingWardrobeId === itemId) {
      setEditingWardrobeId(null);
    }
  }

  async function handleBelongingSave(values: BelongingFormValues) {
    await addBelongingItem({
      id: editingBelonging?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      name: values.name,
      category: values.category,
      description: values.description,
      locationId: values.locationId || undefined,
      linkedSceneIds: values.linkedSceneIds,
    });

    setEditingBelongingId(null);
  }

  async function handleBelongingDelete(itemId: string) {
    if (!window.confirm("Delete this belonging?")) {
      return;
    }

    await db.belongingItems.delete(itemId);
    if (editingBelongingId === itemId) {
      setEditingBelongingId(null);
    }
  }

  async function handleWalletSave(values: WalletTransactionFormValues) {
    await addWalletTransaction({
      id: editingTransaction?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      title: values.title,
      date: values.date,
      amount: values.amount,
      type: values.type,
      category: values.category,
      note: values.note || undefined,
    });

    setEditingTransactionId(null);
  }

  async function handleWalletDelete(transactionId: string) {
    if (!window.confirm("Delete this transaction?")) {
      return;
    }

    await db.walletTransactions.delete(transactionId);
    if (editingTransactionId === transactionId) {
      setEditingTransactionId(null);
    }
  }

  async function handleSchoolCourseSave(values: SchoolCourseFormValues) {
    const courseId = editingCourse?.id ?? crypto.randomUUID();

    await addSchoolCourse({
      id: courseId,
      drId: selectedDr?.id ?? "",
      name: values.name,
      teacher: values.teacher,
      room: values.room,
      summary: values.summary,
    });

    setEditingCourseId(null);
  }

  async function handleSchoolCourseDelete(courseId: string) {
    if (!window.confirm("Delete this course and its timetable blocks and assignments?")) {
      return;
    }

    await db.transaction(
      "rw",
      [db.schoolCourses, db.schoolSessions, db.schoolAssignments, db.schoolReportCards],
      async () => {
      await db.schoolCourses.delete(courseId);

      for (const session of selectedSchoolSessions ?? []) {
        if (session.courseId === courseId) {
          await db.schoolSessions.delete(session.id);
        }
      }

      for (const assignment of selectedAssignments ?? []) {
        if (assignment.courseId === courseId) {
          await db.schoolAssignments.delete(assignment.id);
        }
      }

        for (const card of selectedReportCards ?? []) {
          if (card.courseId === courseId) {
            await db.schoolReportCards.delete(card.id);
          }
        }
      },
    );

    if (editingCourseId === courseId) {
      setEditingCourseId(null);
    }
    if (editingSession && editingSession.courseId === courseId) {
      setEditingSessionId(null);
    }
    if (editingAssignment && editingAssignment.courseId === courseId) {
      setEditingAssignmentId(null);
    }
    if (editingReportCard && editingReportCard.courseId === courseId) {
      setEditingReportCardId(null);
    }
  }

  async function handleSchoolSessionSave(values: SchoolSessionFormValues) {
    await addSchoolSession({
      id: editingSession?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      courseId: values.courseId,
      weekday: values.weekday,
      startTime: values.startTime,
      endTime: values.endTime,
    });

    setEditingSessionId(null);
  }

  async function handleSchoolSessionDelete(sessionId: string) {
    if (!window.confirm("Delete this timetable block?")) {
      return;
    }

    await db.schoolSessions.delete(sessionId);
    if (editingSessionId === sessionId) {
      setEditingSessionId(null);
    }
  }

  async function handleSchoolAssignmentSave(values: SchoolAssignmentFormValues) {
    await addSchoolAssignment({
      id: editingAssignment?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      courseId: values.courseId,
      title: values.title,
      dueDate: values.dueDate,
      status: values.status,
      note: values.note || undefined,
    });

    setEditingAssignmentId(null);
  }

  async function handleSchoolAssignmentDelete(assignmentId: string) {
    if (!window.confirm("Delete this assignment?")) {
      return;
    }

    await db.schoolAssignments.delete(assignmentId);
    if (editingAssignmentId === assignmentId) {
      setEditingAssignmentId(null);
    }
  }

  async function handleSchoolYearbookSave(values: SchoolYearbookFormValues) {
    await addSchoolYearbookEntry({
      id: editingYearbook?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      name: values.name,
      title: values.title,
      quote: values.quote,
      note: values.note || undefined,
      linkedCharacterId: values.linkedCharacterId || undefined,
    });

    setEditingYearbookId(null);
  }

  async function handleSchoolYearbookDelete(entryId: string) {
    if (!window.confirm("Delete this yearbook entry?")) {
      return;
    }

    await db.schoolYearbookEntries.delete(entryId);
    if (editingYearbookId === entryId) {
      setEditingYearbookId(null);
    }
  }

  async function handleSchoolReportCardSave(values: SchoolReportCardFormValues) {
    await addSchoolReportCard({
      id: editingReportCard?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      courseId: values.courseId,
      term: values.term,
      grade: values.grade,
      note: values.note || undefined,
    });

    setEditingReportCardId(null);
  }

  async function handleSchoolReportCardDelete(cardId: string) {
    if (!window.confirm("Delete this report card line?")) {
      return;
    }

    await db.schoolReportCards.delete(cardId);
    if (editingReportCardId === cardId) {
      setEditingReportCardId(null);
    }
  }

  async function handleFameContactSave(values: FameContactFormValues) {
    await addFameContact({
      id: editingFameContact?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      name: values.name,
      role: values.role,
      handle: values.handle,
      note: values.note,
      linkedCharacterId: values.linkedCharacterId || undefined,
    });

    setEditingFameContactId(null);
  }

  async function handleFameContactDelete(contactId: string) {
    if (!window.confirm("Delete this contact and unlink any threads using it?")) {
      return;
    }

    await db.transaction("rw", [db.fameContacts, db.fameThreads], async () => {
      await db.fameContacts.delete(contactId);

      for (const thread of selectedFameThreads ?? []) {
        if (thread.contactId === contactId) {
          await db.fameThreads.put({
            ...thread,
            contactId: undefined,
          });
        }
      }
    });

    if (editingFameContactId === contactId) {
      setEditingFameContactId(null);
    }
  }

  async function handleFameThreadSave(values: FameThreadFormValues) {
    const threadId = activeFameThread && isEditingFameThread ? activeFameThread.id : crypto.randomUUID();

    await addFameThread({
      id: threadId,
      drId: selectedDr?.id ?? "",
      contactId: values.contactId || undefined,
      title: values.title,
      preview: values.preview,
      unread: values.unread,
      updatedAt: new Date().toISOString(),
    });

    setIsEditingFameThread(false);
    setSelectedFameThreadId(threadId);
  }

  async function handleFameThreadDelete() {
    if (!activeFameThread || !window.confirm(`Delete "${activeFameThread.title}"?`)) {
      return;
    }

    await db.fameThreads.delete(activeFameThread.id);
    setIsEditingFameThread(false);
    setSelectedFameThreadId(null);
  }

  async function handleFamePostSave(values: FamePostFormValues) {
    await addFamePost({
      id: editingFamePost?.id ?? crypto.randomUUID(),
      drId: selectedDr?.id ?? "",
      platform: values.platform,
      caption: values.caption,
      mood: values.mood,
      date: values.date,
      visibility: values.visibility,
    });

    setEditingFamePostId(null);
  }

  async function handleFamePostDelete(postId: string) {
    if (!window.confirm("Delete this post?")) {
      return;
    }

    await db.famePosts.delete(postId);
    if (editingFamePostId === postId) {
      setEditingFamePostId(null);
    }
  }

  async function handleMusicTrackSave(values: MusicTrackFormValues) {
    const trackId = editingMusicTrack?.id ?? crypto.randomUUID();

    await addMusicTrack({
      id: trackId,
      drId: selectedDr?.id ?? "",
      title: values.title,
      artist: values.artist,
      album: values.album || undefined,
      mood: values.mood,
      listenedOn: values.listenedOn,
      linkedSceneId: values.linkedSceneId || undefined,
      note: values.note || undefined,
    });

    setSelectedMusicTrackId(trackId);
    setEditingMusicTrackId(null);
  }

  async function handleMusicTrackDelete(trackId: string) {
    if (!window.confirm("Delete this track from the DR soundtrack?")) {
      return;
    }

    await db.musicTracks.delete(trackId);
    if (editingMusicTrackId === trackId) {
      setEditingMusicTrackId(null);
    }
    if (selectedMusicTrackId === trackId) {
      setSelectedMusicTrackId(null);
    }
  }

  async function handleScriptSectionSave(values: ScriptSectionFormValues) {
    if (!selectedDr) {
      return;
    }

    const bullets = values.bulletsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (isCreatingScriptSection || !activeScriptSection) {
      const sectionId = crypto.randomUUID();

      await addScriptSection(selectedDr.id, {
        id: sectionId,
        title: values.title,
        summary: values.summary,
        bullets,
      });

      setSelectedScriptSectionId(sectionId);
      setIsCreatingScriptSection(false);
      return;
    }

    await updateScriptSection(selectedDr.id, activeScriptSection.id, {
      title: values.title,
      summary: values.summary,
      bullets,
    });
  }

  async function handleDeleteScriptSection() {
    if (!selectedDr || !activeScriptSection) {
      return;
    }

    if (!window.confirm(`Delete "${activeScriptSection.title}" from the script?`)) {
      return;
    }

    await deleteScriptSection(selectedDr.id, activeScriptSection.id);
    setSelectedScriptSectionId(null);
    setIsCreatingScriptSection(false);
  }

  async function handleSelfTraitsSave(values: TraitFormValues) {
    if (!selectedDr) {
      return;
    }

    await updateDesiredRealityTraits(selectedDr.id, values);
  }

  async function handleEnableLock(values: PinFormValues) {
    await enableAppLock(values.pin);
    unlockApp(values.pin);
  }

  async function handleCreateDr(values: DrFormValues) {
    if (!drs) {
      return;
    }

    const drId = crypto.randomUUID();
    const updatedAt = new Date().toISOString();
    const starterTemplate = getDrStarterTemplate(values.templateId);
    const scriptSections = buildScriptSectionsFromDrafts(starterTemplate?.scriptSections ?? defaultScriptSectionDrafts);
    const starterKit = starterTemplate && values.includeStarterKit
      ? starterTemplate.buildStarterKit(drId, values.currentDate)
      : null;

    await db.transaction("rw", [db.drs], async () => {
      for (const dr of drs) {
        if (dr.active) {
          await db.drs.put({
            ...dr,
            active: false,
          });
        }
      }

      await db.drs.put({
        id: drId,
        name: values.name,
        summary: values.summary,
        note: values.note,
        quote: values.quote || undefined,
        coverLabel: values.coverLabel,
        palette: {
          background: values.background,
          surface: values.surface,
          accent: values.accent,
          highlight: values.highlight,
        },
        active: true,
        archived: false,
        currentDate: values.currentDate,
        modules: starterTemplate?.modules ?? defaultDrModules,
        scriptSections,
        selfTraits: starterTemplate?.selfTraits ?? defaultTraitProfile(),
        updatedAt,
      });
    });

    if (starterKit) {
      await db.transaction(
        "rw",
        [
          db.characters,
          db.relationships,
          db.familyMembers,
          db.locations,
          db.diaryEntries,
          db.calendarEvents,
          db.sceneCollections,
          db.scenes,
          db.goals,
          db.wardrobeItems,
          db.belongingItems,
          db.walletTransactions,
          db.schoolCourses,
          db.schoolSessions,
          db.schoolAssignments,
          db.schoolYearbookEntries,
          db.schoolReportCards,
          db.timelineMilestones,
          db.fameContacts,
          db.fameThreads,
          db.famePosts,
          db.musicTracks,
        ],
        async () => {
          if (starterKit.characters?.length) {
            await db.characters.bulkAdd(starterKit.characters);
          }

          if (starterKit.relationships?.length) {
            await db.relationships.bulkAdd(starterKit.relationships);
          }

          if (starterKit.familyMembers?.length) {
            await db.familyMembers.bulkAdd(starterKit.familyMembers);
          }

          if (starterKit.locations?.length) {
            await db.locations.bulkAdd(starterKit.locations);
          }

          if (starterKit.diaryEntries?.length) {
            await db.diaryEntries.bulkAdd(starterKit.diaryEntries);
          }

          if (starterKit.calendarEvents?.length) {
            await db.calendarEvents.bulkAdd(starterKit.calendarEvents);
          }

          if (starterKit.sceneCollections?.length) {
            await db.sceneCollections.bulkAdd(starterKit.sceneCollections);
          }

          if (starterKit.scenes?.length) {
            await db.scenes.bulkAdd(starterKit.scenes);
          }

          if (starterKit.goals?.length) {
            await db.goals.bulkAdd(starterKit.goals);
          }

          if (starterKit.wardrobeItems?.length) {
            await db.wardrobeItems.bulkAdd(starterKit.wardrobeItems);
          }

          if (starterKit.belongingItems?.length) {
            await db.belongingItems.bulkAdd(starterKit.belongingItems);
          }

          if (starterKit.walletTransactions?.length) {
            await db.walletTransactions.bulkAdd(starterKit.walletTransactions);
          }

          if (starterKit.schoolCourses?.length) {
            await db.schoolCourses.bulkAdd(starterKit.schoolCourses);
          }

          if (starterKit.schoolSessions?.length) {
            await db.schoolSessions.bulkAdd(starterKit.schoolSessions);
          }

          if (starterKit.schoolAssignments?.length) {
            await db.schoolAssignments.bulkAdd(starterKit.schoolAssignments);
          }

          if (starterKit.schoolYearbookEntries?.length) {
            await db.schoolYearbookEntries.bulkAdd(starterKit.schoolYearbookEntries);
          }

          if (starterKit.schoolReportCards?.length) {
            await db.schoolReportCards.bulkAdd(starterKit.schoolReportCards);
          }

          if (starterKit.timelineMilestones?.length) {
            await db.timelineMilestones.bulkAdd(starterKit.timelineMilestones);
          }

          if (starterKit.fameContacts?.length) {
            await db.fameContacts.bulkAdd(starterKit.fameContacts);
          }

          if (starterKit.fameThreads?.length) {
            await db.fameThreads.bulkAdd(starterKit.fameThreads);
          }

          if (starterKit.famePosts?.length) {
            await db.famePosts.bulkAdd(starterKit.famePosts);
          }

          if (starterKit.musicTracks?.length) {
            await db.musicTracks.bulkAdd(starterKit.musicTracks);
          }
        },
      );
    }

    setSelectedDrId(drId);
    setSyncedDrDateId(drId);
    setSelectedDate(values.currentDate);
    setActiveScreen("home");
  }

  async function handleUpdateDr(values: DrFormValues) {
    if (!editingDr) {
      return;
    }

    await updateDesiredReality(editingDr.id, {
      name: values.name,
      summary: values.summary,
      note: values.note,
      quote: values.quote || undefined,
      coverLabel: values.coverLabel,
      currentDate: values.currentDate,
      palette: {
        background: values.background,
        surface: values.surface,
        accent: values.accent,
        highlight: values.highlight,
      },
    });

    if (selectedDrId === editingDr.id) {
      setSelectedDate(values.currentDate);
      setSyncedDrDateId(editingDr.id);
    }

    setEditingDrId(null);
  }

  async function handleDrSave(values: DrFormValues) {
    if (editingDrId) {
      await handleUpdateDr(values);
      return;
    }

    await handleCreateDr(values);
  }

  async function handleSetCurrentDr(drId: string) {
    const availableDrs = await db.drs.toArray();

    if (!availableDrs.length) {
      return;
    }

    const updatedAt = new Date().toISOString();

    await db.transaction("rw", [db.drs], async () => {
      for (const dr of availableDrs) {
        await db.drs.put({
          ...dr,
          active: dr.id === drId,
          archived: dr.id === drId ? false : dr.archived,
          updatedAt: dr.id === drId ? updatedAt : dr.updatedAt,
        });
      }
    });

    setSelectedDrId(drId);
    setSyncedDrDateId(drId);
    setSelectedDate(availableDrs.find((dr) => dr.id === drId)?.currentDate ?? todayIsoDate());
  }

  async function handleDeleteDr(drId: string) {
    if (!window.confirm("Delete this DR and every linked record inside it on this device?")) {
      return;
    }

    const remainingDrs = (drs ?? []).filter((dr) => dr.id !== drId);

    await db.transaction(
      "rw",
      [
        db.drs,
        db.characters,
        db.relationships,
        db.familyMembers,
        db.locations,
        db.diaryEntries,
        db.calendarEvents,
        db.sceneCollections,
        db.scenes,
        db.goals,
        db.wardrobeItems,
        db.belongingItems,
        db.walletTransactions,
        db.schoolCourses,
        db.schoolSessions,
        db.schoolAssignments,
        db.schoolYearbookEntries,
        db.schoolReportCards,
        db.timelineMilestones,
        db.fameContacts,
        db.fameThreads,
        db.famePosts,
        db.musicTracks,
      ],
      async () => {
        await db.drs.delete(drId);
        await Promise.all([
          db.characters.where("drId").equals(drId).delete(),
          db.relationships.where("drId").equals(drId).delete(),
          db.familyMembers.where("drId").equals(drId).delete(),
          db.locations.where("drId").equals(drId).delete(),
          db.diaryEntries.where("drId").equals(drId).delete(),
          db.calendarEvents.where("drId").equals(drId).delete(),
          db.sceneCollections.where("drId").equals(drId).delete(),
          db.scenes.where("drId").equals(drId).delete(),
          db.goals.where("drId").equals(drId).delete(),
          db.wardrobeItems.where("drId").equals(drId).delete(),
          db.belongingItems.where("drId").equals(drId).delete(),
          db.walletTransactions.where("drId").equals(drId).delete(),
          db.schoolCourses.where("drId").equals(drId).delete(),
          db.schoolSessions.where("drId").equals(drId).delete(),
          db.schoolAssignments.where("drId").equals(drId).delete(),
          db.schoolYearbookEntries.where("drId").equals(drId).delete(),
          db.schoolReportCards.where("drId").equals(drId).delete(),
          db.timelineMilestones.where("drId").equals(drId).delete(),
          db.fameContacts.where("drId").equals(drId).delete(),
          db.fameThreads.where("drId").equals(drId).delete(),
          db.famePosts.where("drId").equals(drId).delete(),
          db.musicTracks.where("drId").equals(drId).delete(),
        ]);
      },
    );

    if (!remainingDrs.length) {
      setSelectedDrId(null);
      setSyncedDrDateId(null);
      setSelectedDate(todayIsoDate());
      setActiveScreen("drs");
      return;
    }

    const fallback = remainingDrs.find((dr) => !dr.archived) ?? remainingDrs[0];
    await handleSetCurrentDr(fallback.id);
    setActiveScreen("drs");
  }

  async function handleUpdateDrCurrentDate(nextDate: string) {
    if (!selectedDr || !nextDate) {
      return;
    }

    await db.drs.put({
      ...selectedDr,
      currentDate: nextDate,
      updatedAt: new Date().toISOString(),
    });

    setSelectedDate(nextDate);
    setSyncedDrDateId(selectedDr.id);
  }

  function startNewDiaryEntry() {
    setSelectedDiaryEntryId(null);
    setIsEditingDiary(false);
    setSelectedDate(drCurrentDate);
    setActiveScreen("diary");
  }

  function startNewCalendarEvent() {
    setSelectedEventId(null);
    setIsEditingEvent(false);
    setSelectedDate(drCurrentDate);
    setActiveScreen("calendar");
  }

  function startNewSceneDraft() {
    setSelectedSceneId(null);
    setIsEditingScene(false);
    setSelectedDate(drCurrentDate);
    setActiveScreen("scenes");
  }

  function startNewCharacterProfile() {
    setSelectedCharacterId(null);
    setIsEditingCharacter(false);
    setEditingRelationshipId(null);
    setActiveScreen("people");
  }

  function startNewLocationEntry() {
    setSelectedLocationId(null);
    setIsEditingLocation(false);
    setActiveScreen("locations");
  }

  function startNewTimelineEntry() {
    setEditingGoalId(null);
    setEditingMilestoneId(null);
    setActiveScreen("timeline");
  }

  function startNewMusicTrack() {
    setSelectedMusicTrackId(null);
    setEditingMusicTrackId(null);
    setActiveScreen("music");
  }

  function startNewSchoolEntry() {
    setEditingCourseId(null);
    setEditingSessionId(null);
    setEditingAssignmentId(null);
    setActiveScreen("school");
  }

  function openModuleWorkspace(module: ModuleId) {
    const targetScreen = moduleDetails[module].screen;

    if (targetScreen === "calendar") {
      setSelectedDate(drCurrentDate);
    }

    setActiveScreen(targetScreen);
  }

  function createFromModuleMap(module: ModuleId) {
    if (module === "script") {
      setIsCreatingScriptSection(true);
      setSelectedScriptSectionId(null);
      setActiveScreen("script");
      return;
    }

    if (module === "diary") {
      startNewDiaryEntry();
      return;
    }

    if (module === "calendar") {
      startNewCalendarEvent();
      return;
    }

    if (module === "characters") {
      startNewCharacterProfile();
      return;
    }

    if (module === "relationships") {
      setEditingRelationshipId(null);
      setActiveScreen("people");
      return;
    }

    if (module === "family") {
      setSelectedFamilyMemberId(null);
      setIsEditingFamilyMember(false);
      setActiveScreen("family");
      return;
    }

    if (module === "scenes") {
      startNewSceneDraft();
      return;
    }

    if (module === "locations") {
      startNewLocationEntry();
      return;
    }

    if (module === "goals") {
      startNewTimelineEntry();
      return;
    }

    if (module === "wardrobe") {
      setEditingWardrobeId(null);
      setActiveScreen("wardrobe");
      return;
    }

    if (module === "wallet") {
      setEditingTransactionId(null);
      setActiveScreen("wallet");
      return;
    }

    if (module === "belongings") {
      setEditingBelongingId(null);
      setActiveScreen("belongings");
      return;
    }

    if (module === "fame") {
      setEditingFameContactId(null);
      setActiveScreen("fame");
      return;
    }

    if (module === "music") {
      startNewMusicTrack();
      return;
    }

    if (module === "school") {
      startNewSchoolEntry();
    }
  }

  function handleQuickCreate(screen: "diary" | "calendar" | "scenes" | "people" | "locations" | "timeline" | "music" | "school") {
    setIsQuickCreateOpen(false);

    if (screen === "diary") {
      startNewDiaryEntry();
      return;
    }

    if (screen === "calendar") {
      startNewCalendarEvent();
      return;
    }

    if (screen === "scenes") {
      startNewSceneDraft();
      return;
    }

    if (screen === "people") {
      startNewCharacterProfile();
      return;
    }

    if (screen === "locations") {
      startNewLocationEntry();
      return;
    }

    if (screen === "timeline") {
      startNewTimelineEntry();
      return;
    }

    if (screen === "music") {
      startNewMusicTrack();
      return;
    }

    startNewSchoolEntry();
  }

  async function handleToggleArchiveDr(drId: string) {
    if (!drs) {
      return;
    }

    const dr = drs.find((item) => item.id === drId);

    if (!dr) {
      return;
    }

    const nextArchived = !dr.archived;

    await db.drs.put({
      ...dr,
      archived: nextArchived,
      active: nextArchived ? false : dr.active,
      updatedAt: new Date().toISOString(),
    });

    if (nextArchived && selectedDrId === drId) {
      const fallback = drs.find((item) => item.id !== drId && !item.archived) ?? drs.find((item) => item.id !== drId);
      if (fallback) {
        await handleSetCurrentDr(fallback.id);
      }
    }
  }

  async function handleDuplicateDr(drId: string) {
    if (!drs) {
      return;
    }

    const sourceDr = drs.find((item) => item.id === drId);

    if (!sourceDr) {
      return;
    }

    const [
      sourceCharacters,
      sourceRelationships,
      sourceFamilyMembers,
      sourceLocations,
      sourceDiaryEntries,
      sourceEvents,
      sourceCollections,
      sourceScenes,
      sourceGoals,
      sourceWardrobe,
      sourceBelongings,
      sourceTransactions,
      sourceCourses,
      sourceSessions,
      sourceAssignments,
      sourceYearbookEntries,
      sourceReportCards,
      sourceMilestones,
      sourceContacts,
      sourceThreads,
      sourcePosts,
      sourceMusicTracks,
    ] = await Promise.all([
      db.characters.where("drId").equals(drId).toArray(),
      db.relationships.where("drId").equals(drId).toArray(),
      db.familyMembers.where("drId").equals(drId).toArray(),
      db.locations.where("drId").equals(drId).toArray(),
      db.diaryEntries.where("drId").equals(drId).toArray(),
      db.calendarEvents.where("drId").equals(drId).toArray(),
      db.sceneCollections.where("drId").equals(drId).toArray(),
      db.scenes.where("drId").equals(drId).toArray(),
      db.goals.where("drId").equals(drId).toArray(),
      db.wardrobeItems.where("drId").equals(drId).toArray(),
      db.belongingItems.where("drId").equals(drId).toArray(),
      db.walletTransactions.where("drId").equals(drId).toArray(),
      db.schoolCourses.where("drId").equals(drId).toArray(),
      db.schoolSessions.where("drId").equals(drId).toArray(),
      db.schoolAssignments.where("drId").equals(drId).toArray(),
      db.schoolYearbookEntries.where("drId").equals(drId).toArray(),
      db.schoolReportCards.where("drId").equals(drId).toArray(),
      db.timelineMilestones.where("drId").equals(drId).toArray(),
      db.fameContacts.where("drId").equals(drId).toArray(),
      db.fameThreads.where("drId").equals(drId).toArray(),
      db.famePosts.where("drId").equals(drId).toArray(),
      db.musicTracks.where("drId").equals(drId).toArray(),
    ]);

    const newDrId = crypto.randomUUID();
    const duplicatedAt = new Date().toISOString();
    const characterMap = new Map(sourceCharacters.map((item) => [item.id, crypto.randomUUID()]));
    const familyMap = new Map(sourceFamilyMembers.map((item) => [item.id, crypto.randomUUID()]));
    const locationMap = new Map(sourceLocations.map((item) => [item.id, crypto.randomUUID()]));
    const collectionMap = new Map(sourceCollections.map((item) => [item.id, crypto.randomUUID()]));
    const sceneMap = new Map(sourceScenes.map((item) => [item.id, crypto.randomUUID()]));
    const courseMap = new Map(sourceCourses.map((item) => [item.id, crypto.randomUUID()]));
    const contactMap = new Map(sourceContacts.map((item) => [item.id, crypto.randomUUID()]));
    const sectionMap = new Map(sourceDr.scriptSections.map((section) => [section.id, crypto.randomUUID()]));

    await db.transaction(
      "rw",
      [
        db.drs,
        db.characters,
        db.relationships,
        db.familyMembers,
        db.locations,
        db.diaryEntries,
        db.calendarEvents,
        db.sceneCollections,
        db.scenes,
        db.goals,
        db.wardrobeItems,
        db.belongingItems,
        db.walletTransactions,
        db.schoolCourses,
        db.schoolSessions,
        db.schoolAssignments,
        db.schoolYearbookEntries,
        db.schoolReportCards,
        db.timelineMilestones,
        db.fameContacts,
        db.fameThreads,
        db.famePosts,
        db.musicTracks,
      ],
      async () => {
        for (const dr of drs) {
          await db.drs.put({
            ...dr,
            active: false,
          });
        }

        await db.drs.put({
          ...sourceDr,
          id: newDrId,
          name: `${sourceDr.name} Copy`,
          note: `Duplicated from ${sourceDr.name}`,
          active: true,
          archived: false,
          currentDate: sourceDr.currentDate ?? todayIsoDate(),
          modules: sourceDr.modules.includes("music") ? sourceDr.modules : [...sourceDr.modules, "music"],
          updatedAt: duplicatedAt,
          scriptSections: sourceDr.scriptSections.map((section) => ({
            ...section,
            id: sectionMap.get(section.id) ?? crypto.randomUUID(),
          })),
        });

        await db.characters.bulkAdd(
          sourceCharacters.map((item) => ({
            ...item,
            id: characterMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
          })),
        );

        await db.relationships.bulkAdd(
          sourceRelationships.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            fromCharacterId: characterMap.get(item.fromCharacterId) ?? item.fromCharacterId,
            toCharacterId: characterMap.get(item.toCharacterId) ?? item.toCharacterId,
          })),
        );

        await db.familyMembers.bulkAdd(
          sourceFamilyMembers.map((item) => ({
            ...item,
            id: familyMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
            parentIds: item.parentIds.map((parentId) => familyMap.get(parentId) ?? parentId),
            linkedCharacterId: item.linkedCharacterId
              ? (characterMap.get(item.linkedCharacterId) ?? item.linkedCharacterId)
              : undefined,
          })),
        );

        await db.locations.bulkAdd(
          sourceLocations.map((item) => ({
            ...item,
            id: locationMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
            parentId: item.parentId ? (locationMap.get(item.parentId) ?? item.parentId) : undefined,
          })),
        );

        await db.diaryEntries.bulkAdd(
          sourceDiaryEntries.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            characterIds: item.characterIds.map((characterId) => characterMap.get(characterId) ?? characterId),
            locationId: item.locationId ? (locationMap.get(item.locationId) ?? item.locationId) : undefined,
          })),
        );

        await db.calendarEvents.bulkAdd(
          sourceEvents.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            characterIds: item.characterIds.map((characterId) => characterMap.get(characterId) ?? characterId),
            locationId: item.locationId ? (locationMap.get(item.locationId) ?? item.locationId) : undefined,
          })),
        );

        await db.sceneCollections.bulkAdd(
          sourceCollections.map((item) => ({
            ...item,
            id: collectionMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
          })),
        );

        await db.scenes.bulkAdd(
          sourceScenes.map((item) => ({
            ...item,
            id: sceneMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
            collectionId: item.collectionId ? (collectionMap.get(item.collectionId) ?? item.collectionId) : undefined,
            locationId: item.locationId ? (locationMap.get(item.locationId) ?? item.locationId) : undefined,
            characterIds: item.characterIds.map((characterId) => characterMap.get(characterId) ?? characterId),
          })),
        );

        await db.goals.bulkAdd(
          sourceGoals.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            linkedSceneIds: item.linkedSceneIds.map((sceneId) => sceneMap.get(sceneId) ?? sceneId),
          })),
        );

        await db.wardrobeItems.bulkAdd(
          sourceWardrobe.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            linkedSceneIds: item.linkedSceneIds.map((sceneId) => sceneMap.get(sceneId) ?? sceneId),
          })),
        );

        await db.belongingItems.bulkAdd(
          sourceBelongings.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            locationId: item.locationId ? (locationMap.get(item.locationId) ?? item.locationId) : undefined,
            linkedSceneIds: item.linkedSceneIds.map((sceneId) => sceneMap.get(sceneId) ?? sceneId),
          })),
        );

        await db.walletTransactions.bulkAdd(
          sourceTransactions.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
          })),
        );

        await db.schoolCourses.bulkAdd(
          sourceCourses.map((item) => ({
            ...item,
            id: courseMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
          })),
        );

        await db.schoolSessions.bulkAdd(
          sourceSessions.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            courseId: courseMap.get(item.courseId) ?? item.courseId,
          })),
        );

        await db.schoolAssignments.bulkAdd(
          sourceAssignments.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            courseId: courseMap.get(item.courseId) ?? item.courseId,
          })),
        );

        await db.schoolYearbookEntries.bulkAdd(
          sourceYearbookEntries.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            linkedCharacterId: item.linkedCharacterId
              ? (characterMap.get(item.linkedCharacterId) ?? item.linkedCharacterId)
              : undefined,
          })),
        );

        await db.schoolReportCards.bulkAdd(
          sourceReportCards.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            courseId: courseMap.get(item.courseId) ?? item.courseId,
          })),
        );

        await db.timelineMilestones.bulkAdd(
          sourceMilestones.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            locationId: item.locationId ? (locationMap.get(item.locationId) ?? item.locationId) : undefined,
            linkedSceneIds: item.linkedSceneIds.map((sceneId) => sceneMap.get(sceneId) ?? sceneId),
          })),
        );

        await db.fameContacts.bulkAdd(
          sourceContacts.map((item) => ({
            ...item,
            id: contactMap.get(item.id) ?? crypto.randomUUID(),
            drId: newDrId,
            linkedCharacterId: item.linkedCharacterId
              ? (characterMap.get(item.linkedCharacterId) ?? item.linkedCharacterId)
              : undefined,
          })),
        );

        await db.fameThreads.bulkAdd(
          sourceThreads.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            contactId: item.contactId ? (contactMap.get(item.contactId) ?? item.contactId) : undefined,
          })),
        );

        await db.famePosts.bulkAdd(
          sourcePosts.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
          })),
        );

        await db.musicTracks.bulkAdd(
          sourceMusicTracks.map((item) => ({
            ...item,
            id: crypto.randomUUID(),
            drId: newDrId,
            linkedSceneId: item.linkedSceneId ? (sceneMap.get(item.linkedSceneId) ?? item.linkedSceneId) : undefined,
          })),
        );
      },
    );

    setSelectedDrId(newDrId);
    setActiveScreen("home");
  }

  async function handleExport() {
    const snapshot = await exportSnapshot();
    buildDownload(snapshot, `align-snapshot-${snapshot.exportedAt.slice(0, 10)}.json`);
    setBackupError(null);
    setBackupMessage(`Exported snapshot v${snapshot.snapshotVersion} with ${snapshot.drs.length} realities.`);
  }

  async function handleInstall() {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();
    const result = await installPrompt.userChoice;

    if (result.outcome === "accepted") {
      setInstallState("installed");
      setInstallPrompt(null);
    }
  }

  async function handleRestoreFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setIsRestoring(true);
    setBackupError(null);
    setBackupMessage(null);

    try {
      const raw = JSON.parse(await file.text());
      const snapshot = parseSnapshot(raw);

      await replaceSnapshot(snapshot);
      lockApp();
      setSelectedDrId(null);
      setSelectedDiaryEntryId(null);
      setIsEditingDiary(false);
      setSelectedSceneId(null);
      setIsEditingScene(false);
      setSelectedLocationId(null);
      setIsEditingLocation(false);
      setSelectedCharacterId(null);
      setIsEditingCharacter(false);
      setEditingRelationshipId(null);
      setSelectedFamilyMemberId(null);
      setIsEditingFamilyMember(false);
      setSelectedEventId(null);
      setIsEditingEvent(false);
      setEditingGoalId(null);
      setEditingMilestoneId(null);
      setEditingWardrobeId(null);
      setEditingTransactionId(null);
      setEditingBelongingId(null);
      setEditingFameContactId(null);
      setSelectedFameThreadId(null);
      setIsEditingFameThread(false);
      setEditingFamePostId(null);
      setEditingCourseId(null);
      setEditingSessionId(null);
      setEditingAssignmentId(null);
      setEditingYearbookId(null);
      setEditingReportCardId(null);
      setSelectedMusicTrackId(null);
      setEditingMusicTrackId(null);
      setDraggingLocationId(null);
      setSyncedDrDateId(null);
      setSelectedScriptSectionId(null);
      setIsCreatingScriptSection(false);
      setEditingDrId(null);
      setActiveScreen("home");
      setSelectedDate(new Date().toISOString().slice(0, 10));
      setBackupMessage(
        `Restored snapshot v${snapshot.snapshotVersion}. Loaded ${snapshot.drs.length} realities from ${file.name}.`,
      );
    } catch (error) {
      setBackupError(
        error instanceof Error
          ? `Could not restore this backup: ${error.message}`
          : "Could not restore this backup file.",
      );
    } finally {
      setIsRestoring(false);
      event.target.value = "";
    }
  }

  if (!loading && drs.length === 0) {
    return (
      <div className="lifa-dark-academia flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-3xl space-y-6">
          <div className="rounded-[2rem] border border-[rgba(189,156,109,0.18)] bg-[rgba(25,18,15,0.84)] px-8 py-10 text-center shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl">
            <p className="text-sm uppercase tracking-[0.28em] text-stone-500">ALIGN</p>
            <h1 className="mt-3 font-serif text-4xl text-stone-900">Create the next reality</h1>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              There are no DRs on this device right now. Start a new one from scratch or use a preinstalled template and let the rest of the app grow around it.
            </p>
          </div>
          <SurfaceCard>
            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">New DR</p>
            <h2 className="mt-2 font-serif text-3xl text-stone-900">Set the world in motion</h2>
            <div className="mt-6">
              <DrComposer defaultDate={todayIsoDate()} onSubmit={handleCreateDr} />
            </div>
          </SurfaceCard>
        </div>
      </div>
    );
  }

  if (loading || !selectedDr) {
    return (
      <div className="lifa-dark-academia flex min-h-screen items-center justify-center px-4">
        <div className="rounded-[2rem] border border-[rgba(189,156,109,0.18)] bg-[rgba(25,18,15,0.84)] px-8 py-10 text-center shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl">
          <p className="text-sm uppercase tracking-[0.28em] text-stone-500">ALIGN</p>
          <h1 className="mt-3 font-serif text-4xl text-stone-900">Initializing your offline notebook</h1>
          <p className="mt-3 text-sm leading-7 text-stone-600">
            Seeding the local database, warming the app shell, and preparing the first DR.
          </p>
        </div>
      </div>
    );
  }

  const activePalette = selectedDr.palette;
  const recentDiary = selectedDiaryEntries?.[0];
  const nextEvent = selectedEvents?.find((event) => event.date >= drCurrentDate) ?? selectedEvents?.[0];
  const goalAverage = selectedGoals?.length
    ? Math.round(selectedGoals.reduce((total, goal) => total + goal.progress, 0) / selectedGoals.length)
    : 0;
  const walletIncome = selectedTransactions?.reduce(
    (total, transaction) => total + (transaction.type === "income" ? transaction.amount : 0),
    0,
  ) ?? 0;
  const walletExpense = selectedTransactions?.reduce(
    (total, transaction) => total + (transaction.type === "expense" ? transaction.amount : 0),
    0,
  ) ?? 0;
  const walletBalance = walletIncome - walletExpense;
  const favoriteDiaryCount = selectedDiaryEntries?.filter((entry) => entry.favorite).length ?? 0;
  const activeModulesCount = selectedDr.modules.length;
  const archivedRealityCount = drs.filter((dr) => dr.archived).length;
  const nestedLocationCount = selectedLocations?.filter((location) => location.parentId).length ?? 0;
  const totalSelectedDayItems =
    eventsForSelectedDay.length + diaryForSelectedDay.length + scenesForSelectedDay.length + schoolBlocksForSelectedDay.length;
  const totalDrNowItems =
    eventsForDrNow.length + diaryForDrNow.length + scenesForDrNow.length + schoolBlocksForDrNow.length;
  const monthEventCount =
    selectedEvents?.filter((event) => isSameMonth(parseISO(event.date), selectedDay)).length ?? 0;
  const openAssignmentsCount =
    selectedAssignments?.filter((assignment) => assignment.status !== "done").length ?? 0;
  const yearbookCount = selectedYearbookEntries?.length ?? 0;
  const reportCardCount = selectedReportCards?.length ?? 0;
  const musicTrackCount = selectedMusicTracks?.length ?? 0;
  const scriptAnchorCount = selectedDr.scriptSections.reduce(
    (total, section) => total + section.bullets.length,
    0,
  );
  const familyRootCount =
    selectedFamilyMembers?.filter((member) => member.parentIds.length === 0).length ?? 0;
  const familyCharacterLinks =
    selectedFamilyMembers?.filter((member) => member.linkedCharacterId).length ?? 0;
  const wardrobeSceneLinks =
    selectedWardrobe?.reduce((total, item) => total + item.linkedSceneIds.length, 0) ?? 0;
  const wardrobeVibeCount = new Set((selectedWardrobe ?? []).map((item) => item.vibe)).size;
  const belongingSceneLinks =
    selectedBelongings?.reduce((total, item) => total + item.linkedSceneIds.length, 0) ?? 0;
  const belongingLocatedCount =
    selectedBelongings?.filter((item) => item.locationId).length ?? 0;
  const locationBacklinkCounts = Object.fromEntries(
    (selectedLocations ?? []).map((location) => [
      location.id,
      (selectedDiaryEntries?.filter((entry) => entry.locationId === location.id).length ?? 0) +
        (selectedEvents?.filter((event) => event.locationId === location.id).length ?? 0) +
        (selectedScenes?.filter((scene) => scene.locationId === location.id).length ?? 0) +
        (selectedMilestones?.filter((milestone) => milestone.locationId === location.id).length ?? 0) +
        (selectedBelongings?.filter((item) => item.locationId === location.id).length ?? 0),
    ]),
  ) as Record<string, number>;
  const totalLocationBacklinks = Object.values(locationBacklinkCounts).reduce((total, count) => total + count, 0);
  const activeLocationBacklinks =
    diaryAtLocation.length +
    eventsAtLocation.length +
    scenesAtLocation.length +
    milestonesAtLocation.length +
    belongingsAtLocation.length;
  const activeLocationTrail = buildLocationTrail(activeLocation, selectedLocations);
  const activeScenePreviewCount = activeScene
    ? scenePreviewBlocks(getSceneText(activeScene, decryptedScenes)).length
    : 0;
  const unreadThreadCount =
    selectedFameThreads?.filter((thread) => thread.unread).length ?? 0;
  const selectedGoalPreview = (selectedGoals ?? []).slice(0, 2);
  const studyDeskItems = [
    ...(selectedDiaryEntries ?? []).slice(0, 2).map((entry) => ({
      id: `desk-diary-${entry.id}`,
      title: entry.title,
      description: `${formatDateLabel(entry.date)} | ${entry.mood}`,
      label: "Diary",
      sortKey: entry.createdAt,
      onOpen: () => openDiaryEntry(entry.id),
    })),
    ...(selectedEvents ?? []).slice(0, 2).map((event) => ({
      id: `desk-event-${event.id}`,
      title: event.title,
      description: `${formatDateLabel(event.date)} | ${event.startTime} - ${event.endTime}`,
      label: "Calendar",
      sortKey: `${event.date}T${event.startTime}:00.000Z`,
      onOpen: () => openCalendarEvent(event.id, event.date),
    })),
    ...(selectedScenes ?? []).slice(0, 2).map((scene) => ({
      id: `desk-scene-${scene.id}`,
      title: scene.title,
      description: `${scene.mode} | ${scene.mood}`,
      label: "Scene",
      sortKey: scene.updatedAt,
      onOpen: () => openScene(scene.id),
    })),
    ...(selectedMusicTracks ?? []).slice(0, 2).map((track) => ({
      id: `desk-track-${track.id}`,
      title: track.title,
      description: `${track.artist} | ${track.mood}`,
      label: "Music",
      sortKey: `${track.listenedOn}T12:00:00.000Z`,
      onOpen: () => openMusicTrack(track.id),
    })),
  ]
    .sort((left, right) => right.sortKey.localeCompare(left.sortKey))
    .slice(0, 6);
  const moduleMapInsights: Record<
    ModuleId,
    {
      count: string;
      note: string;
      createLabel: string;
      highlights: string[];
    }
  > = {
    script: {
      count: `${selectedDr.scriptSections.length} sections`,
      note: `${scriptAnchorCount} anchor notes keep the logic of the world stable.`,
      createLabel: "Add section",
      highlights: selectedDr.scriptSections.slice(0, 3).map((section) => section.title),
    },
    diary: {
      count: `${selectedDiaryEntries?.length ?? 0} entries`,
      note: `${favoriteDiaryCount} favorites and ${diaryForDrNow.length} entries tied to the DR date.`,
      createLabel: "New entry",
      highlights: (selectedDiaryEntries ?? []).slice(0, 3).map((entry) => entry.title),
    },
    calendar: {
      count: `${(selectedEvents?.length ?? 0) + (selectedSchoolSessions?.length ?? 0)} anchors`,
      note: `${monthEventCount} events this month and ${schoolBlocksForDrNow.length} school blocks on the current DR day.`,
      createLabel: "New event",
      highlights: [
        ...(selectedEvents ?? []).slice(0, 2).map((event) => event.title),
        ...(schoolBlocksForDrNow ?? []).slice(0, 1).map((session) => findById(selectedCourses, session.courseId)?.name ?? "School block"),
      ],
    },
    characters: {
      count: `${selectedCharacters?.length ?? 0} characters`,
      note: `${selectedRelationships?.length ?? 0} relationship links shape the emotional center of the DR.`,
      createLabel: "Add character",
      highlights: (selectedCharacters ?? []).slice(0, 3).map((character) => character.name),
    },
    relationships: {
      count: `${selectedRelationships?.length ?? 0} links`,
      note: `${selectedCharacters?.length ?? 0} people are available to connect, tension, or pull apart.`,
      createLabel: "Add relationship",
      highlights: (selectedRelationships ?? [])
        .slice(0, 3)
        .map((relationship) => {
          const from = findById(selectedCharacters, relationship.fromCharacterId)?.name ?? "Someone";
          const to = findById(selectedCharacters, relationship.toCharacterId)?.name ?? "Someone";
          return `${from} -> ${to}`;
        }),
    },
    family: {
      count: `${selectedFamilyMembers?.length ?? 0} members`,
      note: `${familyRootCount} roots and ${familyCharacterLinks} links back into the main cast.`,
      createLabel: "Add member",
      highlights: (selectedFamilyMembers ?? []).slice(0, 3).map((member) => member.name),
    },
    scenes: {
      count: `${selectedScenes?.length ?? 0} scenes`,
      note: `${selectedCollections?.length ?? 0} collections organize the story into larger arcs.`,
      createLabel: "New scene",
      highlights: (selectedScenes ?? []).slice(0, 3).map((scene) => scene.title),
    },
    locations: {
      count: `${selectedLocations?.length ?? 0} places`,
      note: `${nestedLocationCount} nested spaces and ${totalLocationBacklinks} backlinks across the world.`,
      createLabel: "Add location",
      highlights: (selectedLocations ?? []).slice(0, 3).map((location) => location.name),
    },
    goals: {
      count: `${(selectedGoals?.length ?? 0) + (selectedMilestones?.length ?? 0)} arc items`,
      note: `${goalAverage}% average progress across the current goals and milestones.`,
      createLabel: "Add goal",
      highlights: [
        ...(selectedGoals ?? []).slice(0, 2).map((goal) => goal.title),
        ...(selectedMilestones ?? []).slice(0, 1).map((milestone) => milestone.title),
      ],
    },
    wardrobe: {
      count: `${selectedWardrobe?.length ?? 0} looks`,
      note: `${wardrobeVibeCount} vibes and ${wardrobeSceneLinks} scene links give the DR visual texture.`,
      createLabel: "Add look",
      highlights: (selectedWardrobe ?? []).slice(0, 3).map((item) => item.name),
    },
    wallet: {
      count: `${selectedTransactions?.length ?? 0} transactions`,
      note: `Current balance is ${walletBalance.toFixed(2)} with grounded day-to-day detail.`,
      createLabel: "Add transaction",
      highlights: (selectedTransactions ?? []).slice(0, 3).map((transaction) => transaction.title),
    },
    belongings: {
      count: `${selectedBelongings?.length ?? 0} items`,
      note: `${belongingLocatedCount} placed in locations and ${belongingSceneLinks} tied directly to scenes.`,
      createLabel: "Add belonging",
      highlights: (selectedBelongings ?? []).slice(0, 3).map((item) => item.name),
    },
    fame: {
      count: `${(selectedFameContacts?.length ?? 0) + (selectedFameThreads?.length ?? 0) + (selectedFamePosts?.length ?? 0)} signals`,
      note: `${unreadThreadCount} unread threads and a full social layer that stays under your control.`,
      createLabel: "Add contact",
      highlights: [
        ...(selectedFameContacts ?? []).slice(0, 2).map((contact) => contact.name),
        ...(selectedFameThreads ?? []).slice(0, 1).map((thread) => thread.title),
      ],
    },
    music: {
      count: `${musicTrackCount} tracks`,
      note: `${(selectedMusicTracks ?? []).filter((track) => track.linkedSceneId).length} tracks linked directly into scenes.`,
      createLabel: "Add track",
      highlights: (selectedMusicTracks ?? []).slice(0, 3).map((track) => `${track.title} - ${track.artist}`),
    },
    school: {
      count: `${(selectedCourses?.length ?? 0) + (selectedSchoolSessions?.length ?? 0) + (selectedAssignments?.length ?? 0)} school items`,
      note: `${yearbookCount} yearbook entries and ${reportCardCount} report lines deepen the lived school layer.`,
      createLabel: "Add school item",
      highlights: [
        ...(selectedCourses ?? []).slice(0, 2).map((course) => course.name),
        ...(selectedAssignments ?? []).slice(0, 1).map((assignment) => assignment.title),
      ],
    },
  };
  const selectedHomeModule = selectedHomeModuleId && selectedDr.modules.includes(selectedHomeModuleId)
    ? selectedHomeModuleId
    : (selectedDr.modules[0] ?? "script");
  const previewedHomeModule = hoveredHomeModuleId && selectedDr.modules.includes(hoveredHomeModuleId)
    ? hoveredHomeModuleId
    : selectedHomeModule;
  const selectedHomeModuleDetails = moduleDetails[previewedHomeModule];
  const selectedHomeModuleInsight = moduleMapInsights[previewedHomeModule];
  const SelectedHomeModuleIcon = selectedHomeModuleDetails.icon;
  const isHomeModulePreviewHover = previewedHomeModule !== selectedHomeModule;
  const worldReadiness = [
    {
      id: "script",
      label: "Script foundation",
      value: `${selectedDr.scriptSections.length} sections`,
      complete: selectedDr.scriptSections.length >= 4,
      hint: "Set the truth layer first so every other module has something stable to attach to.",
      screen: "script" as const,
    },
    {
      id: "people",
      label: "People",
      value: `${selectedCharacters?.length ?? 0} characters`,
      complete: (selectedCharacters?.length ?? 0) >= 2,
      hint: "A DR starts feeling inhabited fast once two or three anchor people exist.",
      screen: "people" as const,
    },
    {
      id: "places",
      label: "Places",
      value: `${selectedLocations?.length ?? 0} locations`,
      complete: (selectedLocations?.length ?? 0) >= 3,
      hint: "Add a home base, one public place, and one scene-heavy place to ground the world.",
      screen: "locations" as const,
    },
    {
      id: "time",
      label: "Time structure",
      value: `${(selectedEvents?.length ?? 0) + (selectedSchoolSessions?.length ?? 0)} anchors`,
      complete: ((selectedEvents?.length ?? 0) + (selectedSchoolSessions?.length ?? 0)) >= 3,
      hint: "Calendar events or timetable blocks are what make the DR feel continuous instead of static.",
      screen: "calendar" as const,
    },
    {
      id: "scenes",
      label: "Scenes",
      value: `${selectedScenes?.length ?? 0} written`,
      complete: (selectedScenes?.length ?? 0) >= 1,
      hint: "One good scene does more for immersion than a dozen disconnected facts.",
      screen: "scenes" as const,
    },
    {
      id: "texture",
      label: "Texture",
      value: `${(selectedWardrobe?.length ?? 0) + (selectedBelongings?.length ?? 0) + musicTrackCount} details`,
      complete: ((selectedWardrobe?.length ?? 0) + (selectedBelongings?.length ?? 0) + musicTrackCount) >= 3,
      hint: "Outfits, belongings, and songs are the smallest details that make a world feel personal.",
      screen: "music" as const,
    },
  ];
  const readinessCompleteCount = worldReadiness.filter((step) => step.complete).length;
  const readinessPercent = Math.round((readinessCompleteCount / worldReadiness.length) * 100);
  const nextReadinessStep = worldReadiness.find((step) => !step.complete) ?? worldReadiness[worldReadiness.length - 1];
  const runCommand = (action: () => void) => () => {
    setIsCommandPaletteOpen(false);
    setCommandQuery("");
    action();
  };
  const commandPaletteItems = [
    ...screenOrder.map((screenId) => ({
      id: `screen-${screenId}`,
      label: screenDetails[screenId].label,
      description: screenDetails[screenId].description,
      keywords: `${screenDetails[screenId].label} ${screenDetails[screenId].group} ${screenDetails[screenId].focusHint}`,
      section: "Navigate",
      icon: screenDetails[screenId].icon,
      meta: screenDetails[screenId].group,
      onSelect: runCommand(() => setActiveScreen(screenId)),
    })),
    {
      id: "create-diary",
      label: "New diary entry",
      description: "Capture what happened and how it felt.",
      keywords: "new create diary memory journal entry",
      section: "Create",
      icon: NotebookPen,
      meta: "Diary",
      onSelect: runCommand(startNewDiaryEntry),
    },
    {
      id: "create-event",
      label: "New calendar event",
      description: "Place a new anchor in time.",
      keywords: "new create calendar event time schedule",
      section: "Create",
      icon: CalendarDays,
      meta: "Calendar",
      onSelect: runCommand(startNewCalendarEvent),
    },
    {
      id: "create-scene",
      label: "New scene",
      description: "Open the writing studio and keep the story moving.",
      keywords: "new create scene screenplay dialogue book",
      section: "Create",
      icon: Drama,
      meta: "Scenes",
      onSelect: runCommand(startNewSceneDraft),
    },
    {
      id: "create-character",
      label: "New character",
      description: "Add another person to the current world.",
      keywords: "new create character people profile",
      section: "Create",
      icon: Users,
      meta: "People",
      onSelect: runCommand(startNewCharacterProfile),
    },
    {
      id: "create-location",
      label: "New location",
      description: "Expand the map of the DR.",
      keywords: "new create location place map",
      section: "Create",
      icon: MapPinned,
      meta: "Locations",
      onSelect: runCommand(startNewLocationEntry),
    },
    {
      id: "create-track",
      label: "New track",
      description: "Add to the soundtrack of the DR.",
      keywords: "new create track music soundtrack song",
      section: "Create",
      icon: Disc3,
      meta: "Music",
      onSelect: runCommand(startNewMusicTrack),
    },
    {
      id: "create-dr",
      label: "New DR",
      description: "Create another world from scratch or template.",
      keywords: "new create dr world reality template",
      section: "Create",
      icon: Sparkles,
      meta: "DR Manager",
      onSelect: runCommand(() => {
        setEditingDrId(null);
        setActiveScreen("drs");
      }),
    },
    ...selectedDr.scriptSections.map((section) => ({
      id: `script-section-${section.id}`,
      label: section.title,
      description: section.summary,
      keywords: `${section.title} ${section.summary} ${section.bullets.join(" ")}`,
      section: "Current world",
      icon: ScrollText,
      meta: "Script",
      onSelect: runCommand(() => {
        setIsCreatingScriptSection(false);
        setSelectedScriptSectionId(section.id);
        setActiveScreen("script");
      }),
    })),
    ...(selectedDiaryEntries ?? []).slice(0, 5).map((entry) => ({
      id: `diary-entry-${entry.id}`,
      label: entry.title,
      description: `${formatDateLabel(entry.date)} | ${entry.mood}`,
      keywords: `${entry.title} ${entry.mood} ${entry.type}`,
      section: "Current world",
      icon: NotebookPen,
      meta: "Diary",
      onSelect: runCommand(() => openDiaryEntry(entry.id)),
    })),
    ...(selectedScenes ?? []).slice(0, 5).map((scene) => ({
      id: `scene-item-${scene.id}`,
      label: scene.title,
      description: `${scene.mode} | ${scene.mood}`,
      keywords: `${scene.title} ${scene.mode} ${scene.mood}`,
      section: "Current world",
      icon: Drama,
      meta: "Scene",
      onSelect: runCommand(() => openScene(scene.id)),
    })),
    ...(selectedCharacters ?? []).slice(0, 5).map((character) => ({
      id: `character-item-${character.id}`,
      label: character.name,
      description: `${character.role} | ${character.relationship}`,
      keywords: `${character.name} ${character.role} ${character.relationship} ${character.aesthetic}`,
      section: "Current world",
      icon: Users,
      meta: "People",
      onSelect: runCommand(() => openCharacter(character.id)),
    })),
    ...(selectedLocations ?? []).slice(0, 5).map((location) => ({
      id: `location-item-${location.id}`,
      label: location.name,
      description: `${location.kind} | ${location.description}`,
      keywords: `${location.name} ${location.kind} ${location.description}`,
      section: "Current world",
      icon: MapPinned,
      meta: "Location",
      onSelect: runCommand(() => openLocation(location.id)),
    })),
    ...(selectedEvents ?? []).slice(0, 5).map((event) => ({
      id: `event-item-${event.id}`,
      label: event.title,
      description: `${formatDateLabel(event.date)} | ${event.startTime} - ${event.endTime}`,
      keywords: `${event.title} ${event.category} ${event.description}`,
      section: "Current world",
      icon: CalendarDays,
      meta: "Calendar",
      onSelect: runCommand(() => openCalendarEvent(event.id, event.date)),
    })),
    ...(selectedMusicTracks ?? []).slice(0, 4).map((track) => ({
      id: `music-item-${track.id}`,
      label: track.title,
      description: `${track.artist} | ${track.mood}`,
      keywords: `${track.title} ${track.artist} ${track.album ?? ""} ${track.mood}`,
      section: "Current world",
      icon: Disc3,
      meta: "Music",
      onSelect: runCommand(() => openMusicTrack(track.id)),
    })),
  ]
    .filter((item) =>
      matchesCommand(deferredCommandQuery, item.label, item.description, item.keywords, item.meta, item.section),
    )
    .slice(0, 24);
  const screenCounts: ScreenCounterMap = {
    home: `${readinessPercent}%`,
    script: String(selectedDr.scriptSections.length),
    timeline: String((selectedGoals?.length ?? 0) + (selectedMilestones?.length ?? 0)),
    diary: String(selectedDiaryEntries?.length ?? 0),
    calendar: String((selectedEvents?.length ?? 0) + schoolBlocksForDrNow.length),
    scenes: String(selectedScenes?.length ?? 0),
    people: String(selectedCharacters?.length ?? 0),
    family: String(selectedFamilyMembers?.length ?? 0),
    locations: String(selectedLocations?.length ?? 0),
    school: String(selectedCourses?.length ?? 0),
    wardrobe: String(selectedWardrobe?.length ?? 0),
    belongings: String(selectedBelongings?.length ?? 0),
    wallet: String(selectedTransactions?.length ?? 0),
    fame: String((selectedFameContacts?.length ?? 0) + (selectedFameThreads?.length ?? 0)),
    music: String(selectedMusicTracks?.length ?? 0),
    drs: String(drs.length),
    library: String(characters.length + locations.length + sceneCollections.length),
    settings: security ? "Lock" : "Ready",
  };
  const workspaceActions: WorkspaceAction[] = activeScreen === "home"
    ? [
        { id: "home-diary", label: "New diary entry", icon: Plus, onClick: startNewDiaryEntry, tone: "primary" },
        { id: "home-event", label: "New event", icon: Plus, onClick: startNewCalendarEvent },
        { id: "home-scene", label: "New scene", icon: Plus, onClick: startNewSceneDraft },
      ]
    : activeScreen === "script"
      ? [
          { id: "script-new", label: "Add section", icon: Plus, onClick: () => { setIsCreatingScriptSection(true); setSelectedScriptSectionId(null); } , tone: "primary" },
          { id: "script-delete", label: "Delete current", icon: Trash2, onClick: () => void handleDeleteScriptSection(), tone: "danger", disabled: !activeScriptSection },
        ]
      : activeScreen === "people"
        ? [
            { id: "people-new", label: "Add character", icon: Plus, onClick: startNewCharacterProfile, tone: "primary" },
            { id: "people-rel", label: "Add relationship", icon: Plus, onClick: () => setEditingRelationshipId(null) },
            { id: "people-edit", label: "Edit current", icon: PencilLine, onClick: () => setIsEditingCharacter(true), disabled: !activeCharacter },
            { id: "people-delete", label: "Delete current", icon: Trash2, onClick: () => void handleCharacterDelete(), tone: "danger", disabled: !activeCharacter },
          ]
        : activeScreen === "family"
          ? [
              { id: "family-new", label: "Add member", icon: Plus, onClick: () => { setSelectedFamilyMemberId(null); setIsEditingFamilyMember(false); }, tone: "primary" },
              { id: "family-edit", label: "Edit current", icon: PencilLine, onClick: () => setIsEditingFamilyMember(true), disabled: !activeFamilyMember },
              { id: "family-delete", label: "Delete current", icon: Trash2, onClick: () => void handleFamilyMemberDelete(), tone: "danger", disabled: !activeFamilyMember },
            ]
          : activeScreen === "locations"
            ? [
                { id: "locations-new", label: "Add location", icon: Plus, onClick: startNewLocationEntry, tone: "primary" },
                { id: "locations-edit", label: "Edit current", icon: PencilLine, onClick: () => setIsEditingLocation(true), disabled: !activeLocation },
                { id: "locations-delete", label: "Delete current", icon: Trash2, onClick: () => void handleLocationDelete(), tone: "danger", disabled: !activeLocation },
              ]
            : activeScreen === "timeline"
              ? [
                  { id: "timeline-goal", label: "Add goal", icon: Plus, onClick: () => setEditingGoalId(null), tone: "primary" },
                  { id: "timeline-milestone", label: "Add milestone", icon: Plus, onClick: () => setEditingMilestoneId(null) },
                ]
              : activeScreen === "diary"
                ? [
                    { id: "diary-new", label: "Add entry", icon: Plus, onClick: startNewDiaryEntry, tone: "primary" },
                    { id: "diary-edit", label: "Edit current", icon: PencilLine, onClick: () => setIsEditingDiary(true), disabled: !activeDiaryEntry },
                    { id: "diary-delete", label: "Delete current", icon: Trash2, onClick: () => void handleDiaryDelete(), tone: "danger", disabled: !activeDiaryEntry },
                  ]
                : activeScreen === "calendar"
                  ? [
                      { id: "calendar-new", label: "Add event", icon: Plus, onClick: startNewCalendarEvent, tone: "primary" },
                      { id: "calendar-edit", label: "Edit current", icon: PencilLine, onClick: () => setIsEditingEvent(true), disabled: !activeCalendarEvent },
                      { id: "calendar-delete", label: "Delete current", icon: Trash2, onClick: () => void handleEventDelete(), tone: "danger", disabled: !activeCalendarEvent },
                    ]
                  : activeScreen === "scenes"
                    ? [
                        { id: "scenes-new", label: "Add scene", icon: Plus, onClick: startNewSceneDraft, tone: "primary" },
                        { id: "scenes-edit", label: "Edit current", icon: PencilLine, onClick: () => setIsEditingScene(true), disabled: !activeScene },
                        { id: "scenes-delete", label: "Delete current", icon: Trash2, onClick: () => void handleSceneDelete(), tone: "danger", disabled: !activeScene },
                      ]
                    : activeScreen === "wardrobe"
                      ? [
                          { id: "wardrobe-new", label: "Add look", icon: Plus, onClick: () => setEditingWardrobeId(null), tone: "primary" },
                        ]
                      : activeScreen === "wallet"
                        ? [
                            { id: "wallet-new", label: "Add transaction", icon: Plus, onClick: () => setEditingTransactionId(null), tone: "primary" },
                          ]
                        : activeScreen === "belongings"
                          ? [
                              { id: "belongings-new", label: "Add belonging", icon: Plus, onClick: () => setEditingBelongingId(null), tone: "primary" },
                            ]
                          : activeScreen === "fame"
                            ? [
                                { id: "fame-contact", label: "Add contact", icon: Plus, onClick: () => setEditingFameContactId(null), tone: "primary" },
                                { id: "fame-thread", label: "Add thread", icon: Plus, onClick: () => { setSelectedFameThreadId(null); setIsEditingFameThread(false); } },
                                { id: "fame-post", label: "Add post", icon: Plus, onClick: () => setEditingFamePostId(null) },
                                { id: "fame-edit", label: "Edit current thread", icon: PencilLine, onClick: () => setIsEditingFameThread(true), disabled: !activeFameThread },
                                { id: "fame-delete", label: "Delete current thread", icon: Trash2, onClick: () => void handleFameThreadDelete(), tone: "danger", disabled: !activeFameThread },
                              ]
                            : activeScreen === "music"
                              ? [
                                  { id: "music-new", label: "Add track", icon: Plus, onClick: startNewMusicTrack, tone: "primary" },
                                  { id: "music-edit", label: "Edit current", icon: PencilLine, onClick: () => activeMusicTrack ? setEditingMusicTrackId(activeMusicTrack.id) : undefined, disabled: !activeMusicTrack },
                                  { id: "music-delete", label: "Delete current", icon: Trash2, onClick: () => activeMusicTrack ? void handleMusicTrackDelete(activeMusicTrack.id) : undefined, tone: "danger", disabled: !activeMusicTrack },
                                ]
                              : activeScreen === "school"
                                ? [
                                    { id: "school-course", label: "Add course", icon: Plus, onClick: () => setEditingCourseId(null), tone: "primary" },
                                    { id: "school-session", label: "Add timetable block", icon: Plus, onClick: () => setEditingSessionId(null) },
                                    { id: "school-assignment", label: "Add assignment", icon: Plus, onClick: () => setEditingAssignmentId(null) },
                                    { id: "school-yearbook", label: "Add yearbook entry", icon: Plus, onClick: () => setEditingYearbookId(null) },
                                    { id: "school-report", label: "Add report line", icon: Plus, onClick: () => setEditingReportCardId(null) },
                                  ]
                                : activeScreen === "drs"
                                  ? [
                                      { id: "drs-new", label: "Add DR", icon: Plus, onClick: () => setEditingDrId(null), tone: "primary" },
                                    ]
                                  : activeScreen === "settings"
                                    ? [
                                        { id: "settings-export", label: "Export backup", icon: Download, onClick: () => void handleExport(), tone: "primary" },
                                        { id: "settings-lock", label: "Lock app", icon: Lock, onClick: () => lockApp(), disabled: !security },
                                      ]
                                    : [];
  const activeScreenStats: Record<AppScreen, Array<{ label: string; value: string }>> = {
    home: [
      { label: "Modules", value: String(activeModulesCount) },
      { label: "Now", value: String(totalDrNowItems) },
      { label: "Ready", value: `${readinessPercent}%` },
    ],
    drs: [
      { label: "Realities", value: String(drs.length) },
      { label: "Archived", value: String(archivedRealityCount) },
      { label: "This DR", value: String(activeModulesCount) },
    ],
    script: [
      { label: "Sections", value: String(selectedDr.scriptSections.length) },
      { label: "Anchors", value: String(scriptAnchorCount) },
      { label: "Updated", value: format(parseISO(selectedDr.updatedAt), "MMM d") },
    ],
    people: [
      { label: "Characters", value: String(selectedCharacters?.length ?? 0) },
      { label: "Links", value: String(selectedRelationships?.length ?? 0) },
      { label: "Focus", value: String(activeCharacterRelationships.length) },
    ],
    family: [
      { label: "Members", value: String(selectedFamilyMembers?.length ?? 0) },
      { label: "Roots", value: String(familyRootCount) },
      { label: "Linked", value: String(familyCharacterLinks) },
    ],
    locations: [
      { label: "Places", value: String(selectedLocations?.length ?? 0) },
      { label: "Nested", value: String(nestedLocationCount) },
      { label: "Links here", value: String(activeLocationBacklinks) },
    ],
    timeline: [
      { label: "Goals", value: String(selectedGoals?.length ?? 0) },
      { label: "Milestones", value: String(selectedMilestones?.length ?? 0) },
      { label: "Average", value: `${goalAverage}%` },
    ],
    diary: [
      { label: "Entries", value: String(selectedDiaryEntries?.length ?? 0) },
      { label: "Favorites", value: String(favoriteDiaryCount) },
      { label: "Today", value: String(diaryForSelectedDay.length) },
    ],
    calendar: [
      { label: "This month", value: String(monthEventCount) },
      { label: "Selected day", value: String(eventsForSelectedDay.length) },
      { label: "All items", value: String(totalSelectedDayItems) },
    ],
    scenes: [
      { label: "Collections", value: String(selectedCollections?.length ?? 0) },
      { label: "Scenes", value: String(selectedScenes?.length ?? 0) },
      { label: "Preview lines", value: String(activeScenePreviewCount) },
    ],
    wardrobe: [
      { label: "Looks", value: String(selectedWardrobe?.length ?? 0) },
      { label: "Scene links", value: String(wardrobeSceneLinks) },
      { label: "Vibes", value: String(wardrobeVibeCount) },
    ],
    wallet: [
      { label: "Net", value: walletBalance.toFixed(2) },
      { label: "Income", value: walletIncome.toFixed(2) },
      { label: "Expense", value: walletExpense.toFixed(2) },
    ],
    belongings: [
      { label: "Items", value: String(selectedBelongings?.length ?? 0) },
      { label: "Placed", value: String(belongingLocatedCount) },
      { label: "Scene links", value: String(belongingSceneLinks) },
    ],
    fame: [
      { label: "Contacts", value: String(selectedFameContacts?.length ?? 0) },
      { label: "Threads", value: String(selectedFameThreads?.length ?? 0) },
      { label: "Unread", value: String(unreadThreadCount) },
    ],
    music: [
      { label: "Tracks", value: String(musicTrackCount) },
      { label: "Scenes linked", value: String((selectedMusicTracks ?? []).filter((track) => track.linkedSceneId).length) },
      { label: "Latest", value: activeMusicTrack ? formatDateLabel(activeMusicTrack.listenedOn) : "None" },
    ],
    school: [
      { label: "Courses", value: String(selectedCourses?.length ?? 0) },
      { label: "Blocks", value: String(selectedSchoolSessions?.length ?? 0) },
      { label: "Records", value: String(yearbookCount + reportCardCount) },
    ],
    library: [
      { label: "Characters", value: String(characters.length) },
      { label: "Locations", value: String(locations.length) },
      { label: "Collections", value: String(sceneCollections.length) },
    ],
    settings: [
      { label: "Lock", value: security ? "Enabled" : "Available" },
      { label: "Backup", value: "JSON" },
      {
        label: "Install",
        value:
          installState === "installed" ? "Installed" : installState === "available" ? "Ready" : "PWA",
      },
    ],
  };

  return (
    <>
      <div
        className="lifa-dark-academia min-h-screen text-stone-900"
        style={{
          background: `radial-gradient(circle at top left, rgba(211,184,139,0.08), transparent 28%), radial-gradient(circle at 85% 10%, ${activePalette.accent}22, transparent 24%), linear-gradient(180deg, #0f0b09 0%, #15100d 28%, #1d1511 100%)`,
        }}
      >
        <div className="pointer-events-none fixed inset-0 opacity-25 [background-image:radial-gradient(rgba(214,193,154,0.12)_0.7px,transparent_0.7px)] [background-size:15px_15px]" />

        <div
          className={cx(
            "relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-4 pb-24 pt-5 sm:px-6 lg:px-8",
            isLocked && "blur-[2px]",
          )}
        >
          <header className="mb-5 flex flex-col gap-4 rounded-[1.9rem] border border-[rgba(189,156,109,0.18)] bg-[linear-gradient(135deg,rgba(28,20,16,0.92),rgba(22,16,13,0.9))] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <span className="mt-1 flex size-12 shrink-0 items-center justify-center rounded-full border border-[rgba(197,164,116,0.22)] bg-[rgba(61,44,34,0.84)] text-[#f2e7d4]">
                <Sparkles className="size-5" />
              </span>
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-[#a58f74]">Private offline reality system</p>
                <h1 className="mt-2 font-serif text-3xl text-[#f4ead8] sm:text-4xl">ALIGN</h1>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-[#ccb89d]">
                  A quiet notebook and control system for worlds, time, scenes, and memory. Everything stays local to this device.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                className="rounded-full border border-[rgba(197,164,116,0.24)] bg-[rgba(43,31,24,0.78)] px-4 py-2 text-sm text-[#e8dbc7] transition hover:bg-[rgba(58,41,32,0.86)]"
                onClick={() => {
                  setIsQuickCreateOpen(false);
                  setCommandQuery("");
                  setIsCommandPaletteOpen(true);
                }}
                type="button"
              >
                Search / Command K
              </button>
              <span className="rounded-full border border-stone-200/80 bg-white/70 px-4 py-2 text-sm text-stone-700">
                {isOnline ? "Offline-first" : "Offline now"}
              </span>
              <span className="rounded-full border border-stone-200/80 bg-white/70 px-4 py-2 text-sm text-stone-700">
                {security ? "App lock enabled" : "Lock available"}
              </span>
              <span className="rounded-full border border-stone-200/80 bg-white/70 px-4 py-2 text-sm text-stone-700">
                DR now: {formatWorldDateLabel(drCurrentDate)}
              </span>
              {installState === "available" ? (
                <button
                  className="rounded-full bg-stone-900 px-4 py-2 text-sm text-stone-50 transition hover:bg-stone-700"
                  onClick={() => void handleInstall()}
                  type="button"
                >
                  Install app
                </button>
              ) : (
                <span className="rounded-full border border-stone-200/80 bg-white/70 px-4 py-2 text-sm text-stone-700">
                  {installState === "installed" ? "Installed" : "PWA ready"}
                </span>
              )}
            </div>
          </header>

          <div className="grid flex-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
            <aside className="hidden flex-col gap-6 lg:flex">
              <NavigationRail activeScreen={activeScreen} counts={screenCounts} onChange={setActiveScreen} />

              <SurfaceCard>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Current world</p>
                  <button
                    className="rounded-full border border-stone-200/80 bg-white/70 px-3 py-2 text-xs uppercase tracking-[0.2em] text-stone-600 transition hover:bg-white"
                    onClick={() => setActiveScreen("drs")}
                    type="button"
                  >
                    Worlds
                  </button>
                </div>
                <div
                  className="mt-4 rounded-[1.8rem] p-5 text-stone-50"
                  style={{
                    background: `linear-gradient(145deg, ${activePalette.accent}, ${activePalette.highlight})`,
                  }}
                >
                  <p className="text-sm opacity-80">{selectedDr.note}</p>
                  <h2 className="mt-2 font-serif text-3xl">{selectedDr.name}</h2>
                  <p className="mt-3 text-sm leading-7 text-stone-50/85">{selectedDr.summary}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/16 px-3 py-1 text-xs uppercase tracking-[0.22em] text-stone-50/82">
                      {selectedDr.coverLabel}
                    </span>
                    <span className="rounded-full bg-white/16 px-3 py-1 text-xs uppercase tracking-[0.22em] text-stone-50/82">
                      {formatWorldDateLabel(drCurrentDate)}
                    </span>
                  </div>
                </div>
                {selectedDr.quote ? (
                  <p className="mt-4 text-sm leading-7 text-stone-600">
                    &ldquo;{selectedDr.quote}&rdquo;
                  </p>
                ) : null}
                <div className="mt-4 grid gap-2">
                  <button
                    className="flex items-center justify-between rounded-[1.2rem] border border-stone-200/80 bg-white/68 px-4 py-3 text-left text-sm text-stone-700 transition hover:bg-white"
                    onClick={() => {
                      setSelectedDate(drCurrentDate);
                      setActiveScreen("calendar");
                    }}
                    type="button"
                  >
                    <span>Open DR now</span>
                    <CalendarDays className="size-4 text-stone-400" />
                  </button>
                  <button
                    className="flex items-center justify-between rounded-[1.2rem] border border-stone-200/80 bg-white/68 px-4 py-3 text-left text-sm text-stone-700 transition hover:bg-white"
                    onClick={() => setActiveScreen("script")}
                    type="button"
                  >
                    <span>Open script</span>
                    <ScrollText className="size-4 text-stone-400" />
                  </button>
                </div>
              </SurfaceCard>

              <SurfaceCard>
                <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Today at a glance</p>
                <h2 className="mt-2 font-serif text-3xl text-stone-900">{formatWorldDateLabel(drCurrentDate)}</h2>
                <p className="mt-2 text-sm leading-7 text-stone-600">
                  This panel follows the DR current date, even when you browse other days inside the calendar.
                </p>

                <div className="mt-4 rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                  <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Next anchor</p>
                  <p className="mt-2 font-medium text-stone-900">{nextEvent?.title ?? "Quiet day"}</p>
                  <p className="mt-2 text-sm leading-6 text-stone-600">
                    {nextEvent
                      ? `${formatDateLabel(nextEvent.date)} | ${nextEvent.startTime} - ${nextEvent.endTime}`
                      : "No calendar event is scheduled yet for this stretch of time."}
                  </p>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  <div className="rounded-[1.35rem] border border-stone-200/70 bg-white/72 p-4">
                    <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Diary today</p>
                    <p className="mt-2 text-2xl font-semibold text-stone-900">{diaryForDrNow.length}</p>
                  </div>
                  <div className="rounded-[1.35rem] border border-stone-200/70 bg-white/72 p-4">
                    <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Events today</p>
                    <p className="mt-2 text-2xl font-semibold text-stone-900">{eventsForDrNow.length}</p>
                  </div>
                  <div className="rounded-[1.35rem] border border-stone-200/70 bg-white/72 p-4">
                    <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Scenes now</p>
                    <p className="mt-2 text-2xl font-semibold text-stone-900">{scenesForDrNow.length}</p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <button
                    className="flex w-full items-center justify-between rounded-[1.2rem] border border-stone-200/80 bg-white/68 px-4 py-3 text-left text-sm text-stone-700 transition hover:bg-white"
                    onClick={() => {
                      setSelectedDate(drCurrentDate);
                      setActiveScreen("diary");
                    }}
                    type="button"
                  >
                    <span>Write in Diary</span>
                    <NotebookPen className="size-4 text-stone-400" />
                  </button>
                  <button
                    className="flex w-full items-center justify-between rounded-[1.2rem] border border-stone-200/80 bg-white/68 px-4 py-3 text-left text-sm text-stone-700 transition hover:bg-white"
                    onClick={() => {
                      setSelectedDate(drCurrentDate);
                      setActiveScreen("calendar");
                    }}
                    type="button"
                  >
                    <span>Open Calendar</span>
                    <CalendarDays className="size-4 text-stone-400" />
                  </button>
                  <button
                    className="flex w-full items-center justify-between rounded-[1.2rem] border border-stone-200/80 bg-white/68 px-4 py-3 text-left text-sm text-stone-700 transition hover:bg-white"
                    onClick={() => {
                      setSelectedDate(drCurrentDate);
                      setActiveScreen("scenes");
                    }}
                    type="button"
                  >
                    <span>Continue Scenes</span>
                    <Drama className="size-4 text-stone-400" />
                  </button>
                </div>

                {selectedGoalPreview.length ? (
                  <div className="mt-5 space-y-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Active goals</p>
                    {selectedGoalPreview.map((goal) => (
                      <div key={goal.id} className="rounded-[1.35rem] border border-stone-200/70 bg-white/72 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-medium text-stone-900">{goal.title}</p>
                          <span className="text-sm text-stone-500">{goal.progress}%</span>
                        </div>
                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-stone-200">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${goal.progress}%`,
                              background: `linear-gradient(90deg, ${activePalette.accent}, ${activePalette.highlight})`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}
              </SurfaceCard>
            </aside>

            <main className="flex min-w-0 flex-col gap-6">
              <CompactScreenSwitcher activeScreen={activeScreen} counts={screenCounts} onChange={setActiveScreen} />
              <WorkspaceHeader
                activePalette={activePalette}
                activeScreen={activeScreen}
                drCurrentDate={drCurrentDate}
                onChange={setActiveScreen}
                selectedDrName={selectedDr.name}
                stats={activeScreenStats[activeScreen]}
              />
              <WorkspaceActionBar actions={workspaceActions} />

              {activeScreen === "home" ? (
                <>
                  <div className="grid gap-6 xl:grid-cols-[1.25fr_0.95fr]">
                    <SurfaceCard className="overflow-hidden">
                      <div
                        className="rounded-[1.8rem] p-6 text-stone-50"
                        style={{
                          background: `linear-gradient(140deg, ${activePalette.accent}, ${activePalette.highlight})`,
                        }}
                      >
                        <p className="text-sm uppercase tracking-[0.28em] text-stone-50/80">Your realities</p>
                        <h2 className="mt-4 font-serif text-4xl sm:text-5xl">{selectedDr.name}</h2>
                        <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-50/88">{selectedDr.summary}</p>
                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                          <button
                            className="rounded-[1.2rem] bg-white/20 px-4 py-4 text-left backdrop-blur-sm transition hover:bg-white/28"
                            onClick={() => setActiveScreen("diary")}
                            type="button"
                          >
                            <p className="text-sm font-medium">Open diary</p>
                            <p className="mt-1 text-xs text-stone-50/80">Capture emotion and memory</p>
                          </button>
                          <button
                            className="rounded-[1.2rem] bg-white/20 px-4 py-4 text-left backdrop-blur-sm transition hover:bg-white/28"
                            onClick={() => {
                              setSelectedDate(drCurrentDate);
                              setActiveScreen("calendar");
                            }}
                            type="button"
                          >
                            <p className="text-sm font-medium">Today</p>
                            <p className="mt-1 text-xs text-stone-50/80">Anchor the week in time</p>
                          </button>
                          <button
                            className="rounded-[1.2rem] bg-white/20 px-4 py-4 text-left backdrop-blur-sm transition hover:bg-white/28"
                            onClick={() => setActiveScreen("scenes")}
                            type="button"
                          >
                            <p className="text-sm font-medium">Recent scenes</p>
                            <p className="mt-1 text-xs text-stone-50/80">Write in screenplay or prose</p>
                          </button>
                        </div>
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Smooth overview</p>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <StatPill label="Diary entries" value={String(selectedDiaryEntries?.length ?? 0)} />
                        <StatPill label="Calendar events" value={String(selectedEvents?.length ?? 0)} />
                        <StatPill label="Scenes" value={String(selectedScenes?.length ?? 0)} />
                        <StatPill label="Goal average" value={`${goalAverage}%`} />
                      </div>
                      <div className="mt-5 rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Current DR date</p>
                            <p className="mt-2 text-lg font-medium text-stone-900">{formatDateLabel(drCurrentDate)}</p>
                          </div>
                          <button
                            className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                            onClick={() => {
                              setSelectedDate(drCurrentDate);
                              setActiveScreen("calendar");
                            }}
                            type="button"
                          >
                            Open DR now
                          </button>
                        </div>
                        <label className="mt-4 block space-y-2">
                          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-stone-500">
                            Change what counts as now in this DR
                          </span>
                          <input
                            className="w-full rounded-[1.2rem] border border-stone-200/80 bg-white/85 px-4 py-3 text-sm text-stone-800 outline-none transition focus:border-stone-400 focus:bg-white"
                            onChange={(event) => void handleUpdateDrCurrentDate(event.target.value)}
                            type="date"
                            value={drCurrentDate}
                          />
                        </label>
                      </div>
                    </SurfaceCard>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                    <SurfaceCard>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Script foundation</p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">Structured, not messy</h3>
                        </div>
                        <ScrollText className="size-5 text-stone-400" />
                      </div>
                      <div className="mt-5 space-y-4">
                        {selectedDr.scriptSections.map((section) => (
                          <div key={section.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <h4 className="text-lg font-medium text-stone-900">{section.title}</h4>
                                <p className="mt-2 text-sm leading-7 text-stone-600">{section.summary}</p>
                              </div>
                              <BookOpenText className="mt-1 size-4 text-stone-400" />
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                              {section.bullets.map((bullet) => (
                                <span
                                  key={bullet}
                                  className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                >
                                  {bullet}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </SurfaceCard>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Latest feeling</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">{recentDiary?.title ?? "No diary yet"}</h3>
                          </div>
                          <NotebookPen className="size-5 text-stone-400" />
                        </div>
                        {recentDiary ? (
                          <>
                            <p className="mt-3 text-sm text-stone-500">
                              {formatDateLabel(recentDiary.date)} | {recentDiary.mood}
                            </p>
                            <p className="mt-3 text-sm leading-7 text-stone-600">
                              {getDiaryBody(recentDiary, decryptedBodies).slice(0, 170)}
                            </p>
                          </>
                        ) : (
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Start capturing the interior of the DR and it will begin to feel lived-in immediately.
                          </p>
                        )}
                      </SurfaceCard>

                      <SurfaceCard>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Next anchor</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">{nextEvent?.title ?? "No event scheduled"}</h3>
                          </div>
                          <CalendarDays className="size-5 text-stone-400" />
                        </div>
                        {nextEvent ? (
                          <>
                            <p className="mt-3 text-sm text-stone-500">
                              {formatDateLabel(nextEvent.date)} | {nextEvent.startTime} - {nextEvent.endTime}
                            </p>
                            <p className="mt-3 text-sm leading-7 text-stone-600">{nextEvent.description}</p>
                          </>
                        ) : (
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Add a few events and the week will start feeling continuous and believable.
                          </p>
                        )}
                      </SurfaceCard>

                      <SurfaceCard>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Study desk</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">Recent traces of this world</h3>
                          </div>
                          <Search className="size-5 text-stone-400" />
                        </div>
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Keep the DR close at hand with the latest pages, scenes, events, and songs. When you need anything deeper, jump into search.
                        </p>

                        <div className="mt-5 space-y-3">
                          {studyDeskItems.length ? (
                            studyDeskItems.map((item) => (
                              <button
                                key={item.id}
                                className="w-full rounded-[1.45rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                                onClick={item.onOpen}
                                type="button"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <p className="font-medium text-stone-900">{item.title}</p>
                                  <span className="rounded-full border border-stone-200/80 bg-stone-100 px-3 py-1 text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">
                                    {item.label}
                                  </span>
                                </div>
                                <p className="mt-2 text-sm leading-7 text-stone-600">{item.description}</p>
                              </button>
                            ))
                          ) : (
                            <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-5 text-sm leading-7 text-stone-600">
                              This desk is still empty. Add a scene, entry, event, or track and the latest world activity will gather here.
                            </div>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-3">
                          <button
                            className="rounded-full border border-[rgba(197,164,116,0.22)] bg-[rgba(45,32,25,0.82)] px-4 py-3 text-sm text-[#ebdeca] transition hover:bg-[rgba(58,41,32,0.88)]"
                            onClick={() => {
                              setIsQuickCreateOpen(false);
                              setCommandQuery("");
                              setIsCommandPaletteOpen(true);
                            }}
                            type="button"
                          >
                            Search the world
                          </button>
                          <button
                            className="rounded-full border border-stone-200/80 bg-white/70 px-4 py-3 text-sm text-stone-700 transition hover:bg-white"
                            onClick={() => setActiveScreen(nextReadinessStep.screen)}
                            type="button"
                          >
                            Continue with {nextReadinessStep.label}
                          </button>
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>

                  <SurfaceCard>
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">World readiness</p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">What this DR already has, and what still needs shape</h3>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-600">
                          This is the fastest way to understand whether the world already feels grounded or still needs truth, time, people, or texture.
                        </p>
                      </div>
                      <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 px-5 py-4">
                        <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Readiness</p>
                        <p className="mt-2 text-3xl font-semibold text-stone-900">{readinessPercent}%</p>
                        <p className="mt-2 text-sm text-stone-600">{readinessCompleteCount} of {worldReadiness.length} layers feel set</p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {worldReadiness.map((step) => (
                        <div key={step.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                          <div className="flex items-center justify-between gap-3">
                            <p className="font-medium text-stone-900">{step.label}</p>
                            <span
                              className={step.complete
                                ? "rounded-full bg-emerald-100 px-3 py-1 text-xs uppercase tracking-[0.2em] text-emerald-700"
                                : "rounded-full bg-stone-100 px-3 py-1 text-xs uppercase tracking-[0.2em] text-stone-500"}
                            >
                              {step.complete ? "Ready" : "Build next"}
                            </span>
                          </div>
                          <p className="mt-3 text-sm text-stone-500">{step.value}</p>
                          <p className="mt-3 text-sm leading-7 text-stone-600">{step.hint}</p>
                          <button
                            className="mt-4 rounded-full border border-stone-200/80 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                            onClick={() => setActiveScreen(step.screen)}
                            type="button"
                          >
                            Open {screenDetails[step.screen].label}
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 rounded-[1.5rem] border border-stone-200/70 bg-[rgba(42,30,23,0.84)] p-5">
                      <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Best next move</p>
                      <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                          <p className="text-lg font-medium text-stone-900">{nextReadinessStep.label}</p>
                          <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-600">{nextReadinessStep.hint}</p>
                        </div>
                        <button
                          className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700"
                          onClick={() => setActiveScreen(nextReadinessStep.screen)}
                          type="button"
                        >
                          Go to {screenDetails[nextReadinessStep.screen].label}
                        </button>
                      </div>
                    </div>
                  </SurfaceCard>

                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Module map</p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">The whole world at a glance</h3>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-stone-600">
                          Tap any module to inspect its current state, then jump straight into the matching workspace or create something new from here.
                        </p>
                      </div>
                      <Compass className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                      {selectedDr.modules.map((module) => (
                        <ModuleBadge
                          key={module}
                          active={module === selectedHomeModule}
                          hovered={module === hoveredHomeModuleId}
                          meta={moduleMapInsights[module]}
                          module={module}
                          onHoverEnd={() => setHoveredHomeModuleId((current) => (current === module ? null : current))}
                          onHoverStart={() => setHoveredHomeModuleId(module)}
                          onOpen={() => {
                            setSelectedHomeModuleId(module);
                            openModuleWorkspace(module);
                          }}
                          onSelect={() => setSelectedHomeModuleId(module)}
                        />
                      ))}
                    </div>

                    <div className="mt-6 rounded-[1.7rem] border border-stone-200/70 bg-[rgba(42,30,23,0.84)] p-5">
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-2xl">
                          <div className="flex items-center gap-3">
                            <span className="flex size-11 items-center justify-center rounded-full bg-stone-900 text-stone-50">
                              <SelectedHomeModuleIcon className="size-5" />
                            </span>
                            <div>
                              <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                                {isHomeModulePreviewHover ? "Live preview" : "Selected module"}
                              </p>
                              <h4 className="mt-1 font-serif text-3xl text-stone-900">{selectedHomeModuleDetails.label}</h4>
                            </div>
                          </div>
                          <p className="mt-4 text-sm leading-7 text-stone-600">{selectedHomeModuleDetails.description}</p>
                          <p className="mt-3 text-sm leading-7 text-stone-500">{selectedHomeModuleInsight.note}</p>
                        </div>

                        <div className="flex flex-wrap gap-3">
                          <button
                            className="rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700"
                            onClick={() => {
                              setSelectedHomeModuleId(previewedHomeModule);
                              openModuleWorkspace(previewedHomeModule);
                            }}
                            type="button"
                          >
                            Open {selectedHomeModuleDetails.label}
                          </button>
                          <button
                            className="rounded-full border border-stone-200/80 bg-white/70 px-5 py-3 text-sm text-stone-700 transition hover:bg-white"
                            onClick={() => {
                              setSelectedHomeModuleId(previewedHomeModule);
                              createFromModuleMap(previewedHomeModule);
                            }}
                            type="button"
                          >
                            {selectedHomeModuleInsight.createLabel}
                          </button>
                          {isHomeModulePreviewHover ? (
                            <button
                              className="rounded-full border border-stone-200/80 bg-white/70 px-5 py-3 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => setSelectedHomeModuleId(previewedHomeModule)}
                              type="button"
                            >
                              Keep this selected
                            </button>
                          ) : null}
                        </div>
                      </div>

                      <div className="mt-5 grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Current state</p>
                          <p className="mt-2 text-2xl font-semibold text-stone-900">{selectedHomeModuleInsight.count}</p>
                          <p className="mt-3 text-sm leading-7 text-stone-600">{selectedHomeModuleInsight.note}</p>
                        </div>

                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="text-[0.68rem] uppercase tracking-[0.22em] text-stone-500">Highlights</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {selectedHomeModuleInsight.highlights.length ? (
                              selectedHomeModuleInsight.highlights.map((highlight) => (
                                <span
                                  key={highlight}
                                  className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                >
                                  {highlight}
                                </span>
                              ))
                            ) : (
                              <p className="text-sm leading-7 text-stone-600">
                                This module is still quiet. Use the action button above to give it its first entry.
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </SurfaceCard>
                </>
              ) : null}

              {activeScreen === "script" ? (
                <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Script module</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">World rules, identity, and anchors</h2>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="rounded-full border border-stone-200 bg-white/72 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                          onClick={() => {
                            setIsCreatingScriptSection(true);
                            setSelectedScriptSectionId(null);
                          }}
                          type="button"
                        >
                          New section
                        </button>
                        <ScrollText className="size-5 text-stone-400" />
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-stone-600">
                      This is the structured source of truth for the DR. Edit one section at a time so the world stays coherent and calm.
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <StatPill label="Sections" value={String(selectedDr.scriptSections.length)} />
                      <StatPill label="Updated" value={format(parseISO(selectedDr.updatedAt), "MMM d")} />
                    </div>

                    <div className="mt-6 space-y-3">
                      {selectedDr.scriptSections.map((section) => (
                        <button
                          key={section.id}
                          className={cx(
                            "w-full rounded-[1.5rem] border p-4 text-left transition",
                            section.id === activeScriptSection?.id
                              ? "border-stone-900 bg-stone-900 text-stone-50"
                              : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                          )}
                          onClick={() => {
                            setIsCreatingScriptSection(false);
                            setSelectedScriptSectionId(section.id);
                          }}
                          type="button"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-lg font-medium">{section.title}</p>
                              <p
                                className={cx(
                                  "mt-2 text-sm leading-7",
                                  section.id === activeScriptSection?.id ? "text-stone-100/82" : "text-stone-600",
                                )}
                              >
                                {section.summary}
                              </p>
                            </div>
                            <span
                              className={cx(
                                "rounded-full px-3 py-1 text-xs",
                                section.id === activeScriptSection?.id
                                  ? "bg-white/18 text-stone-50"
                                  : "bg-stone-100 text-stone-600",
                              )}
                            >
                              {section.bullets.length} notes
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </SurfaceCard>

                  <div className="space-y-6">
                    <SurfaceCard>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                            {isCreatingScriptSection ? "New section" : "Current section"}
                          </p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">
                            {isCreatingScriptSection
                              ? "Add another script anchor"
                              : activeScriptSection?.title ?? "No section selected"}
                          </h3>
                        </div>
                        {activeScriptSection && !isCreatingScriptSection ? (
                          <button
                            className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                            onClick={() => void handleDeleteScriptSection()}
                            type="button"
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                      {isCreatingScriptSection ? (
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Give the DR another stable section, like routines, habits, secrets, or any rule-set you want to keep explicit.
                        </p>
                      ) : activeScriptSection ? (
                        <>
                          <p className="mt-3 text-sm leading-7 text-stone-600">{activeScriptSection.summary}</p>
                          <div className="mt-5 flex flex-wrap gap-2">
                            {activeScriptSection.bullets.map((bullet) => (
                              <span
                                key={bullet}
                                className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                              >
                                {bullet}
                              </span>
                            ))}
                          </div>
                        </>
                      ) : (
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Pick a section on the left to start shaping the DR intentionally.
                        </p>
                      )}
                    </SurfaceCard>

                    <SurfaceCard>
                      {activeScriptSection || isCreatingScriptSection ? (
                        <ScriptSectionEditor
                          onCancel={isCreatingScriptSection ? () => setIsCreatingScriptSection(false) : undefined}
                          onSubmit={handleScriptSectionSave}
                          section={isCreatingScriptSection ? undefined : activeScriptSection}
                          submitLabel={isCreatingScriptSection ? "Add script section" : "Save script section"}
                        />
                      ) : (
                        <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                          This DR does not have script sections yet.
                        </div>
                      )}
                    </SurfaceCard>

                    <SurfaceCard>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Traits system</p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">You in this DR</h3>
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            These sliders describe your center of gravity inside the world, so characters and scenes have a clearer emotional baseline.
                          </p>
                        </div>
                      </div>

                      <div className="mt-5">
                        <TraitReadout palette={activePalette} traits={selectedDrTraits} />
                      </div>

                      <div className="mt-6">
                        <TraitComposer
                          initialValues={selfTraitInitialValues}
                          onSubmit={handleSelfTraitsSave}
                          submitLabel="Save your traits"
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "people" ? (
                <div className="space-y-6">
                  <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <SurfaceCard>
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Characters</p>
                          <h2 className="mt-2 font-serif text-4xl text-stone-900">Profiles with gravity</h2>
                        </div>
                        <Users className="size-5 text-stone-400" />
                      </div>
                      <div className="mt-6 space-y-3">
                        {selectedCharacters?.map((character) => (
                          <button
                            key={character.id}
                            className={cx(
                              "w-full rounded-[1.5rem] border p-4 text-left transition",
                              character.id === activeCharacter?.id
                                ? "border-stone-900 bg-stone-900 text-stone-50"
                                : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                            )}
                            onClick={() => {
                              setIsEditingCharacter(false);
                              setSelectedCharacterId(character.id);
                            }}
                            type="button"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-lg font-medium">{character.name}</p>
                                <p
                                  className={cx(
                                    "mt-1 text-sm",
                                    character.id === activeCharacter?.id ? "text-stone-100/82" : "text-stone-500",
                                  )}
                                >
                                  {character.role} - {character.relationship}
                                </p>
                              </div>
                              <span
                                className={cx(
                                  "rounded-full px-3 py-1 text-xs",
                                  character.id === activeCharacter?.id
                                    ? "bg-white/18 text-stone-50"
                                    : "bg-stone-100 text-stone-600",
                                )}
                              >
                                {(selectedRelationships?.filter(
                                  (relationship) =>
                                    relationship.fromCharacterId === character.id ||
                                    relationship.toCharacterId === character.id,
                                ).length ?? 0)}{" "}
                                links
                              </span>
                            </div>
                            <p
                              className={cx(
                                "mt-3 text-sm leading-7",
                                character.id === activeCharacter?.id ? "text-stone-100/82" : "text-stone-600",
                              )}
                            >
                              {character.description}
                            </p>
                          </button>
                        ))}
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected profile</p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">{activeCharacter?.name ?? "No character selected"}</h3>
                        </div>
                        {activeCharacter ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => setIsEditingCharacter(true)}
                              type="button"
                            >
                              Edit profile
                            </button>
                            <button
                              className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                              onClick={() => void handleCharacterDelete()}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                      {activeCharacter ? (
                        <>
                          <p className="mt-3 text-sm text-stone-500">
                            {activeCharacter.role} - {activeCharacter.relationship}
                          </p>
                          <p className="mt-4 text-sm leading-7 text-stone-600">{activeCharacter.description}</p>
                          <div className="mt-5 rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Aesthetic</p>
                            <p className="mt-3 text-sm leading-7 text-stone-600">{activeCharacter.aesthetic}</p>
                          </div>

                          <div className="mt-5">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Traits</p>
                            <div className="mt-4">
                              <TraitReadout palette={activePalette} traits={activeCharacterTraits} />
                            </div>
                          </div>

                          <div className="mt-5 space-y-3">
                            {activeCharacterRelationships.map((relationship) => {
                              const otherId =
                                relationship.fromCharacterId === activeCharacter.id
                                  ? relationship.toCharacterId
                                  : relationship.fromCharacterId;
                              const otherCharacter = findById(selectedCharacters, otherId);

                              return (
                                <div
                                  key={relationship.id}
                                  className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4"
                                >
                                  <div className="flex items-center justify-between gap-4">
                                    <div>
                                      <p className="font-medium text-stone-900">
                                        {activeCharacter.name} and {otherCharacter?.name ?? "Unknown"}
                                      </p>
                                      <p className="mt-1 text-sm text-stone-500">
                                        {relationship.type} - {relationship.strength}/100
                                      </p>
                                    </div>
                                    <div className="h-2 w-24 overflow-hidden rounded-full bg-stone-200">
                                      <div
                                        className="h-full rounded-full"
                                        style={{
                                          width: `${relationship.strength}%`,
                                          background: `linear-gradient(90deg, ${activePalette.accent}, ${activePalette.highlight})`,
                                        }}
                                      />
                                    </div>
                                  </div>
                                  {relationship.note ? (
                                    <p className="mt-3 text-sm leading-7 text-stone-600">{relationship.note}</p>
                                  ) : null}
                                </div>
                              );
                            })}

                            {!activeCharacterRelationships.length ? (
                              <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                                No relationship links yet for this character. Add one below to shape the social world.
                              </div>
                            ) : null}
                          </div>
                        </>
                      ) : (
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Add a character to start building the human side of the DR.
                        </p>
                      )}
                    </SurfaceCard>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {isEditingCharacter ? "Edit character" : "Add character"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {isEditingCharacter ? "Refine the profile card" : "Create a profile card"}
                      </h3>
                      <div className="mt-6">
                        <CharacterComposer
                          initialValues={isEditingCharacter ? characterInitialValues : undefined}
                          onCancel={isEditingCharacter ? () => setIsEditingCharacter(false) : undefined}
                          onSubmit={handleCharacterSave}
                          submitLabel={isEditingCharacter ? "Save changes" : "Add character"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingRelationship ? "Edit relationship" : "Add relationship"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {editingRelationship ? "Refine the emotional network" : "Map the emotional network"}
                      </h3>
                      <div className="mt-6">
                        <RelationshipComposer
                          characterOptions={selectedCharacters ?? []}
                          initialValues={relationshipInitialValues}
                          onCancel={editingRelationship ? () => setEditingRelationshipId(null) : undefined}
                          onSubmit={handleRelationshipSave}
                          submitLabel={editingRelationship ? "Save changes" : "Add relationship"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>

                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Relationship atlas</p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">All active links in this DR</h3>
                      </div>
                      <FolderHeart className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-4 lg:grid-cols-2">
                      {selectedRelationships?.map((relationship) => (
                        <div key={relationship.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <p className="font-medium text-stone-900">
                                {findById(selectedCharacters, relationship.fromCharacterId)?.name ?? "Unknown"} to{" "}
                                {findById(selectedCharacters, relationship.toCharacterId)?.name ?? "Unknown"}
                              </p>
                              <p className="mt-1 text-sm text-stone-500">
                                {relationship.type} - {relationship.strength}/100
                              </p>
                            </div>
                            <div className="h-2 w-24 overflow-hidden rounded-full bg-stone-200">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${relationship.strength}%`,
                                  background: `linear-gradient(90deg, ${activePalette.accent}, ${activePalette.highlight})`,
                                }}
                              />
                            </div>
                          </div>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                              onClick={() => setEditingRelationshipId(relationship.id)}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                              onClick={() => void handleRelationshipDelete(relationship.id)}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                          {relationship.note ? (
                            <p className="mt-3 text-sm leading-7 text-stone-600">{relationship.note}</p>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </SurfaceCard>
                </div>
              ) : null}

              {activeScreen === "family" ? (
                <div className="space-y-6">
                  <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
                    <SurfaceCard>
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Family tree</p>
                          <h2 className="mt-2 font-serif text-4xl text-stone-900">Roots, branches, and home logic</h2>
                        </div>
                        <GitBranch className="size-5 text-stone-400" />
                      </div>
                      <p className="mt-3 text-sm leading-7 text-stone-600">
                        Family gives the DR personal gravity. Keep the closest people readable and let the tree grow only where it adds emotional context.
                      </p>

                      <div className="mt-6 space-y-3">
                        {selectedFamilyMembers?.map((member) => (
                          <button
                            key={member.id}
                            className={cx(
                              "w-full rounded-[1.5rem] border p-4 text-left transition",
                              member.id === activeFamilyMember?.id
                                ? "border-stone-900 bg-stone-900 text-stone-50"
                                : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                            )}
                            onClick={() => {
                              setIsEditingFamilyMember(false);
                              setSelectedFamilyMemberId(member.id);
                            }}
                            type="button"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-lg font-medium">{member.name}</p>
                                <p
                                  className={cx(
                                    "mt-1 text-sm",
                                    member.id === activeFamilyMember?.id ? "text-stone-100/82" : "text-stone-500",
                                  )}
                                >
                                  {member.relation} - {member.branch}
                                </p>
                              </div>
                              <span
                                className={cx(
                                  "rounded-full px-3 py-1 text-xs",
                                  member.id === activeFamilyMember?.id
                                    ? "bg-white/18 text-stone-50"
                                    : "bg-stone-100 text-stone-600",
                                )}
                              >
                                {member.parentIds.length ? `${member.parentIds.length} parents` : "Root branch"}
                              </span>
                            </div>
                            <p
                              className={cx(
                                "mt-3 text-sm leading-7",
                                member.id === activeFamilyMember?.id ? "text-stone-100/82" : "text-stone-600",
                              )}
                            >
                              {member.note}
                            </p>
                          </button>
                        ))}

                        {!selectedFamilyMembers?.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            Add the first family member and the tree will begin taking shape.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected branch</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">
                              {activeFamilyMember?.name ?? "No family member selected"}
                            </h3>
                          </div>
                          {activeFamilyMember ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => setIsEditingFamilyMember(true)}
                                type="button"
                              >
                                Edit branch
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleFamilyMemberDelete()}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          ) : null}
                        </div>
                        {activeFamilyMember ? (
                          <>
                            <p className="mt-3 text-sm text-stone-500">
                              {activeFamilyMember.relation} - {activeFamilyMember.branch}
                            </p>
                            <p className="mt-4 text-sm leading-7 text-stone-600">{activeFamilyMember.note}</p>

                            {activeFamilyMember.linkedCharacterId ? (
                              <div className="mt-5 rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                                <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Linked character profile</p>
                                <p className="mt-3 font-medium text-stone-900">
                                  {findById(selectedCharacters, activeFamilyMember.linkedCharacterId)?.name ?? "Unknown character"}
                                </p>
                              </div>
                            ) : null}

                            <div className="mt-5 grid gap-4 md:grid-cols-2">
                              <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                                <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Parents / guardians</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {activeFamilyParents.length ? (
                                    activeFamilyParents.map((parent) => (
                                      <button
                                        key={parent.id}
                                        className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                        onClick={() => setSelectedFamilyMemberId(parent.id)}
                                        type="button"
                                      >
                                        {parent.name}
                                      </button>
                                    ))
                                  ) : (
                                    <span className="text-sm text-stone-500">This member starts a root branch.</span>
                                  )}
                                </div>
                              </div>

                              <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                                <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Children / next branch</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {activeFamilyChildren.length ? (
                                    activeFamilyChildren.map((child) => (
                                      <button
                                        key={child.id}
                                        className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                        onClick={() => setSelectedFamilyMemberId(child.id)}
                                        type="button"
                                      >
                                        {child.name}
                                      </button>
                                    ))
                                  ) : (
                                    <span className="text-sm text-stone-500">No child branch linked yet.</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Add a family member to start structuring the personal history around the DR.
                          </p>
                        )}
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Tree overview</p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">Root branches at a glance</h3>
                        <div className="mt-5 space-y-3">
                          {rootFamilyMembers.map((rootMember) => (
                            <div key={rootMember.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <div className="flex items-center justify-between gap-3">
                                <div>
                                  <p className="font-medium text-stone-900">{rootMember.name}</p>
                                  <p className="mt-1 text-sm text-stone-500">
                                    {rootMember.relation} - {rootMember.branch}
                                  </p>
                                </div>
                                <button
                                  className="rounded-full border border-stone-200/80 bg-white/75 px-3 py-1 text-xs text-stone-600"
                                  onClick={() => setSelectedFamilyMemberId(rootMember.id)}
                                  type="button"
                                >
                                  Open
                                </button>
                              </div>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {(selectedFamilyMembers ?? [])
                                  .filter((member) => member.parentIds.includes(rootMember.id))
                                  .map((member) => (
                                    <button
                                      key={member.id}
                                      className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                      onClick={() => setSelectedFamilyMemberId(member.id)}
                                      type="button"
                                    >
                                      {member.name}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>

                  <SurfaceCard>
                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                      {isEditingFamilyMember ? "Edit family member" : "Add family member"}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl text-stone-900">
                      {isEditingFamilyMember ? "Refine the family branch" : "Expand the personal history"}
                    </h3>
                    <div className="mt-6">
                      <FamilyMemberComposer
                        characterOptions={selectedCharacters ?? []}
                        familyOptions={selectedFamilyMembers ?? []}
                        initialValues={isEditingFamilyMember ? familyInitialValues : undefined}
                        onCancel={isEditingFamilyMember ? () => setIsEditingFamilyMember(false) : undefined}
                        onSubmit={handleFamilyMemberSave}
                        submitLabel={isEditingFamilyMember ? "Save changes" : "Add family member"}
                      />
                    </div>
                  </SurfaceCard>
                </div>
              ) : null}

              {activeScreen === "locations" ? (
                <div className="space-y-6">
                  <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
                    <SurfaceCard>
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Locations</p>
                          <h2 className="mt-2 font-serif text-4xl text-stone-900">Places with memory attached</h2>
                        </div>
                        <MapPinned className="size-5 text-stone-400" />
                      </div>
                      <p className="mt-3 text-sm leading-7 text-stone-600">
                        Build the spatial side of the DR here, then let scenes, diary entries, events, and milestones gather around each place.
                      </p>

                      <div
                        className={cx(
                          "mt-6 rounded-[1.4rem] border border-dashed bg-white/52 p-4 text-sm text-stone-600 transition",
                          draggingLocationId ? "border-stone-400" : "border-stone-300",
                        )}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => {
                          event.preventDefault();
                          if (draggingLocationId) {
                            void handleLocationMove(draggingLocationId, undefined);
                          }
                        }}
                      >
                        Drop a place here to move it back to the top level of the DR map.
                      </div>

                      <div className="mt-6">
                        <LocationTreeList
                          activeLocationId={activeLocation?.id}
                          backlinkCounts={locationBacklinkCounts}
                          draggingLocationId={draggingLocationId}
                          locations={selectedLocations ?? []}
                          onDragEnd={() => setDraggingLocationId(null)}
                          onDragStart={setDraggingLocationId}
                          onDropOnLocation={(locationId) => {
                            if (draggingLocationId) {
                              void handleLocationMove(draggingLocationId, locationId);
                            }
                          }}
                          onSelect={(locationId) => {
                            setIsEditingLocation(false);
                            setSelectedLocationId(locationId);
                          }}
                        />

                        {!selectedLocations?.length ? (
                          <div className="mt-4 rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            Add a location to start building the map.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected place</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">{activeLocation?.name ?? "No location selected"}</h3>
                          </div>
                          {activeLocation ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => setIsEditingLocation(true)}
                                type="button"
                                >
                                  Edit place
                                </button>
                                {activeLocation.parentId ? (
                                  <button
                                    className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                    onClick={() => void handleLocationMove(activeLocation.id, undefined)}
                                    type="button"
                                  >
                                    Move to top level
                                  </button>
                                ) : null}
                                <button
                                  className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                                  onClick={() => void handleLocationDelete()}
                                  type="button"
                                >
                                Delete
                              </button>
                            </div>
                          ) : null}
                        </div>
                        {activeLocation ? (
                          <>
                            <p className="mt-3 text-sm text-stone-500">
                              {activeLocation.kind}
                              {activeLocation.parentId
                                ? ` - inside ${findById(selectedLocations, activeLocation.parentId)?.name ?? "another place"}`
                                : " - top-level"}
                            </p>
                            {activeLocationTrail.length ? (
                              <div className="mt-4 flex flex-wrap gap-2">
                                {activeLocationTrail.map((location, index) => (
                                  <button
                                    key={location.id}
                                    className="rounded-full border border-stone-200/80 bg-white/72 px-3 py-1 text-xs text-stone-600 transition hover:bg-white"
                                    onClick={() => setSelectedLocationId(location.id)}
                                    type="button"
                                  >
                                    {index === 0 ? location.name : `inside ${location.name}`}
                                  </button>
                                ))}
                              </div>
                            ) : null}
                            <p className="mt-4 text-sm leading-7 text-stone-600">{activeLocation.description}</p>

                            {childLocations.length ? (
                              <div className="mt-5 rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                                <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Nested places</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {childLocations.map((location) => (
                                    <button
                                      key={location.id}
                                      className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                      onClick={() => setSelectedLocationId(location.id)}
                                      type="button"
                                    >
                                      {location.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Add a location and start anchoring memories and scenes to real places.
                          </p>
                        )}
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Backlinks</p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">Everything happening here</h3>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <StatPill label="Diary" value={String(diaryAtLocation.length)} />
                          <StatPill label="Events" value={String(eventsAtLocation.length)} />
                          <StatPill label="Scenes" value={String(scenesAtLocation.length)} />
                          <StatPill label="Milestones" value={String(milestonesAtLocation.length)} />
                          <StatPill label="Belongings" value={String(belongingsAtLocation.length)} />
                        </div>

                        <div className="mt-6 grid gap-4 xl:grid-cols-2">
                          <div className="space-y-3">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Diary memories</p>
                            {diaryAtLocation.length ? (
                              diaryAtLocation.map((entry) => (
                                <button
                                  key={entry.id}
                                  className="w-full rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                                  onClick={() => {
                                    setSelectedDiaryEntryId(entry.id);
                                    setIsEditingDiary(false);
                                    setActiveScreen("diary");
                                  }}
                                  type="button"
                                >
                                  <p className="font-medium text-stone-900">{entry.title}</p>
                                  <p className="mt-1 text-sm text-stone-500">
                                    {formatDateLabel(entry.date)} - {entry.mood}
                                  </p>
                                </button>
                              ))
                            ) : (
                              <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white/50 p-4 text-sm text-stone-600">
                                No diary entries linked here yet.
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Calendar anchors</p>
                            {eventsAtLocation.length ? (
                              eventsAtLocation.map((event) => (
                                <button
                                  key={event.id}
                                  className="w-full rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                                  onClick={() => {
                                    setSelectedDate(event.date);
                                    setSelectedEventId(event.id);
                                    setIsEditingEvent(false);
                                    setActiveScreen("calendar");
                                  }}
                                  type="button"
                                >
                                  <p className="font-medium text-stone-900">{event.title}</p>
                                  <p className="mt-1 text-sm text-stone-500">
                                    {formatDateLabel(event.date)} - {event.startTime}
                                  </p>
                                </button>
                              ))
                            ) : (
                              <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white/50 p-4 text-sm text-stone-600">
                                No calendar events linked here yet.
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Scene links</p>
                            {scenesAtLocation.length ? (
                              scenesAtLocation.map((scene) => (
                                <button
                                  key={scene.id}
                                  className="w-full rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                                  onClick={() => {
                                    setSelectedSceneId(scene.id);
                                    setIsEditingScene(false);
                                    setActiveScreen("scenes");
                                  }}
                                  type="button"
                                >
                                  <p className="font-medium text-stone-900">{scene.title}</p>
                                  <p className="mt-1 text-sm text-stone-500">
                                    {scene.date ? `${formatDateLabel(scene.date)} - ` : ""}
                                    {humanizeToken(scene.mode)}
                                  </p>
                                </button>
                              ))
                            ) : (
                              <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white/50 p-4 text-sm text-stone-600">
                                No scenes linked here yet.
                              </div>
                            )}
                          </div>

                          <div className="space-y-3">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Milestones and belongings</p>
                            {milestonesAtLocation.map((milestone) => (
                              <button
                                key={milestone.id}
                                className="w-full rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                                onClick={() => setActiveScreen("timeline")}
                                type="button"
                              >
                                <p className="font-medium text-stone-900">{milestone.title}</p>
                                <p className="mt-1 text-sm text-stone-500">{formatDateLabel(milestone.date)} - milestone</p>
                              </button>
                            ))}
                            {belongingsAtLocation.map((item) => (
                              <button
                                key={item.id}
                                className="w-full rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                                onClick={() => setActiveScreen("belongings")}
                                type="button"
                              >
                                <p className="font-medium text-stone-900">{item.name}</p>
                                <p className="mt-1 text-sm text-stone-500">{item.category}</p>
                              </button>
                            ))}
                            {!milestonesAtLocation.length && !belongingsAtLocation.length ? (
                              <div className="rounded-[1.4rem] border border-dashed border-stone-300 bg-white/50 p-4 text-sm text-stone-600">
                                No milestones or belongings linked here yet.
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>

                  <SurfaceCard>
                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                      {isEditingLocation ? "Edit location" : "Add location"}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl text-stone-900">
                      {isEditingLocation ? "Refine the map of the DR" : "Expand the map of the DR"}
                    </h3>
                    <div className="mt-6">
                      <LocationComposer
                        initialValues={isEditingLocation ? locationInitialValues : undefined}
                        locationOptions={
                          (selectedLocations ?? []).filter(
                            (location) =>
                              !activeLocation ||
                              (location.id !== activeLocation.id &&
                                !wouldCreateLocationCycle(activeLocation.id, location.id, selectedLocations)),
                          )
                        }
                        onCancel={isEditingLocation ? () => setIsEditingLocation(false) : undefined}
                        onSubmit={handleLocationSave}
                        submitLabel={isEditingLocation ? "Save changes" : "Add location"}
                      />
                    </div>
                  </SurfaceCard>
                </div>
              ) : null}

              {activeScreen === "timeline" ? (
                <div className="space-y-6">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Timeline and goals</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">Long-form continuity</h2>
                      </div>
                      <Compass className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-4">
                      <StatPill label="Goals" value={String(selectedGoals?.length ?? 0)} />
                      <StatPill label="Milestones" value={String(selectedMilestones?.length ?? 0)} />
                      <StatPill label="Linked scenes" value={String(selectedScenes?.length ?? 0)} />
                      <StatPill label="Average progress" value={`${goalAverage}%`} />
                    </div>
                  </SurfaceCard>

                  <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Goals</p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">What this DR is moving toward</h3>
                      <div className="mt-6 space-y-4">
                        {selectedGoals?.map((goal) => (
                          <div key={goal.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-lg font-medium text-stone-900">{goal.title}</p>
                                <p className="mt-1 text-sm text-stone-500">
                                  {goal.targetDate ? `Target ${formatDateLabel(goal.targetDate)}` : "No target date"}
                                </p>
                              </div>
                              <span className="text-sm text-stone-500">{goal.progress}%</span>
                            </div>
                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-stone-200">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${goal.progress}%`,
                                  background: `linear-gradient(90deg, ${activePalette.accent}, ${activePalette.highlight})`,
                                }}
                              />
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                onClick={() => setEditingGoalId(goal.id)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleGoalDelete(goal.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">
                              {goal.linkedSceneIds.length
                                ? goal.linkedSceneIds
                                    .map((sceneId) => findById(selectedScenes, sceneId)?.title)
                                    .filter(Boolean)
                                    .join(" - ")
                                : "No scenes linked yet"}
                            </p>
                          </div>
                        ))}

                        {!selectedGoals?.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            Add a goal to give the DR a visible direction over time.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Timeline</p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">Milestones that change the tone</h3>
                      <div className="mt-6 space-y-4">
                        {selectedMilestones?.map((milestone) => (
                          <div key={milestone.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-5">
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">{formatDateLabel(milestone.date)}</p>
                            <h4 className="mt-2 text-xl font-medium text-stone-900">{milestone.title}</h4>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                onClick={() => setEditingMilestoneId(milestone.id)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleMilestoneDelete(milestone.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                            <p className="mt-3 text-sm leading-7 text-stone-600">{milestone.description}</p>
                            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">
                              {[findById(selectedLocations, milestone.locationId)?.name]
                                .concat(
                                  milestone.linkedSceneIds
                                    .map((sceneId) => findById(selectedScenes, sceneId)?.title)
                                    .filter(Boolean) as string[],
                                )
                                .filter(Boolean)
                                .join(" - ") || "No links yet"}
                            </p>
                          </div>
                        ))}

                        {!selectedMilestones?.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            Add a milestone to mark emotional or structural turning points.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingGoal ? "Edit goal" : "Add goal"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {editingGoal ? "Refine what should advance" : "Track what should advance"}
                      </h3>
                      <div className="mt-6">
                        <GoalComposer
                          initialValues={goalInitialValues}
                          onCancel={editingGoal ? () => setEditingGoalId(null) : undefined}
                          onSubmit={handleGoalSave}
                          sceneOptions={selectedScenes ?? []}
                          submitLabel={editingGoal ? "Save changes" : "Add goal"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingMilestone ? "Edit milestone" : "Add milestone"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {editingMilestone ? "Refine the turning point" : "Mark a shift in the story"}
                      </h3>
                      <div className="mt-6">
                        <TimelineMilestoneComposer
                          initialValues={milestoneInitialValues}
                          locationOptions={selectedLocations ?? []}
                          onCancel={editingMilestone ? () => setEditingMilestoneId(null) : undefined}
                          onSubmit={handleMilestoneSave}
                          sceneOptions={selectedScenes ?? []}
                          submitLabel={editingMilestone ? "Save changes" : "Add milestone"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "wardrobe" ? (
                <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Wardrobe</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">Looks, textures, and scene cues</h2>
                      </div>
                      <Shirt className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      {selectedWardrobe?.map((item) => (
                        <article
                          key={item.id}
                          className="rounded-[1.7rem] border border-stone-200/70 bg-white/72 p-5"
                        >
                          <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                              {item.vibe}
                            </span>
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                              {item.occasion}
                            </span>
                          </div>
                          <h3 className="mt-4 text-2xl font-medium text-stone-900">{item.name}</h3>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                              onClick={() => setEditingWardrobeId(item.id)}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                              onClick={() => void handleWardrobeDelete(item.id)}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                          <p className="mt-3 text-sm leading-7 text-stone-600">{item.description}</p>
                          <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">
                            {item.linkedSceneIds.length
                              ? item.linkedSceneIds
                                  .map((sceneId) => findById(selectedScenes, sceneId)?.title)
                                  .filter(Boolean)
                                  .join(" - ")
                              : "No linked scenes yet"}
                          </p>
                        </article>
                      ))}

                      {!selectedWardrobe?.length ? (
                        <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                          Add the first wardrobe item and the lookbook starts taking shape.
                        </div>
                      ) : null}
                    </div>
                  </SurfaceCard>

                  <SurfaceCard>
                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                      {editingWardrobe ? "Edit look" : "Add look"}
                    </p>
                    <h3 className="mt-2 font-serif text-3xl text-stone-900">
                      {editingWardrobe ? "Refine the visual language" : "Capture the visual language"}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-stone-600">
                      Use wardrobe to attach texture and silhouette to important scenes so the DR feels more embodied.
                    </p>
                    <div className="mt-6">
                      <WardrobeComposer
                        initialValues={wardrobeInitialValues}
                        onCancel={editingWardrobe ? () => setEditingWardrobeId(null) : undefined}
                        onSubmit={handleWardrobeSave}
                        sceneOptions={selectedScenes ?? []}
                        submitLabel={editingWardrobe ? "Save changes" : "Add wardrobe item"}
                      />
                    </div>
                  </SurfaceCard>
                </div>
              ) : null}

              {activeScreen === "wallet" ? (
                <div className="space-y-6">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Wallet</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">Ground the DR in practical detail</h2>
                      </div>
                      <Wallet className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-4">
                      <StatPill label="Balance" value={`${walletBalance.toFixed(2)}`} />
                      <StatPill label="Income" value={`${walletIncome.toFixed(2)}`} />
                      <StatPill label="Expenses" value={`${walletExpense.toFixed(2)}`} />
                      <StatPill label="Transactions" value={String(selectedTransactions?.length ?? 0)} />
                    </div>
                  </SurfaceCard>

                  <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Ledger</p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">Recent movement</h3>
                      <div className="mt-6 space-y-3">
                        {selectedTransactions?.map((transaction) => (
                          <div key={transaction.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="font-medium text-stone-900">{transaction.title}</p>
                                <p className="mt-1 text-sm text-stone-500">
                                  {formatDateLabel(transaction.date)} - {transaction.category}
                                </p>
                              </div>
                              <span
                                className={cx(
                                  "rounded-full px-3 py-1 text-sm font-medium",
                                  transaction.type === "income"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-rose-100 text-rose-800",
                                )}
                              >
                                {transaction.type === "income" ? "+" : "-"}
                                {transaction.amount.toFixed(2)}
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                onClick={() => setEditingTransactionId(transaction.id)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleWalletDelete(transaction.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                            {transaction.note ? (
                              <p className="mt-3 text-sm leading-7 text-stone-600">{transaction.note}</p>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingTransaction ? "Edit transaction" : "Add transaction"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {editingTransaction ? "Refine the ledger entry" : "Track money simply"}
                      </h3>
                      <div className="mt-6">
                        <WalletTransactionComposer
                          defaultDate={selectedDate}
                          initialValues={transactionInitialValues}
                          onCancel={editingTransaction ? () => setEditingTransactionId(null) : undefined}
                          onSubmit={handleWalletSave}
                          submitLabel={editingTransaction ? "Save changes" : "Add wallet transaction"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "belongings" ? (
                <div className="space-y-6">
                  <div className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
                    <SurfaceCard>
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Belongings</p>
                          <h2 className="mt-2 font-serif text-4xl text-stone-900">Objects that make the world tactile</h2>
                        </div>
                        <Package className="size-5 text-stone-400" />
                      </div>

                      <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {selectedBelongings?.map((item) => (
                          <article
                            key={item.id}
                            className="rounded-[1.7rem] border border-stone-200/70 bg-white/72 p-5"
                          >
                            <div className="flex flex-wrap gap-2">
                              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                {item.category}
                              </span>
                              {item.locationId ? (
                                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                  {findById(selectedLocations, item.locationId)?.name ?? "Linked location"}
                                </span>
                              ) : null}
                            </div>
                            <h3 className="mt-4 text-2xl font-medium text-stone-900">{item.name}</h3>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                onClick={() => setEditingBelongingId(item.id)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleBelongingDelete(item.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                            <p className="mt-3 text-sm leading-7 text-stone-600">{item.description}</p>
                            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">
                              {item.linkedSceneIds.length
                                ? item.linkedSceneIds
                                    .map((sceneId) => findById(selectedScenes, sceneId)?.title)
                                    .filter(Boolean)
                                    .join(" - ")
                                : "No linked scenes yet"}
                            </p>
                          </article>
                        ))}

                        {!selectedBelongings?.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            Add a few meaningful items and the DR will start feeling less abstract immediately.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Storage pockets</p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">Where things live</h3>
                        <div className="mt-5 space-y-3">
                          {(selectedLocations ?? []).map((location) => {
                            const itemsAtLocation =
                              selectedBelongings?.filter((item) => item.locationId === location.id) ?? [];

                            if (!itemsAtLocation.length) {
                              return null;
                            }

                            return (
                              <div
                                key={location.id}
                                className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4"
                              >
                                <p className="font-medium text-stone-900">{location.name}</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {itemsAtLocation.map((item) => (
                                    <span
                                      key={item.id}
                                      className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                    >
                                      {item.name}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })}

                          {selectedBelongings?.some((item) => !item.locationId) ? (
                            <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <p className="font-medium text-stone-900">Unplaced items</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                {selectedBelongings
                                  ?.filter((item) => !item.locationId)
                                  .map((item) => (
                                    <span
                                      key={item.id}
                                      className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600"
                                    >
                                      {item.name}
                                    </span>
                                  ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                          {editingBelonging ? "Edit belonging" : "Add belonging"}
                        </p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">
                          {editingBelonging ? "Refine the item" : "Keep the inventory meaningful"}
                        </h3>
                        <div className="mt-6">
                          <BelongingComposer
                            initialValues={belongingInitialValues}
                            locationOptions={selectedLocations ?? []}
                            onCancel={editingBelonging ? () => setEditingBelongingId(null) : undefined}
                            onSubmit={handleBelongingSave}
                            sceneOptions={selectedScenes ?? []}
                            submitLabel={editingBelonging ? "Save changes" : "Add belonging"}
                          />
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeScreen === "fame" ? (
                <div className="space-y-6">
                  <div className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
                    <div className="space-y-6">
                      <SurfaceCard>
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Contacts</p>
                            <h2 className="mt-2 font-serif text-4xl text-stone-900">Private social surface</h2>
                          </div>
                          <Smartphone className="size-5 text-stone-400" />
                        </div>
                        <div className="mt-6 space-y-3">
                          {selectedFameContacts?.map((contact) => (
                            <div key={contact.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="font-medium text-stone-900">{contact.name}</p>
                                  <p className="mt-1 text-sm text-stone-500">
                                    {contact.role} - {contact.handle}
                                  </p>
                                </div>
                                {contact.linkedCharacterId ? (
                                  <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                    {findById(selectedCharacters, contact.linkedCharacterId)?.name ?? "Character"}
                                  </span>
                                ) : null}
                              </div>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <button
                                  className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                  onClick={() => setEditingFameContactId(contact.id)}
                                  type="button"
                                >
                                  Edit
                                </button>
                                <button
                                  className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                  onClick={() => void handleFameContactDelete(contact.id)}
                                  type="button"
                                >
                                  Delete
                                </button>
                              </div>
                              <p className="mt-3 text-sm leading-7 text-stone-600">{contact.note}</p>
                            </div>
                          ))}
                        </div>
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Threads</p>
                        <div className="mt-5 space-y-3">
                          {selectedFameThreads?.map((thread) => (
                            <button
                              key={thread.id}
                              className={cx(
                                "w-full rounded-[1.5rem] border p-4 text-left transition",
                                thread.id === activeFameThread?.id
                                  ? "border-stone-900 bg-stone-900 text-stone-50"
                                  : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                              )}
                              onClick={() => {
                                setIsEditingFameThread(false);
                                setSelectedFameThreadId(thread.id);
                              }}
                              type="button"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="font-medium">{thread.title}</p>
                                  <p
                                    className={cx(
                                      "mt-1 text-sm",
                                      thread.id === activeFameThread?.id ? "text-stone-100/82" : "text-stone-500",
                                    )}
                                  >
                                    {findById(selectedFameContacts, thread.contactId)?.name ?? "Unlinked thread"} - {format(parseISO(thread.updatedAt), "MMM d")}
                                  </p>
                                </div>
                                {thread.unread ? (
                                  <span
                                    className={cx(
                                      "rounded-full px-3 py-1 text-xs",
                                      thread.id === activeFameThread?.id ? "bg-white/18 text-stone-50" : "bg-amber-100 text-amber-800",
                                    )}
                                  >
                                    unread
                                  </span>
                                ) : null}
                              </div>
                              <p
                                className={cx(
                                  "mt-3 text-sm leading-7",
                                  thread.id === activeFameThread?.id ? "text-stone-100/82" : "text-stone-600",
                                )}
                              >
                                {thread.preview}
                              </p>
                            </button>
                          ))}
                        </div>
                      </SurfaceCard>
                    </div>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Current thread</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">{activeFameThread?.title ?? "No thread selected"}</h3>
                          </div>
                          {activeFameThread ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => setIsEditingFameThread(true)}
                                type="button"
                              >
                                Edit thread
                              </button>
                              {activeFameContact?.linkedCharacterId ? (
                                <button
                                  className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                  onClick={() => openCharacter(activeFameContact.linkedCharacterId)}
                                  type="button"
                                >
                                  Open people
                                </button>
                              ) : null}
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleFameThreadDelete()}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          ) : null}
                        </div>
                        {activeFameThread ? (
                          <>
                            <p className="mt-3 text-sm text-stone-500">
                              {activeFameContact?.name ?? "No contact linked"} - {format(parseISO(activeFameThread.updatedAt), "MMM d, yyyy")}
                            </p>
                            <div className="mt-5 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                              <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Latest preview</p>
                              <p className="mt-3 text-sm leading-7 text-stone-600">{activeFameThread.preview}</p>
                            </div>
                            <div className="mt-5 flex flex-wrap gap-2">
                              <span className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600">
                                {activeFameThread.unread ? "Unread" : "Read"}
                              </span>
                              {activeFameContact?.handle ? (
                                <span className="rounded-full border border-stone-200/80 bg-stone-100/90 px-3 py-1 text-xs text-stone-600">
                                  {activeFameContact.handle}
                                </span>
                              ) : null}
                            </div>
                          </>
                        ) : (
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Add a thread and it will appear here as a focused reader view.
                          </p>
                        )}
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Feed / posts</p>
                        <div className="mt-5 space-y-3">
                          {selectedFamePosts?.map((post) => (
                            <div key={post.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                  {post.platform}
                                </span>
                                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                  {post.mood}
                                </span>
                                <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                  {post.visibility}
                                </span>
                              </div>
                              <p className="mt-4 text-sm leading-7 text-stone-600">{post.caption}</p>
                              <div className="mt-4 flex flex-wrap gap-2">
                                <button
                                  className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                  onClick={() => setEditingFamePostId(post.id)}
                                  type="button"
                                >
                                  Edit
                                </button>
                                <button
                                  className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                  onClick={() => void handleFamePostDelete(post.id)}
                                  type="button"
                                >
                                  Delete
                                </button>
                              </div>
                              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-stone-400">
                                {formatDateLabel(post.date)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-3">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingFameContact ? "Edit contact" : "Add contact"}
                      </p>
                      <div className="mt-5">
                        <FameContactComposer
                          characterOptions={selectedCharacters ?? []}
                          initialValues={fameContactInitialValues}
                          onCancel={editingFameContact ? () => setEditingFameContactId(null) : undefined}
                          onSubmit={handleFameContactSave}
                          submitLabel={editingFameContact ? "Save changes" : "Add contact"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {isEditingFameThread ? "Edit thread" : "Add thread"}
                      </p>
                      <div className="mt-5">
                        <FameThreadComposer
                          contactOptions={selectedFameContacts ?? []}
                          initialValues={isEditingFameThread ? fameThreadInitialValues : undefined}
                          onCancel={isEditingFameThread ? () => setIsEditingFameThread(false) : undefined}
                          onSubmit={handleFameThreadSave}
                          submitLabel={isEditingFameThread ? "Save changes" : "Add thread"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingFamePost ? "Edit post" : "Add post"}
                      </p>
                      <div className="mt-5">
                        <FamePostComposer
                          defaultDate={selectedDate}
                          initialValues={famePostInitialValues}
                          onCancel={editingFamePost ? () => setEditingFamePostId(null) : undefined}
                          onSubmit={handleFamePostSave}
                          submitLabel={editingFamePost ? "Save changes" : "Add post"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "school" ? (
                <div className="space-y-6">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">School</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">Subjects, timetable, records, memory</h2>
                      </div>
                      <GraduationCap className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3 xl:grid-cols-6">
                      <StatPill label="Courses" value={String(selectedCourses?.length ?? 0)} />
                      <StatPill label="Weekly blocks" value={String(selectedSchoolSessions?.length ?? 0)} />
                      <StatPill label="Assignments" value={String(selectedAssignments?.length ?? 0)} />
                      <StatPill label="Yearbook" value={String(yearbookCount)} />
                      <StatPill label="Report cards" value={String(reportCardCount)} />
                      <StatPill label="Open work" value={String(openAssignmentsCount)} />
                    </div>
                  </SurfaceCard>

                  <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Courses</p>
                      <div className="mt-5 space-y-3">
                        {selectedCourses?.map((course) => (
                          <div key={course.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-lg font-medium text-stone-900">{course.name}</p>
                                <p className="mt-1 text-sm text-stone-500">
                                  {course.teacher} - {course.room}
                                </p>
                              </div>
                              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                                {selectedSchoolSessions?.filter((session) => session.courseId === course.id).length ?? 0}{" "}
                                blocks
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                onClick={() => setEditingCourseId(course.id)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleSchoolCourseDelete(course.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                            <p className="mt-3 text-sm leading-7 text-stone-600">{course.summary}</p>
                          </div>
                        ))}
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Timetable</p>
                      <div className="mt-5 grid gap-4 md:grid-cols-5">
                        {(["mon", "tue", "wed", "thu", "fri"] as const).map((weekday) => (
                          <div key={weekday} className="space-y-3">
                            <div className="rounded-full bg-stone-100 px-3 py-2 text-center text-xs uppercase tracking-[0.2em] text-stone-500">
                              {formatWeekdayLabel(weekday)}
                            </div>
                            {(selectedSchoolSessions ?? [])
                              .filter((session) => session.weekday === weekday)
                              .map((session) => {
                                const course = findById(selectedCourses, session.courseId);

                                return (
                                  <div
                                    key={session.id}
                                    className="rounded-[1.3rem] border border-stone-200/70 bg-white/72 p-3"
                                  >
                                    <p className="font-medium text-stone-900">{course?.name ?? "Course"}</p>
                                    <p className="mt-1 text-sm text-stone-500">
                                      {session.startTime} - {session.endTime}
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      <button
                                        className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                        onClick={() => setEditingSessionId(session.id)}
                                        type="button"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                        onClick={() => void handleSchoolSessionDelete(session.id)}
                                        type="button"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                          </div>
                        ))}
                      </div>
                    </SurfaceCard>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Assignments</p>
                      <div className="mt-5 grid gap-4 lg:grid-cols-2">
                        {selectedAssignments?.map((assignment) => (
                          <div key={assignment.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="font-medium text-stone-900">{assignment.title}</p>
                                <p className="mt-1 text-sm text-stone-500">
                                  {findById(selectedCourses, assignment.courseId)?.name ?? "Course"} - due{" "}
                                  {formatDateLabel(assignment.dueDate)}
                                </p>
                              </div>
                              <span
                                className={cx(
                                  "rounded-full px-3 py-1 text-xs",
                                  assignment.status === "done"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : assignment.status === "in-progress"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-stone-100 text-stone-600",
                                )}
                              >
                                {assignment.status}
                              </span>
                            </div>
                            <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                onClick={() => setEditingAssignmentId(assignment.id)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                onClick={() => void handleSchoolAssignmentDelete(assignment.id)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                            {assignment.note ? (
                              <p className="mt-3 text-sm leading-7 text-stone-600">{assignment.note}</p>
                            ) : null}
                          </div>
                        ))}

                        {!selectedAssignments?.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            No assignments yet. Add one to start tracking the academic rhythm.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Yearbook</p>
                        <div className="mt-5 space-y-4">
                          {selectedYearbookEntries?.map((entry) => (
                            <div key={entry.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="font-medium text-stone-900">{entry.name}</p>
                                  <p className="mt-1 text-sm text-stone-500">{entry.title}</p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                    onClick={() => setEditingYearbookId(entry.id)}
                                    type="button"
                                  >
                                    Edit
                                  </button>
                                  {entry.linkedCharacterId ? (
                                    <button
                                      className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                      onClick={() => openCharacter(entry.linkedCharacterId)}
                                      type="button"
                                    >
                                      Open people
                                    </button>
                                  ) : null}
                                  <button
                                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                    onClick={() => void handleSchoolYearbookDelete(entry.id)}
                                    type="button"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                              <p className="mt-3 text-sm italic leading-7 text-stone-600">&ldquo;{entry.quote}&rdquo;</p>
                              {entry.note ? (
                                <p className="mt-3 text-sm leading-7 text-stone-600">{entry.note}</p>
                              ) : null}
                            </div>
                          ))}

                          {!selectedYearbookEntries?.length ? (
                            <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                              No yearbook entries yet. Add the voices and labels that make school feel remembered.
                            </div>
                          ) : null}
                        </div>
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Report cards</p>
                        <div className="mt-5 space-y-4">
                          {selectedReportCards?.map((card) => (
                            <div key={card.id} className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <div className="flex items-start justify-between gap-4">
                                <div>
                                  <p className="font-medium text-stone-900">
                                    {findById(selectedCourses, card.courseId)?.name ?? "Course"}
                                  </p>
                                  <p className="mt-1 text-sm text-stone-500">
                                    {card.term} - grade {card.grade}
                                  </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs text-stone-700 transition hover:bg-white"
                                    onClick={() => setEditingReportCardId(card.id)}
                                    type="button"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs text-rose-700 transition hover:bg-rose-100"
                                    onClick={() => void handleSchoolReportCardDelete(card.id)}
                                    type="button"
                                  >
                                    Delete
                                  </button>
                                </div>
                              </div>
                              {card.note ? (
                                <p className="mt-3 text-sm leading-7 text-stone-600">{card.note}</p>
                              ) : null}
                            </div>
                          ))}

                          {!selectedReportCards?.length ? (
                            <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                              No report card lines yet. Add grades if academic progress matters in this DR.
                            </div>
                          ) : null}
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>

                  <div className="grid gap-6 xl:grid-cols-2">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingCourse ? "Edit course" : "Add course"}
                      </p>
                      <div className="mt-5">
                        <SchoolCourseComposer
                          initialValues={courseInitialValues}
                          onCancel={editingCourse ? () => setEditingCourseId(null) : undefined}
                          onSubmit={handleSchoolCourseSave}
                          submitLabel={editingCourse ? "Save changes" : "Add course"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingSession ? "Edit timetable block" : "Add timetable block"}
                      </p>
                      <div className="mt-5">
                        <SchoolSessionComposer
                          courseOptions={selectedCourses ?? []}
                          initialValues={sessionInitialValues}
                          onCancel={editingSession ? () => setEditingSessionId(null) : undefined}
                          onSubmit={handleSchoolSessionSave}
                          submitLabel={editingSession ? "Save changes" : "Add timetable block"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingAssignment ? "Edit assignment" : "Add assignment"}
                      </p>
                      <div className="mt-5">
                        <SchoolAssignmentComposer
                          courseOptions={selectedCourses ?? []}
                          initialValues={assignmentInitialValues}
                          onCancel={editingAssignment ? () => setEditingAssignmentId(null) : undefined}
                          onSubmit={handleSchoolAssignmentSave}
                          submitLabel={editingAssignment ? "Save changes" : "Add assignment"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingYearbook ? "Edit yearbook entry" : "Add yearbook entry"}
                      </p>
                      <div className="mt-5">
                        <SchoolYearbookComposer
                          characterOptions={selectedCharacters ?? []}
                          initialValues={yearbookInitialValues}
                          onCancel={editingYearbook ? () => setEditingYearbookId(null) : undefined}
                          onSubmit={handleSchoolYearbookSave}
                          submitLabel={editingYearbook ? "Save changes" : "Add yearbook entry"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingReportCard ? "Edit report card line" : "Add report card line"}
                      </p>
                      <div className="mt-5">
                        <SchoolReportCardComposer
                          courseOptions={selectedCourses ?? []}
                          initialValues={reportCardInitialValues}
                          onCancel={editingReportCard ? () => setEditingReportCardId(null) : undefined}
                          onSubmit={handleSchoolReportCardSave}
                          submitLabel={editingReportCard ? "Save changes" : "Add report card line"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "drs" ? (
                <SurfaceCard>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">DR manager</p>
                      <h2 className="mt-2 font-serif text-4xl text-stone-900">Choose your reality</h2>
                    </div>
                    <Sparkles className="size-5 text-stone-400" />
                  </div>
                  <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {drs.map((dr) => (
                      <article
                        key={dr.id}
                        className="overflow-hidden rounded-[1.8rem] border border-stone-200/70 bg-white/72 shadow-[0_18px_50px_rgba(88,74,55,0.08)]"
                      >
                        <div
                          className="p-5 text-stone-50"
                          style={{
                            background: `linear-gradient(140deg, ${dr.palette.accent}, ${dr.palette.highlight})`,
                          }}
                        >
                          <p className="text-sm opacity-80">{dr.note}</p>
                          <h3 className="mt-2 font-serif text-3xl">{dr.name}</h3>
                          <p className="mt-3 text-sm leading-7 text-stone-50/85">{dr.coverLabel}</p>
                        </div>
                        <div className="space-y-4 p-5">
                          <p className="text-sm leading-7 text-stone-600">{dr.summary}</p>
                          <div className="flex flex-wrap gap-2">
                            {dr.archived ? (
                              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">Archived</span>
                            ) : null}
                            {dr.active ? (
                              <span className="rounded-full bg-stone-900 px-3 py-1 text-xs text-stone-50">Current world</span>
                            ) : null}
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                              DR now {formatDateLabel(dr.currentDate ?? todayIsoDate())}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-3">
                            <button
                              className="rounded-full bg-stone-900 px-4 py-2 text-sm text-stone-50 transition hover:bg-stone-700"
                              onClick={() => {
                                setSelectedDrId(dr.id);
                                setSelectedDate(dr.currentDate ?? todayIsoDate());
                                setActiveScreen("home");
                              }}
                              type="button"
                            >
                              Open
                            </button>
                            <button
                              className="rounded-full border border-stone-200 px-4 py-2 text-sm text-stone-600"
                              onClick={() => void handleSetCurrentDr(dr.id)}
                              type="button"
                            >
                              Make current
                            </button>
                            <button
                              className="rounded-full border border-stone-200 px-4 py-2 text-sm text-stone-600"
                              onClick={() => {
                                setEditingDrId(dr.id);
                              }}
                              type="button"
                            >
                              Edit
                            </button>
                            <button
                              className="rounded-full border border-stone-200 px-4 py-2 text-sm text-stone-600"
                              onClick={() => void handleDuplicateDr(dr.id)}
                              type="button"
                            >
                              Duplicate
                            </button>
                            <button
                              className="rounded-full border border-stone-200 px-4 py-2 text-sm text-stone-600"
                              onClick={() => void handleToggleArchiveDr(dr.id)}
                              type="button"
                            >
                              {dr.archived ? "Restore" : "Archive"}
                            </button>
                            <button
                              className="rounded-full border border-rose-200 px-4 py-2 text-sm text-rose-700"
                              onClick={() => void handleDeleteDr(dr.id)}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingDr ? "Edit DR" : "New DR"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {editingDr ? `Refine ${editingDr.name}` : "Start another reality cleanly"}
                      </h3>
                      <div className="mt-6">
                        <DrComposer
                          defaultDate={editingDr?.currentDate ?? todayIsoDate()}
                          initialValues={drInitialValues}
                          onCancel={editingDr ? () => setEditingDrId(null) : undefined}
                          onSubmit={handleDrSave}
                          submitLabel={editingDr ? "Save reality" : "Create DR"}
                        />
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Management notes</p>
                      <div className="mt-5 space-y-4">
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="font-medium text-stone-900">Create from scratch or template</p>
                          <p className="mt-2 text-sm leading-7 text-stone-600">
                            New DRs can stay blank or use a preinstalled world template with starter content, palettes, and script anchors.
                          </p>
                        </div>
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="font-medium text-stone-900">Delete safely</p>
                          <p className="mt-2 text-sm leading-7 text-stone-600">
                            Deleting a DR also removes all linked local records on this device so there are no orphaned entries left behind.
                          </p>
                        </div>
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="font-medium text-stone-900">DR date is separate</p>
                          <p className="mt-2 text-sm leading-7 text-stone-600">
                            Each reality keeps its own sense of &ldquo;now,&rdquo; so switching DRs can switch the calendar with it.
                          </p>
                        </div>
                      </div>
                    </SurfaceCard>
                  </div>
                </SurfaceCard>
              ) : null}

              {activeScreen === "diary" ? (
                <div className="grid gap-6 xl:grid-cols-[0.88fr_1.12fr]">
                  <SurfaceCard>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Diary</p>
                          <h2 className="mt-2 font-serif text-4xl text-stone-900">Memory and feeling</h2>
                        </div>
                        <label className="relative block w-full max-w-sm">
                          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone-400" />
                          <input
                            className="w-full rounded-full border border-stone-200/80 bg-white/80 py-3 pl-11 pr-4 text-sm text-stone-700 outline-none transition focus:border-stone-400"
                            onChange={(event) => setDiaryQuery(event.target.value)}
                            placeholder="Search diary entries"
                            value={diaryQuery}
                          />
                        </label>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <StatPill label="This month" value={String(diaryMonthCount)} />
                        <StatPill label="Favorites" value={String(favoriteDiaryCount)} />
                        <StatPill label="Filtered" value={String(filteredDiaryEntries.length)} />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <FilterPill
                          active={diaryFilter === "all"}
                          count={selectedDiaryEntries?.length ?? 0}
                          label="All entries"
                          onClick={() => setDiaryFilter("all")}
                        />
                        <FilterPill
                          active={diaryFilter === "favorites"}
                          count={favoriteDiaryCount}
                          label="Favorites"
                          onClick={() => setDiaryFilter("favorites")}
                        />
                        {diaryTypeOptions.map((type) => (
                          <FilterPill
                            key={type}
                            active={diaryFilter === type}
                            count={selectedDiaryEntries?.filter((entry) => entry.type === type).length ?? 0}
                            label={humanizeToken(type)}
                            onClick={() => setDiaryFilter(type)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      {filteredDiaryEntries.map((entry) => (
                        <button
                          key={entry.id}
                          className={cx(
                            "w-full rounded-[1.5rem] border p-4 text-left transition",
                            entry.id === activeDiaryEntry?.id
                              ? "border-stone-900 bg-stone-900 text-stone-50"
                              : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                          )}
                          onClick={() => {
                            setIsEditingDiary(false);
                            setSelectedDiaryEntryId(entry.id);
                          }}
                          type="button"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cx(
                                "rounded-full px-3 py-1 text-xs",
                                entry.id === activeDiaryEntry?.id ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                              )}
                            >
                              {humanizeToken(entry.type)}
                            </span>
                            <span
                              className={cx(
                                "rounded-full px-3 py-1 text-xs",
                                entry.id === activeDiaryEntry?.id ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                              )}
                            >
                              {entry.mood}
                            </span>
                            {entry.favorite ? (
                              <span
                                className={cx(
                                  "rounded-full px-3 py-1 text-xs",
                                  entry.id === activeDiaryEntry?.id ? "bg-amber-200/20 text-stone-50" : "bg-amber-100 text-amber-800",
                                )}
                              >
                                Favorite
                              </span>
                            ) : null}
                          </div>
                          <h3 className="mt-4 text-xl font-medium">{entry.title}</h3>
                          <p className={cx("mt-2 text-sm", entry.id === activeDiaryEntry?.id ? "text-stone-100/80" : "text-stone-500")}>
                            {formatDateLabel(entry.date)}
                            {entry.time ? ` - ${entry.time}` : ""}
                            {entry.weather ? ` - ${entry.weather}` : ""}
                          </p>
                          <p className={cx("mt-3 text-sm leading-7", entry.id === activeDiaryEntry?.id ? "text-stone-50/85" : "text-stone-600")}>
                            {getDiaryBody(entry, decryptedBodies).slice(0, 160)}
                          </p>
                        </button>
                      ))}

                      {!filteredDiaryEntries.length ? (
                        <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                          No diary entries match this view yet. Try another filter or add a new memory on the right.
                        </div>
                      ) : null}
                    </div>
                  </SurfaceCard>

                  <div className="space-y-6">
                    <SurfaceCard>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected entry</p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">
                            {activeDiaryEntry?.title ?? "No entry selected"}
                          </h3>
                        </div>
                        {activeDiaryEntry ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => setIsEditingDiary(true)}
                              type="button"
                            >
                              Edit entry
                            </button>
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => {
                                setSelectedDate(activeDiaryEntry.date);
                                setActiveScreen("calendar");
                              }}
                              type="button"
                            >
                              Open in calendar
                            </button>
                            {activeDiaryEntry.locationId ? (
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => openLocation(activeDiaryEntry.locationId)}
                                type="button"
                              >
                                Open location
                              </button>
                            ) : null}
                            {activeDiaryEntry.characterIds[0] ? (
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => openCharacter(activeDiaryEntry.characterIds[0])}
                                type="button"
                              >
                                Open people
                              </button>
                            ) : null}
                            <button
                              className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                              onClick={() => void handleDiaryDelete()}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                      {activeDiaryEntry ? (
                        <>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                              {humanizeToken(activeDiaryEntry.type)}
                            </span>
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                              {activeDiaryEntry.mood}
                            </span>
                            {activeDiaryEntry.favorite ? (
                              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs text-amber-800">Favorite</span>
                            ) : null}
                          </div>

                          <p className="mt-4 text-sm text-stone-500">
                            {formatDateLabel(activeDiaryEntry.date)}
                            {activeDiaryEntry.time ? ` - ${activeDiaryEntry.time}` : ""}
                            {activeDiaryEntry.weather ? ` - ${activeDiaryEntry.weather}` : ""}
                          </p>

                          <div className="mt-5 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                            <p className="text-sm leading-8 text-stone-600">{getDiaryBody(activeDiaryEntry, decryptedBodies)}</p>
                          </div>

                          <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Linked place</p>
                              <p className="mt-3 font-medium text-stone-900">{activeDiaryLocation?.name ?? "No location linked"}</p>
                            </div>
                            <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Linked people</p>
                              <p className="mt-3 font-medium text-stone-900">{activeDiaryCharacterNames || "No characters linked"}</p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Pick a diary entry from the left, or clear the current filter if the list is empty.
                        </p>
                      )}
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {isEditingDiary ? "Edit entry" : "New entry"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {isEditingDiary ? "Refine the memory" : "Write like it happened"}
                      </h3>
                      <p className="mt-3 text-sm leading-7 text-stone-600">
                        {isEditingDiary
                          ? "Update the details without losing the linked people, place, or emotional tone."
                          : "The diary records how the DR felt, not just what the script says is true."}
                      </p>
                      <div className="mt-6">
                        <DiaryComposer
                          characterOptions={selectedCharacters ?? []}
                          defaultDate={selectedDate}
                          initialValues={isEditingDiary ? diaryInitialValues : undefined}
                          locationOptions={selectedLocations ?? []}
                          onCancel={isEditingDiary ? () => setIsEditingDiary(false) : undefined}
                          onSubmit={handleDiarySave}
                          submitLabel={isEditingDiary ? "Save changes" : "Save diary entry"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "calendar" ? (
                <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
                  <SurfaceCard>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Calendar</p>
                          <h2 className="mt-2 font-serif text-4xl text-stone-900">{format(selectedDay, "MMMM yyyy")}</h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-600 transition hover:bg-white"
                            onClick={() => setSelectedDate(drCurrentDate)}
                            type="button"
                          >
                            DR now
                          </button>
                          <button
                            className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-600 transition hover:bg-white"
                            onClick={() => setSelectedDate(format(subMonths(selectedDay, 1), "yyyy-MM-dd"))}
                            type="button"
                          >
                            Previous
                          </button>
                          <button
                            className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-600 transition hover:bg-white"
                            onClick={() => setSelectedDate(format(addMonths(selectedDay, 1), "yyyy-MM-dd"))}
                            type="button"
                          >
                            Next
                          </button>
                        </div>
                      </div>

                      <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs uppercase tracking-[0.22em] text-stone-400">What counts as now in this DR</p>
                            <p className="mt-2 text-sm text-stone-600">
                              The DR currently treats <span className="font-medium text-stone-900">{formatDateLabel(drCurrentDate)}</span> as today.
                            </p>
                          </div>
                          <input
                            className="rounded-[1rem] border border-stone-200/80 bg-white px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-stone-400"
                            onChange={(event) => void handleUpdateDrCurrentDate(event.target.value)}
                            type="date"
                            value={drCurrentDate}
                          />
                        </div>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <StatPill label="Visible events" value={String(filteredCalendarEvents.length)} />
                        <StatPill label="Upcoming" value={String(upcomingFilteredEvents.length)} />
                        <StatPill label="Selected day" value={String(totalSelectedDayItems)} />
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <FilterPill
                          active={calendarCategoryFilter === "all"}
                          count={selectedEvents?.length ?? 0}
                          label="All categories"
                          onClick={() => setCalendarCategoryFilter("all")}
                        />
                        {eventCategoryOptions.map((category) => (
                          <FilterPill
                            key={category}
                            active={calendarCategoryFilter === category}
                            count={selectedEvents?.filter((event) => event.category === category).length ?? 0}
                            label={humanizeToken(category)}
                            onClick={() => setCalendarCategoryFilter(category)}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 grid grid-cols-7 gap-2 text-center text-xs uppercase tracking-[0.2em] text-stone-400">
                      {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((dayName) => (
                        <div key={dayName}>{dayName}</div>
                      ))}
                    </div>

                    <div className="mt-3 grid grid-cols-7 gap-2">
                      {calendarDays.map((day) => {
                        const dayEvents = filteredCalendarEvents.filter((event) => isSameDay(parseISO(event.date), day));
                        const dayDiary = selectedDiaryEntries?.filter((entry) => isSameDay(parseISO(entry.date), day)) ?? [];
                        const dayScenes = filteredScenes.filter(
                          (scene) => scene.date && isSameDay(parseISO(scene.date), day),
                        );
                        const daySchoolBlocks = buildSchoolCalendarBlocks(day, selectedSchoolSessions, selectedCourses);

                        return (
                          <button
                            key={day.toISOString()}
                            className={cx(
                              "min-h-28 rounded-[1.25rem] border p-3 text-left transition",
                              isSameDay(day, selectedDay)
                                ? "border-stone-900 bg-stone-900 text-stone-50"
                                : "border-stone-200/70 bg-white/72 text-stone-700 hover:bg-white",
                              !isSameMonth(day, selectedDay) && "opacity-45",
                            )}
                            onClick={() => setSelectedDate(format(day, "yyyy-MM-dd"))}
                            type="button"
                          >
                            <div className="flex items-center justify-between">
                              <span className={cx("text-sm", isSameDay(day, drNowDay) && "font-semibold")}>
                                {format(day, "d")}
                              </span>
                              {isSameDay(day, drNowDay) ? (
                                <span
                                  className={cx(
                                    "rounded-full px-2 py-1 text-[10px]",
                                    isSameDay(day, selectedDay) ? "bg-white/20" : "bg-stone-100",
                                  )}
                                >
                                  Today
                                </span>
                              ) : null}
                            </div>
                            <div className="mt-4 flex flex-wrap gap-1">
                              {dayEvents.length ? (
                                <span
                                  className={cx(
                                    "rounded-full px-2 py-1 text-[10px]",
                                    isSameDay(day, selectedDay)
                                      ? "bg-white/18 text-stone-50"
                                      : "bg-emerald-100 text-emerald-800",
                                  )}
                                >
                                  {dayEvents.length} events
                                </span>
                              ) : null}
                              {dayDiary.length ? (
                                <span
                                  className={cx(
                                    "rounded-full px-2 py-1 text-[10px]",
                                    isSameDay(day, selectedDay)
                                      ? "bg-white/18 text-stone-50"
                                      : "bg-amber-100 text-amber-800",
                                  )}
                                >
                                  {dayDiary.length} diary
                                </span>
                              ) : null}
                              {dayScenes.length ? (
                                <span
                                  className={cx(
                                    "rounded-full px-2 py-1 text-[10px]",
                                    isSameDay(day, selectedDay)
                                      ? "bg-white/18 text-stone-50"
                                      : "bg-sky-100 text-sky-800",
                                  )}
                                >
                                  {dayScenes.length} scenes
                                </span>
                              ) : null}
                              {daySchoolBlocks.length ? (
                                <span
                                  className={cx(
                                    "rounded-full px-2 py-1 text-[10px]",
                                    isSameDay(day, selectedDay)
                                      ? "bg-white/18 text-stone-50"
                                      : "bg-violet-100 text-violet-800",
                                  )}
                                >
                                  {daySchoolBlocks.length} classes
                                </span>
                              ) : null}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </SurfaceCard>

                  <div className="space-y-6">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Day detail</p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">{formatDateLabel(selectedDate)}</h3>
                      <div className="mt-5 grid gap-3 sm:grid-cols-4">
                        <StatPill label="Events" value={String(eventsForSelectedDay.length)} />
                        <StatPill label="Diary" value={String(diaryForSelectedDay.length)} />
                        <StatPill label="Scenes" value={String(scenesForSelectedDay.length)} />
                        <StatPill label="Classes" value={String(schoolBlocksForSelectedDay.length)} />
                      </div>
                      <div className="mt-5 space-y-4">
                        {schoolBlocksForSelectedDay.map((block) => (
                          <button
                            key={block.id}
                            className="w-full rounded-[1.5rem] border border-stone-200/70 bg-violet-50/70 p-4 text-left transition hover:bg-violet-50"
                            onClick={() => setActiveScreen("school")}
                            type="button"
                          >
                            <p className="font-medium text-stone-900">{block.courseName}</p>
                            <p className="mt-1 text-sm text-stone-500">
                              Timetable block - {block.startTime} - {block.endTime}
                              {block.room ? ` - ${block.room}` : ""}
                            </p>
                          </button>
                        ))}

                        {eventsForSelectedDay.map((event) => (
                          <button
                            key={event.id}
                            className={cx(
                              "w-full rounded-[1.5rem] border p-4 text-left transition",
                              event.id === activeCalendarEvent?.id
                                ? "border-stone-900 bg-stone-900 text-stone-50"
                                : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                            )}
                            onClick={() => {
                              setIsEditingEvent(false);
                              setSelectedEventId(event.id);
                            }}
                            type="button"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <p className="font-medium">{event.title}</p>
                                <p className={cx("mt-1 text-sm", event.id === activeCalendarEvent?.id ? "text-stone-100/80" : "text-stone-500")}>
                                  {event.startTime} - {event.endTime} - {humanizeToken(event.category)}
                                </p>
                              </div>
                              <CalendarDays className={cx("mt-1 size-4", event.id === activeCalendarEvent?.id ? "text-stone-100/80" : "text-stone-400")} />
                            </div>
                            <p className={cx("mt-3 text-sm leading-7", event.id === activeCalendarEvent?.id ? "text-stone-50/85" : "text-stone-600")}>
                              {event.description}
                            </p>
                            <p className={cx("mt-3 text-xs uppercase tracking-[0.2em]", event.id === activeCalendarEvent?.id ? "text-stone-100/75" : "text-stone-400")}>
                              {[findById(selectedLocations, event.locationId)?.name, characterNamesForIds(event.characterIds, selectedCharacters)]
                                .filter(Boolean)
                                .join(" - ") || "No links yet"}
                            </p>
                          </button>
                        ))}

                        {diaryForSelectedDay.map((entry) => (
                          <button
                            key={entry.id}
                            className="w-full rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                            onClick={() => {
                              setSelectedDiaryEntryId(entry.id);
                              setIsEditingDiary(false);
                              setActiveScreen("diary");
                            }}
                            type="button"
                          >
                            <p className="font-medium text-stone-900">{entry.title}</p>
                            <p className="mt-1 text-sm text-stone-500">Diary - {entry.mood}</p>
                          </button>
                        ))}

                        {scenesForSelectedDay.map((scene) => (
                          <button
                            key={scene.id}
                            className="w-full rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                            onClick={() => {
                              setSelectedSceneId(scene.id);
                              setIsEditingScene(false);
                              setActiveScreen("scenes");
                            }}
                            type="button"
                          >
                            <p className="font-medium text-stone-900">{scene.title}</p>
                            <p className="mt-1 text-sm text-stone-500">Scene - {humanizeToken(scene.mode)}</p>
                          </button>
                        ))}

                        {!schoolBlocksForSelectedDay.length &&
                        !eventsForSelectedDay.length &&
                        !diaryForSelectedDay.length &&
                        !scenesForSelectedDay.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            This day is still quiet. Add an event and start giving the DR a rhythm.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected event</p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">
                            {activeCalendarEvent?.title ?? "No event selected"}
                          </h3>
                        </div>
                        {activeCalendarEvent ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => setIsEditingEvent(true)}
                              type="button"
                            >
                              Edit event
                            </button>
                            {activeCalendarEvent.locationId ? (
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => openLocation(activeCalendarEvent.locationId)}
                                type="button"
                              >
                                Open location
                              </button>
                            ) : null}
                            {activeCalendarEvent.characterIds[0] ? (
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => openCharacter(activeCalendarEvent.characterIds[0])}
                                type="button"
                              >
                                Open people
                              </button>
                            ) : null}
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => {
                                setSelectedDate(activeCalendarEvent.date);
                                setActiveScreen("diary");
                              }}
                              type="button"
                            >
                              Write diary for this day
                            </button>
                            <button
                              className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                              onClick={() => void handleEventDelete()}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                      {activeCalendarEvent ? (
                        <>
                          <p className="mt-4 text-sm text-stone-500">
                            {formatDateLabel(activeCalendarEvent.date)} - {activeCalendarEvent.startTime} - {activeCalendarEvent.endTime}
                          </p>
                          <div className="mt-5 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                            <p className="text-sm leading-7 text-stone-600">{activeCalendarEvent.description}</p>
                            {activeCalendarEvent.notes ? (
                              <p className="mt-4 text-sm leading-7 text-stone-600">
                                <span className="font-medium text-stone-900">Notes:</span> {activeCalendarEvent.notes}
                              </p>
                            ) : null}
                          </div>
                          <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Linked place</p>
                              <p className="mt-3 font-medium text-stone-900">{activeEventLocation?.name ?? "No location linked"}</p>
                            </div>
                            <div className="rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                              <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Linked people</p>
                              <p className="mt-3 font-medium text-stone-900">{activeEventCharacterNames || "No characters linked"}</p>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="mt-5 rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                          Select an event from this day to edit it or jump into the linked place and people.
                        </div>
                      )}

                      <div className="mt-6">
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Upcoming anchors</p>
                        <div className="mt-4 space-y-3">
                          {upcomingFilteredEvents.map((event) => (
                            <button
                              key={event.id}
                              className="w-full rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4 text-left transition hover:bg-white"
                              onClick={() => {
                                setIsEditingEvent(false);
                                setSelectedDate(event.date);
                                setSelectedEventId(event.id);
                              }}
                              type="button"
                            >
                              <p className="font-medium text-stone-900">{event.title}</p>
                              <p className="mt-1 text-sm text-stone-500">
                                {formatDateLabel(event.date)} - {event.startTime} - {humanizeToken(event.category)}
                              </p>
                            </button>
                          ))}

                          {!upcomingFilteredEvents.length ? (
                            <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                              Nothing upcoming in this filter yet. Try another category or add a new event below.
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {isEditingEvent ? "Edit event" : "Add event"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {isEditingEvent ? "Adjust the day's anchor" : "Place it in time"}
                      </h3>
                      <div className="mt-6">
                        <EventComposer
                          characterOptions={selectedCharacters ?? []}
                          defaultDate={selectedDate}
                          initialValues={isEditingEvent ? eventInitialValues : undefined}
                          locationOptions={selectedLocations ?? []}
                          onCancel={isEditingEvent ? () => setIsEditingEvent(false) : undefined}
                          onSubmit={handleEventSave}
                          submitLabel={isEditingEvent ? "Save changes" : "Add calendar event"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "scenes" ? (
                <div className="space-y-6">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Plays / scenes</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">Writing studio</h2>
                      </div>
                      <Drama className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <StatPill label="Visible scenes" value={String(filteredScenes.length)} />
                      <StatPill label="Collections" value={String(selectedCollections?.length ?? 0)} />
                      <StatPill label="Scheduled" value={String(filteredScenes.filter((scene) => scene.date).length)} />
                    </div>
                    <div className="mt-6 space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <FilterPill
                          active={sceneModeFilter === "all"}
                          count={selectedScenes?.length ?? 0}
                          label="All modes"
                          onClick={() => setSceneModeFilter("all")}
                        />
                        {sceneModeOptions.map((mode) => (
                          <FilterPill
                            key={mode}
                            active={sceneModeFilter === mode}
                            count={selectedScenes?.filter((scene) => scene.mode === mode).length ?? 0}
                            label={humanizeToken(mode)}
                            onClick={() => setSceneModeFilter(mode)}
                          />
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <FilterPill
                          active={sceneCollectionFilter === "all"}
                          count={selectedScenes?.length ?? 0}
                          label="All collections"
                          onClick={() => setSceneCollectionFilter("all")}
                        />
                        {selectedCollections?.map((collection) => (
                          <FilterPill
                            key={collection.id}
                            active={sceneCollectionFilter === collection.id}
                            count={selectedScenes?.filter((scene) => scene.collectionId === collection.id).length ?? 0}
                            label={collection.title}
                            onClick={() => setSceneCollectionFilter(collection.id)}
                          />
                        ))}
                      </div>

                      <div className="grid gap-4 lg:grid-cols-2">
                        {selectedCollections?.map((collection) => (
                          <div key={collection.id} className="rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-400">{humanizeToken(collection.kind)}</p>
                            <h3 className="mt-2 text-xl font-medium text-stone-900">{collection.title}</h3>
                            <p className="mt-3 text-sm leading-7 text-stone-600">{collection.summary}</p>
                            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-stone-400">
                              {selectedScenes?.filter((scene) => scene.collectionId === collection.id).length ?? 0} scenes
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </SurfaceCard>

                  <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Scene list</p>
                      <div className="mt-5 space-y-4">
                        {filteredScenes.map((scene) => (
                          <button
                            key={scene.id}
                            className={cx(
                              "w-full rounded-[1.5rem] border p-5 text-left transition",
                              scene.id === activeScene?.id
                                ? "border-stone-900 bg-stone-900 text-stone-50"
                                : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                            )}
                            onClick={() => {
                              setIsEditingScene(false);
                              setSelectedSceneId(scene.id);
                            }}
                            type="button"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                              className={cx(
                                  "rounded-full px-3 py-1 text-xs",
                                  scene.id === activeScene?.id ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                                )}
                              >
                                {humanizeToken(scene.mode)}
                              </span>
                              <span
                                className={cx(
                                  "rounded-full px-3 py-1 text-xs",
                                  scene.id === activeScene?.id ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                                )}
                              >
                                {scene.mood}
                              </span>
                            </div>
                            <h3 className="mt-4 text-xl font-medium">{scene.title}</h3>
                            <p className={cx("mt-2 text-sm", scene.id === activeScene?.id ? "text-stone-100/80" : "text-stone-500")}>
                              {formatDateLabel(scene.date)} - {findById(selectedLocations, scene.locationId)?.name ?? "No location linked"}
                            </p>
                            <p className={cx("mt-2 text-xs uppercase tracking-[0.2em]", scene.id === activeScene?.id ? "text-stone-100/75" : "text-stone-400")}>
                              {findById(selectedCollections, scene.collectionId)?.title ?? "No collection linked"}
                            </p>
                            <p className={cx("mt-4 text-sm leading-7", scene.id === activeScene?.id ? "text-stone-50/85" : "text-stone-600")}>
                              {getSceneText(scene, decryptedScenes).slice(0, 140)}
                            </p>
                            <p className={cx("mt-3 text-xs uppercase tracking-[0.2em]", scene.id === activeScene?.id ? "text-stone-100/75" : "text-stone-400")}>
                              {characterNamesForIds(scene.characterIds, selectedCharacters) || "No characters linked"}
                            </p>
                          </button>
                        ))}

                        {!filteredScenes.length ? (
                          <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                            No scenes match this filter yet. Try another mode or collection, or add a new scene.
                          </div>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <div className="space-y-6">
                      <SurfaceCard>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected scene</p>
                            <h3 className="mt-2 font-serif text-3xl text-stone-900">{activeScene?.title ?? "No scene yet"}</h3>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs text-stone-600">
                              {activeScene?.mode ?? "draft"}
                            </span>
                            {activeScene ? (
                              <>
                                <button
                                  className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                  onClick={() => setIsEditingScene(true)}
                                  type="button"
                                >
                                  Edit scene
                                </button>
                                {activeScene.date ? (
                                  <button
                                    className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                    onClick={() => {
                                      setSelectedDate(activeScene.date ?? selectedDate);
                                      setActiveScreen("calendar");
                                    }}
                                    type="button"
                                  >
                                    Open in calendar
                                  </button>
                                ) : null}
                                {activeScene.locationId ? (
                                  <button
                                    className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                    onClick={() => openLocation(activeScene.locationId)}
                                    type="button"
                                  >
                                    Open location
                                  </button>
                                ) : null}
                                {activeScene.characterIds[0] ? (
                                  <button
                                    className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                    onClick={() => openCharacter(activeScene.characterIds[0])}
                                    type="button"
                                  >
                                    Open people
                                  </button>
                                ) : null}
                                <button
                                  className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                                  onClick={() => void handleSceneDelete()}
                                  type="button"
                                >
                                  Delete
                                </button>
                              </>
                            ) : null}
                          </div>
                        </div>
                        {activeScene ? (
                          <>
                            <p className="mt-3 text-sm text-stone-500">
                              {formatDateLabel(activeScene.date)} - {activeScene.mood}
                            </p>
                            <p className="mt-2 text-xs uppercase tracking-[0.2em] text-stone-400">
                              {[activeSceneLocation?.name, activeSceneCharacterNames].filter(Boolean).join(" - ") || "No links yet"}
                            </p>
                            <div className="mt-5 grid gap-4 sm:grid-cols-3">
                              <StatPill label="Mode" value={humanizeToken(activeScene.mode)} />
                              <StatPill
                                label="Collection"
                                value={activeSceneCollection ? humanizeToken(activeSceneCollection.kind) : "Solo"}
                              />
                              <StatPill label="Characters" value={String(activeScene.characterIds.length)} />
                            </div>
                            <div className="mt-5 space-y-3 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                              {scenePreviewBlocks(getSceneText(activeScene, decryptedScenes)).map((block, index) => (
                                <p
                                  key={`${block.text}-${index}`}
                                  className={cx(
                                    "text-sm leading-7",
                                    block.kind === "heading" && "font-mono text-xs uppercase tracking-[0.24em] text-stone-500",
                                    block.kind === "dialogue" && "font-medium text-stone-900",
                                    block.kind === "direction" && "italic text-stone-500",
                                    block.kind === "narration" && "text-stone-600",
                                  )}
                                >
                                  {block.text}
                                </p>
                              ))}
                            </div>
                            {activeScene.outcome ? (
                              <p className="mt-4 text-sm leading-7 text-stone-600">
                                <span className="font-medium text-stone-900">Outcome:</span> {activeScene.outcome}
                              </p>
                            ) : null}
                            {activeScene.notes ? (
                              <div className="mt-4 rounded-[1.5rem] border border-stone-200/70 bg-white/72 p-4">
                                <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Writer notes</p>
                                <p className="mt-3 text-sm leading-7 text-stone-600">{activeScene.notes}</p>
                              </div>
                            ) : null}
                          </>
                        ) : (
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Pick a scene from the left, or widen the current filters if nothing is showing.
                          </p>
                        )}
                      </SurfaceCard>

                      <SurfaceCard>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                          {isEditingScene ? "Edit scene" : "New scene"}
                        </p>
                        <h3 className="mt-2 font-serif text-3xl text-stone-900">
                          {isEditingScene ? "Refine the dramatic version" : "Write the dramatic version"}
                        </h3>
                        <div className="mt-6">
                          <SceneComposer
                            characterOptions={selectedCharacters ?? []}
                            initialValues={isEditingScene ? sceneInitialValues : undefined}
                            locationOptions={selectedLocations ?? []}
                            onCancel={isEditingScene ? () => setIsEditingScene(false) : undefined}
                            onSubmit={handleSceneSave}
                            submitLabel={isEditingScene ? "Save changes" : "Save scene draft"}
                          />
                        </div>
                      </SurfaceCard>
                    </div>
                  </div>
                </div>
              ) : null}

              {activeScreen === "music" ? (
                <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
                  <SurfaceCard>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Music App</p>
                        <h2 className="mt-2 font-serif text-4xl text-stone-900">The DR soundtrack</h2>
                      </div>
                      <Disc3 className="size-5 text-stone-400" />
                    </div>
                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <StatPill label="Tracks" value={String(musicTrackCount)} />
                      <StatPill
                        label="Scene linked"
                        value={String((selectedMusicTracks ?? []).filter((track) => track.linkedSceneId).length)}
                      />
                      <StatPill
                        label="Latest listen"
                        value={activeMusicTrack ? format(parseISO(activeMusicTrack.listenedOn), "MMM d") : "None"}
                      />
                    </div>

                    <div className="mt-6 space-y-3">
                      {selectedMusicTracks?.map((track) => (
                        <button
                          key={track.id}
                          className={cx(
                            "w-full rounded-[1.5rem] border p-4 text-left transition",
                            track.id === activeMusicTrack?.id
                              ? "border-stone-900 bg-stone-900 text-stone-50"
                              : "border-stone-200/70 bg-white/72 text-stone-800 hover:bg-white",
                          )}
                          onClick={() => {
                            setEditingMusicTrackId(null);
                            setSelectedMusicTrackId(track.id);
                          }}
                          type="button"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-lg font-medium">{track.title}</p>
                              <p className={cx("mt-1 text-sm", track.id === activeMusicTrack?.id ? "text-stone-100/80" : "text-stone-500")}>
                                {track.artist}
                                {track.album ? ` - ${track.album}` : ""}
                              </p>
                            </div>
                            <span
                              className={cx(
                                "rounded-full px-3 py-1 text-xs",
                                track.id === activeMusicTrack?.id ? "bg-white/18 text-stone-50" : "bg-stone-100 text-stone-600",
                              )}
                            >
                              {track.mood}
                            </span>
                          </div>
                          <p className={cx("mt-3 text-sm", track.id === activeMusicTrack?.id ? "text-stone-100/80" : "text-stone-500")}>
                            {formatDateLabel(track.listenedOn)}
                            {track.linkedSceneId ? ` - linked to ${findById(selectedScenes, track.linkedSceneId)?.title ?? "scene"}` : ""}
                          </p>
                          {track.note ? (
                            <p className={cx("mt-3 text-sm leading-7", track.id === activeMusicTrack?.id ? "text-stone-50/85" : "text-stone-600")}>
                              {track.note}
                            </p>
                          ) : null}
                        </button>
                      ))}

                      {!selectedMusicTracks?.length ? (
                        <div className="rounded-[1.5rem] border border-dashed border-stone-300 bg-white/50 p-6 text-sm leading-7 text-stone-600">
                          No soundtrack yet. Add the songs that keep this reality emotionally legible.
                        </div>
                      ) : null}
                    </div>
                  </SurfaceCard>

                  <div className="space-y-6">
                    <SurfaceCard>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Selected track</p>
                          <h3 className="mt-2 font-serif text-3xl text-stone-900">{activeMusicTrack?.title ?? "No track selected"}</h3>
                        </div>
                        {activeMusicTrack ? (
                          <div className="flex flex-wrap gap-2">
                            <button
                              className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                              onClick={() => setEditingMusicTrackId(activeMusicTrack.id)}
                              type="button"
                            >
                              Edit track
                            </button>
                            {activeMusicTrack.linkedSceneId ? (
                              <button
                                className="rounded-full border border-stone-200 bg-white/70 px-4 py-2 text-sm text-stone-700 transition hover:bg-white"
                                onClick={() => {
                                  setSelectedSceneId(activeMusicTrack.linkedSceneId ?? null);
                                  setActiveScreen("scenes");
                                }}
                                type="button"
                              >
                                Open scene
                              </button>
                            ) : null}
                            <button
                              className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-700 transition hover:bg-rose-100"
                              onClick={() => void handleMusicTrackDelete(activeMusicTrack.id)}
                              type="button"
                            >
                              Delete
                            </button>
                          </div>
                        ) : null}
                      </div>
                      {activeMusicTrack ? (
                        <>
                          <p className="mt-3 text-sm text-stone-500">
                            {activeMusicTrack.artist}
                            {activeMusicTrack.album ? ` - ${activeMusicTrack.album}` : ""}
                          </p>
                          <div className="mt-5 grid gap-4 sm:grid-cols-3">
                            <StatPill label="Mood" value={activeMusicTrack.mood} />
                            <StatPill label="Listened" value={format(parseISO(activeMusicTrack.listenedOn), "MMM d")} />
                            <StatPill label="Scene" value={activeMusicScene ? "Linked" : "Solo"} />
                          </div>
                          {activeMusicTrack.note ? (
                            <div className="mt-5 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                              <p className="text-sm leading-7 text-stone-600">{activeMusicTrack.note}</p>
                            </div>
                          ) : null}
                          {activeMusicScene ? (
                            <div className="mt-5 rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                              <p className="text-xs uppercase tracking-[0.22em] text-stone-400">Linked scene</p>
                              <p className="mt-3 font-medium text-stone-900">{activeMusicScene.title}</p>
                              <p className="mt-2 text-sm text-stone-600">
                                {activeMusicScene.date ? `${formatDateLabel(activeMusicScene.date)} - ` : ""}
                                {humanizeToken(activeMusicScene.mode)}
                              </p>
                            </div>
                          ) : null}
                        </>
                      ) : (
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Select a track to read its place in the DR, or add a new one below.
                        </p>
                      )}
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">
                        {editingMusicTrack ? "Edit track" : "Add track"}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">
                        {editingMusicTrack ? "Refine the soundtrack entry" : "Add to the soundtrack"}
                      </h3>
                      <div className="mt-6">
                        <MusicTrackComposer
                          defaultDate={drCurrentDate}
                          initialValues={musicTrackInitialValues}
                          onCancel={editingMusicTrack ? () => setEditingMusicTrackId(null) : undefined}
                          onSubmit={handleMusicTrackSave}
                          sceneOptions={selectedScenes ?? []}
                          submitLabel={editingMusicTrack ? "Save changes" : "Add track"}
                        />
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}

              {activeScreen === "library" ? (
                <SurfaceCard>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Library</p>
                      <h2 className="mt-2 font-serif text-4xl text-stone-900">Reusable world pieces</h2>
                    </div>
                    <LibraryBig className="size-5 text-stone-400" />
                  </div>
                  <div className="mt-6 grid gap-4 lg:grid-cols-3">
                    <div className="rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Characters</p>
                      <div className="mt-4 space-y-3">
                        {characters.slice(0, 6).map((character) => (
                          <div key={character.id} className="rounded-[1.25rem] bg-stone-100/80 px-4 py-3">
                            <p className="font-medium text-stone-900">{character.name}</p>
                            <p className="text-sm text-stone-600">{character.role}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Locations</p>
                      <div className="mt-4 space-y-3">
                        {locations.slice(0, 6).map((location) => (
                          <div key={location.id} className="rounded-[1.25rem] bg-stone-100/80 px-4 py-3">
                            <p className="font-medium text-stone-900">{location.name}</p>
                            <p className="text-sm text-stone-600">{location.kind}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-400">Scene collections</p>
                      <div className="mt-4 space-y-3">
                        {sceneCollections.slice(0, 6).map((collection) => (
                          <div key={collection.id} className="rounded-[1.25rem] bg-stone-100/80 px-4 py-3">
                            <p className="font-medium text-stone-900">{collection.title}</p>
                            <p className="text-sm text-stone-600">{collection.kind}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </SurfaceCard>
              ) : null}

              {activeScreen === "settings" ? (
                <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
                  <SurfaceCard>
                    <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Security</p>
                    <h2 className="mt-2 font-serif text-4xl text-stone-900">Private by default</h2>
                    <p className="mt-3 text-sm leading-7 text-stone-600">
                      The app stays offline-first, deterministic, and local. App lock encrypts the most sensitive writing at rest.
                    </p>

                    {security ? (
                      <div className="mt-6 space-y-4">
                        <div className="rounded-[1.6rem] border border-stone-200/70 bg-white/72 p-5">
                          <div className="flex items-center gap-3">
                            <ShieldCheck className="size-5 text-stone-500" />
                            <p className="font-medium text-stone-900">App lock is enabled</p>
                          </div>
                          <p className="mt-3 text-sm leading-7 text-stone-600">
                            Configured on {format(parseISO(security.configuredAt), "MMM d, yyyy 'at' HH:mm")}. The app auto-locks when hidden.
                          </p>
                        </div>

                        <button
                          className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700"
                          onClick={() => lockApp()}
                          type="button"
                        >
                          Lock app now
                        </button>
                      </div>
                    ) : (
                      <div className="mt-6">
                        <SecuritySetupForm onSubmit={handleEnableLock} />
                      </div>
                    )}
                  </SurfaceCard>

                  <div className="space-y-6">
                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">Backup / export</p>
                      <h3 className="mt-2 font-serif text-3xl text-stone-900">Keep a deterministic snapshot</h3>
                      <p className="mt-3 text-sm leading-7 text-stone-600">
                        Export the complete local state as JSON. Restore replaces the current offline database with the imported snapshot.
                      </p>
                      <button
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition hover:bg-stone-700"
                        onClick={() => void handleExport()}
                        type="button"
                      >
                        <Download className="size-4" />
                        Export local snapshot
                      </button>

                      <div className="mt-4 rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                        <label className="block space-y-2">
                          <span className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-stone-500">
                            Restore from snapshot
                          </span>
                          <input
                            accept="application/json"
                            className="block w-full rounded-[1rem] border border-stone-200/80 bg-white px-4 py-3 text-sm text-stone-700 file:mr-4 file:rounded-full file:border-0 file:bg-stone-900 file:px-4 file:py-2 file:text-sm file:font-medium file:text-stone-50"
                            disabled={isRestoring}
                            onChange={(event) => void handleRestoreFile(event)}
                            type="file"
                          />
                        </label>
                        <p className="mt-3 text-sm leading-7 text-stone-600">
                          Restoring will replace the current offline data on this device. Imported encrypted entries stay encrypted and the app will relock afterward.
                        </p>
                        {backupMessage ? (
                          <p className="mt-3 text-sm text-emerald-700">{backupMessage}</p>
                        ) : null}
                        {backupError ? (
                          <p className="mt-3 text-sm text-rose-700">{backupError}</p>
                        ) : null}
                        {isRestoring ? (
                          <p className="mt-3 text-sm text-stone-500">Restoring snapshot...</p>
                        ) : null}
                      </div>
                    </SurfaceCard>

                    <SurfaceCard>
                      <p className="text-xs uppercase tracking-[0.24em] text-stone-500">App feel</p>
                      <div className="mt-4 space-y-4">
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="font-medium text-stone-900">Offline-first</p>
                          <p className="mt-2 text-sm leading-7 text-stone-600">
                            Diary, calendar, and scenes all work with IndexedDB and a PWA shell.
                          </p>
                        </div>
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="font-medium text-stone-900">No forced cloud sync</p>
                          <p className="mt-2 text-sm leading-7 text-stone-600">
                            The user controls the data completely. Nothing depends on an external service.
                          </p>
                        </div>
                        <div className="rounded-[1.4rem] border border-stone-200/70 bg-white/72 p-4">
                          <p className="font-medium text-stone-900">Installable</p>
                          <p className="mt-2 text-sm leading-7 text-stone-600">
                            Add it to the home screen for a private notebook feel that behaves like an app.
                          </p>
                        </div>
                      </div>
                    </SurfaceCard>
                  </div>
                </div>
              ) : null}
            </main>
          </div>
        </div>

        {isCommandPaletteOpen ? (
          <CommandPalette
            items={commandPaletteItems}
            onClose={() => {
              setIsCommandPaletteOpen(false);
              setCommandQuery("");
            }}
            onQueryChange={setCommandQuery}
            query={commandQuery}
          />
        ) : null}
        {isQuickCreateOpen ? <QuickCreateTray onClose={() => setIsQuickCreateOpen(false)} onCreate={handleQuickCreate} /> : null}
        <BottomNav
          activeScreen={activeScreen}
          onChange={setActiveScreen}
          onQuickCreate={() => {
            setIsCommandPaletteOpen(false);
            setCommandQuery("");
            setIsQuickCreateOpen((current) => !current);
          }}
        />
      </div>

      {isLocked ? <LockOverlay onUnlock={handleUnlock} /> : null}
    </>
  );
}
