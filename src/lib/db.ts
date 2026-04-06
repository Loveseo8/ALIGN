"use client";

import Dexie, { type Table } from "dexie";
import { createPinConfig, encryptText } from "@/lib/crypto";
import { normalizeTraitProfile } from "@/lib/traits";
import {
  sampleBelongingItems,
  sampleCalendarEvents,
  sampleCharacters,
  sampleDiaryEntries,
  sampleDrs,
  sampleFamilyMembers,
  sampleFameContacts,
  sampleFamePosts,
  sampleFameThreads,
  sampleGoals,
  sampleLocations,
  sampleMusicTracks,
  sampleRelationships,
  sampleSchoolAssignments,
  sampleSchoolCourses,
  sampleSchoolReportCards,
  sampleSchoolSessions,
  sampleSchoolYearbookEntries,
  sampleSceneCollections,
  sampleScenes,
  sampleTimelineMilestones,
  sampleWalletTransactions,
  sampleWardrobeItems,
} from "@/lib/sample-data";
import type {
  AppSnapshot,
  BelongingItem,
  CalendarEvent,
  Character,
  DesiredReality,
  DiaryEntry,
  FamilyMember,
  FameContact,
  FamePost,
  FameThread,
  Goal,
  Location,
  MusicTrack,
  RelationshipLink,
  Scene,
  SceneCollection,
  SchoolAssignment,
  SchoolCourse,
  SchoolReportCard,
  SchoolSession,
  SchoolYearbookEntry,
  SecurityConfig,
  ScriptSection,
  TimelineMilestone,
  WalletTransaction,
  WardrobeItem,
} from "@/lib/types";

export class LifaDatabase extends Dexie {
  drs!: Table<DesiredReality, string>;
  characters!: Table<Character, string>;
  relationships!: Table<RelationshipLink, string>;
  familyMembers!: Table<FamilyMember, string>;
  locations!: Table<Location, string>;
  diaryEntries!: Table<DiaryEntry, string>;
  calendarEvents!: Table<CalendarEvent, string>;
  sceneCollections!: Table<SceneCollection, string>;
  scenes!: Table<Scene, string>;
  goals!: Table<Goal, string>;
  wardrobeItems!: Table<WardrobeItem, string>;
  belongingItems!: Table<BelongingItem, string>;
  walletTransactions!: Table<WalletTransaction, string>;
  schoolCourses!: Table<SchoolCourse, string>;
  schoolSessions!: Table<SchoolSession, string>;
  schoolAssignments!: Table<SchoolAssignment, string>;
  schoolYearbookEntries!: Table<SchoolYearbookEntry, string>;
  schoolReportCards!: Table<SchoolReportCard, string>;
  timelineMilestones!: Table<TimelineMilestone, string>;
  fameContacts!: Table<FameContact, string>;
  fameThreads!: Table<FameThread, string>;
  famePosts!: Table<FamePost, string>;
  musicTracks!: Table<MusicTrack, string>;
  security!: Table<SecurityConfig, "app-lock">;

  constructor() {
    super("lifa-2");

    this.version(1).stores({
      drs: "id, active, archived, updatedAt",
      characters: "id, drId, name, relationship",
      locations: "id, drId, name, parentId",
      diaryEntries: "id, drId, date, type, favorite, createdAt",
      calendarEvents: "id, drId, date, category",
      sceneCollections: "id, drId, kind, order",
      scenes: "id, drId, collectionId, date, mode, updatedAt",
      goals: "id, drId, progress, targetDate",
      security: "id, configuredAt",
    });

    this.version(2).stores({
      drs: "id, active, archived, updatedAt",
      characters: "id, drId, name, relationship",
      relationships: "id, drId, fromCharacterId, toCharacterId, type, strength",
      locations: "id, drId, name, parentId",
      diaryEntries: "id, drId, date, type, favorite, createdAt",
      calendarEvents: "id, drId, date, category",
      sceneCollections: "id, drId, kind, order",
      scenes: "id, drId, collectionId, date, mode, updatedAt",
      goals: "id, drId, progress, targetDate",
      security: "id, configuredAt",
    });

    this.version(3).stores({
      drs: "id, active, archived, updatedAt",
      characters: "id, drId, name, relationship",
      relationships: "id, drId, fromCharacterId, toCharacterId, type, strength",
      locations: "id, drId, name, parentId",
      diaryEntries: "id, drId, date, type, favorite, createdAt",
      calendarEvents: "id, drId, date, category",
      sceneCollections: "id, drId, kind, order",
      scenes: "id, drId, collectionId, date, mode, updatedAt",
      goals: "id, drId, progress, targetDate",
      timelineMilestones: "id, drId, date, locationId",
      security: "id, configuredAt",
    });

    this.version(4).stores({
      drs: "id, active, archived, updatedAt",
      characters: "id, drId, name, relationship",
      relationships: "id, drId, fromCharacterId, toCharacterId, type, strength",
      locations: "id, drId, name, parentId",
      diaryEntries: "id, drId, date, type, favorite, createdAt",
      calendarEvents: "id, drId, date, category",
      sceneCollections: "id, drId, kind, order",
      scenes: "id, drId, collectionId, date, mode, updatedAt",
      goals: "id, drId, progress, targetDate",
      wardrobeItems: "id, drId, occasion, vibe",
      walletTransactions: "id, drId, date, type, category",
      schoolCourses: "id, drId, teacher, room",
      schoolSessions: "id, drId, courseId, weekday, startTime",
      schoolAssignments: "id, drId, courseId, dueDate, status",
      timelineMilestones: "id, drId, date, locationId",
      security: "id, configuredAt",
    });

    this.version(5).stores({
      drs: "id, active, archived, updatedAt",
      characters: "id, drId, name, relationship",
      relationships: "id, drId, fromCharacterId, toCharacterId, type, strength",
      familyMembers: "id, drId, relation, branch, linkedCharacterId",
      locations: "id, drId, name, parentId",
      diaryEntries: "id, drId, date, type, favorite, createdAt",
      calendarEvents: "id, drId, date, category",
      sceneCollections: "id, drId, kind, order",
      scenes: "id, drId, collectionId, date, mode, updatedAt",
      goals: "id, drId, progress, targetDate",
      wardrobeItems: "id, drId, occasion, vibe",
      belongingItems: "id, drId, category, locationId",
      walletTransactions: "id, drId, date, type, category",
      schoolCourses: "id, drId, teacher, room",
      schoolSessions: "id, drId, courseId, weekday, startTime",
      schoolAssignments: "id, drId, courseId, dueDate, status",
      timelineMilestones: "id, drId, date, locationId",
      fameContacts: "id, drId, linkedCharacterId, handle",
      fameThreads: "id, drId, contactId, unread, updatedAt",
      famePosts: "id, drId, platform, date, visibility",
      security: "id, configuredAt",
    });

    this.version(6).stores({
      drs: "id, active, archived, updatedAt, currentDate",
      characters: "id, drId, name, relationship",
      relationships: "id, drId, fromCharacterId, toCharacterId, type, strength",
      familyMembers: "id, drId, relation, branch, linkedCharacterId",
      locations: "id, drId, name, parentId",
      diaryEntries: "id, drId, date, type, favorite, createdAt",
      calendarEvents: "id, drId, date, category",
      sceneCollections: "id, drId, kind, order",
      scenes: "id, drId, collectionId, date, mode, updatedAt",
      goals: "id, drId, progress, targetDate",
      wardrobeItems: "id, drId, occasion, vibe",
      belongingItems: "id, drId, category, locationId",
      walletTransactions: "id, drId, date, type, category",
      schoolCourses: "id, drId, teacher, room",
      schoolSessions: "id, drId, courseId, weekday, startTime",
      schoolAssignments: "id, drId, courseId, dueDate, status",
      schoolYearbookEntries: "id, drId, linkedCharacterId, name",
      schoolReportCards: "id, drId, courseId, term, grade",
      timelineMilestones: "id, drId, date, locationId",
      fameContacts: "id, drId, linkedCharacterId, handle",
      fameThreads: "id, drId, contactId, unread, updatedAt",
      famePosts: "id, drId, platform, date, visibility",
      musicTracks: "id, drId, listenedOn, linkedSceneId, artist",
      security: "id, configuredAt",
    });
  }
}

export const db = new LifaDatabase();

export async function ensureSeedData() {
  const [
    drCount,
    characterCount,
    relationshipCount,
    familyCount,
    locationCount,
    diaryCount,
    eventCount,
    collectionCount,
    sceneCount,
    goalCount,
    wardrobeCount,
    belongingCount,
    transactionCount,
    courseCount,
    sessionCount,
    assignmentCount,
    yearbookCount,
    reportCardCount,
    milestoneCount,
    fameContactCount,
    fameThreadCount,
    famePostCount,
    musicTrackCount,
  ] = await Promise.all([
    db.drs.count(),
    db.characters.count(),
    db.relationships.count(),
    db.familyMembers.count(),
    db.locations.count(),
    db.diaryEntries.count(),
    db.calendarEvents.count(),
    db.sceneCollections.count(),
    db.scenes.count(),
    db.goals.count(),
    db.wardrobeItems.count(),
    db.belongingItems.count(),
    db.walletTransactions.count(),
    db.schoolCourses.count(),
    db.schoolSessions.count(),
    db.schoolAssignments.count(),
    db.schoolYearbookEntries.count(),
    db.schoolReportCards.count(),
    db.timelineMilestones.count(),
    db.fameContacts.count(),
    db.fameThreads.count(),
    db.famePosts.count(),
    db.musicTracks.count(),
  ]);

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
      if (!drCount) {
        await db.drs.bulkAdd(sampleDrs);
      }

      const existingDrs = await db.drs.toArray();

      for (const dr of existingDrs) {
        const nextModules: DesiredReality["modules"] = dr.modules.includes("music")
          ? dr.modules
          : [...dr.modules, "music"];
        const nextCurrentDate = dr.currentDate ?? new Date().toISOString().slice(0, 10);
        const nextSelfTraits = normalizeTraitProfile(dr.selfTraits);

        if (
          nextModules.length !== dr.modules.length ||
          dr.currentDate !== nextCurrentDate ||
          JSON.stringify(dr.selfTraits) !== JSON.stringify(nextSelfTraits)
        ) {
          await db.drs.put({
            ...dr,
            currentDate: nextCurrentDate,
            modules: nextModules,
            selfTraits: nextSelfTraits,
          });
        }
      }

      if (!characterCount) {
        await db.characters.bulkAdd(sampleCharacters);
      } else {
        const existingCharacters = await db.characters.toArray();

        for (const character of existingCharacters) {
          const nextTraits = normalizeTraitProfile(character.traits);

          if (JSON.stringify(character.traits) !== JSON.stringify(nextTraits)) {
            await db.characters.put({
              ...character,
              traits: nextTraits,
            });
          }
        }
      }

      if (!relationshipCount) {
        await db.relationships.bulkAdd(sampleRelationships);
      }

      if (!familyCount) {
        await db.familyMembers.bulkAdd(sampleFamilyMembers);
      }

      if (!locationCount) {
        await db.locations.bulkAdd(sampleLocations);
      }

      if (!diaryCount) {
        await db.diaryEntries.bulkAdd(sampleDiaryEntries);
      }

      if (!eventCount) {
        await db.calendarEvents.bulkAdd(sampleCalendarEvents);
      }

      if (!collectionCount) {
        await db.sceneCollections.bulkAdd(sampleSceneCollections);
      }

      if (!sceneCount) {
        await db.scenes.bulkAdd(sampleScenes);
      }

      if (!goalCount) {
        await db.goals.bulkAdd(sampleGoals);
      }

      if (!wardrobeCount) {
        await db.wardrobeItems.bulkAdd(sampleWardrobeItems);
      }

      if (!belongingCount) {
        await db.belongingItems.bulkAdd(sampleBelongingItems);
      }

      if (!transactionCount) {
        await db.walletTransactions.bulkAdd(sampleWalletTransactions);
      }

      if (!courseCount) {
        await db.schoolCourses.bulkAdd(sampleSchoolCourses);
      }

      if (!sessionCount) {
        await db.schoolSessions.bulkAdd(sampleSchoolSessions);
      }

      if (!assignmentCount) {
        await db.schoolAssignments.bulkAdd(sampleSchoolAssignments);
      }

      if (!drCount && !yearbookCount) {
        await db.schoolYearbookEntries.bulkAdd(sampleSchoolYearbookEntries);
      }

      if (!drCount && !reportCardCount) {
        await db.schoolReportCards.bulkAdd(sampleSchoolReportCards);
      }

      if (!milestoneCount) {
        await db.timelineMilestones.bulkAdd(sampleTimelineMilestones);
      }

      if (!fameContactCount) {
        await db.fameContacts.bulkAdd(sampleFameContacts);
      }

      if (!fameThreadCount) {
        await db.fameThreads.bulkAdd(sampleFameThreads);
      }

      if (!famePostCount) {
        await db.famePosts.bulkAdd(sampleFamePosts);
      }

      if (!drCount && !musicTrackCount) {
        await db.musicTracks.bulkAdd(sampleMusicTracks);
      }
    },
  );
}

export async function getSecurityConfig() {
  return db.security.get("app-lock");
}

export async function enableAppLock(pin: string) {
  const { salt, verifier } = await createPinConfig(pin);
  const configuredAt = new Date().toISOString();
  const diaryEntries = await db.diaryEntries.toArray();
  const scenes = await db.scenes.toArray();

  await db.transaction("rw", [db.security, db.diaryEntries, db.scenes], async () => {
    await db.security.put({
      id: "app-lock",
      salt,
      verifier,
      configuredAt,
    });

    for (const entry of diaryEntries) {
      if (!entry.body || entry.encryptedBody) {
        continue;
      }

      await db.diaryEntries.put({
        ...entry,
        encryptedBody: await encryptText(entry.body, pin, salt),
        body: undefined,
      });
    }

    for (const scene of scenes) {
      if (!scene.scriptText || scene.encryptedScriptText) {
        continue;
      }

      await db.scenes.put({
        ...scene,
        encryptedScriptText: await encryptText(scene.scriptText, pin, salt),
        scriptText: undefined,
      });
    }
  });
}

export async function addDiaryEntry(entry: DiaryEntry) {
  await db.diaryEntries.put(entry);
}

export async function deleteDiaryEntry(id: string) {
  await db.diaryEntries.delete(id);
}

export async function addCalendarEvent(event: CalendarEvent) {
  await db.calendarEvents.put(event);
}

export async function deleteCalendarEvent(id: string) {
  await db.calendarEvents.delete(id);
}

export async function addScene(scene: Scene) {
  await db.scenes.put(scene);
}

export async function deleteScene(id: string) {
  await db.scenes.delete(id);
}

export async function addCharacter(character: Character) {
  await db.characters.put(character);
}

export async function addRelationship(relationship: RelationshipLink) {
  await db.relationships.put(relationship);
}

export async function addFamilyMember(member: FamilyMember) {
  await db.familyMembers.put(member);
}

export async function addLocation(location: Location) {
  await db.locations.put(location);
}

export async function addGoal(goal: Goal) {
  await db.goals.put(goal);
}

export async function addWardrobeItem(item: WardrobeItem) {
  await db.wardrobeItems.put(item);
}

export async function addBelongingItem(item: BelongingItem) {
  await db.belongingItems.put(item);
}

export async function addWalletTransaction(transaction: WalletTransaction) {
  await db.walletTransactions.put(transaction);
}

export async function addSchoolCourse(course: SchoolCourse) {
  await db.schoolCourses.put(course);
}

export async function addSchoolSession(session: SchoolSession) {
  await db.schoolSessions.put(session);
}

export async function addSchoolAssignment(assignment: SchoolAssignment) {
  await db.schoolAssignments.put(assignment);
}

export async function addSchoolYearbookEntry(entry: SchoolYearbookEntry) {
  await db.schoolYearbookEntries.put(entry);
}

export async function addSchoolReportCard(card: SchoolReportCard) {
  await db.schoolReportCards.put(card);
}

export async function addTimelineMilestone(milestone: TimelineMilestone) {
  await db.timelineMilestones.put(milestone);
}

export async function addFameContact(contact: FameContact) {
  await db.fameContacts.put(contact);
}

export async function addFameThread(thread: FameThread) {
  await db.fameThreads.put(thread);
}

export async function addFamePost(post: FamePost) {
  await db.famePosts.put(post);
}

export async function addMusicTrack(track: MusicTrack) {
  await db.musicTracks.put(track);
}

export async function replaceSnapshot(snapshot: AppSnapshot) {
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
      db.security,
    ],
    async () => {
      await Promise.all([
        db.drs.clear(),
        db.characters.clear(),
        db.relationships.clear(),
        db.familyMembers.clear(),
        db.locations.clear(),
        db.diaryEntries.clear(),
        db.calendarEvents.clear(),
        db.sceneCollections.clear(),
        db.scenes.clear(),
        db.goals.clear(),
        db.wardrobeItems.clear(),
        db.belongingItems.clear(),
        db.walletTransactions.clear(),
        db.schoolCourses.clear(),
        db.schoolSessions.clear(),
        db.schoolAssignments.clear(),
        db.schoolYearbookEntries.clear(),
        db.schoolReportCards.clear(),
        db.timelineMilestones.clear(),
        db.fameContacts.clear(),
        db.fameThreads.clear(),
        db.famePosts.clear(),
        db.musicTracks.clear(),
        db.security.clear(),
      ]);

      if (snapshot.drs.length) {
        await db.drs.bulkAdd(
          snapshot.drs.map((dr) => ({
            ...dr,
            currentDate: dr.currentDate ?? new Date().toISOString().slice(0, 10),
            modules: dr.modules.includes("music") ? dr.modules : [...dr.modules, "music"],
            selfTraits: normalizeTraitProfile(dr.selfTraits),
          })),
        );
      }

      if (snapshot.characters.length) {
        await db.characters.bulkAdd(
          snapshot.characters.map((character) => ({
            ...character,
            traits: normalizeTraitProfile(character.traits),
          })),
        );
      }

      if (snapshot.relationships.length) {
        await db.relationships.bulkAdd(snapshot.relationships);
      }

      if (snapshot.familyMembers.length) {
        await db.familyMembers.bulkAdd(snapshot.familyMembers);
      }

      if (snapshot.locations.length) {
        await db.locations.bulkAdd(snapshot.locations);
      }

      if (snapshot.diaryEntries.length) {
        await db.diaryEntries.bulkAdd(snapshot.diaryEntries);
      }

      if (snapshot.calendarEvents.length) {
        await db.calendarEvents.bulkAdd(snapshot.calendarEvents);
      }

      if (snapshot.sceneCollections.length) {
        await db.sceneCollections.bulkAdd(snapshot.sceneCollections);
      }

      if (snapshot.scenes.length) {
        await db.scenes.bulkAdd(snapshot.scenes);
      }

      if (snapshot.goals.length) {
        await db.goals.bulkAdd(snapshot.goals);
      }

      if (snapshot.wardrobeItems.length) {
        await db.wardrobeItems.bulkAdd(snapshot.wardrobeItems);
      }

      if (snapshot.belongingItems.length) {
        await db.belongingItems.bulkAdd(snapshot.belongingItems);
      }

      if (snapshot.walletTransactions.length) {
        await db.walletTransactions.bulkAdd(snapshot.walletTransactions);
      }

      if (snapshot.schoolCourses.length) {
        await db.schoolCourses.bulkAdd(snapshot.schoolCourses);
      }

      if (snapshot.schoolSessions.length) {
        await db.schoolSessions.bulkAdd(snapshot.schoolSessions);
      }

      if (snapshot.schoolAssignments.length) {
        await db.schoolAssignments.bulkAdd(snapshot.schoolAssignments);
      }

      if (snapshot.schoolYearbookEntries.length) {
        await db.schoolYearbookEntries.bulkAdd(snapshot.schoolYearbookEntries);
      }

      if (snapshot.schoolReportCards.length) {
        await db.schoolReportCards.bulkAdd(snapshot.schoolReportCards);
      }

      if (snapshot.timelineMilestones.length) {
        await db.timelineMilestones.bulkAdd(snapshot.timelineMilestones);
      }

      if (snapshot.fameContacts.length) {
        await db.fameContacts.bulkAdd(snapshot.fameContacts);
      }

      if (snapshot.fameThreads.length) {
        await db.fameThreads.bulkAdd(snapshot.fameThreads);
      }

      if (snapshot.famePosts.length) {
        await db.famePosts.bulkAdd(snapshot.famePosts);
      }

      if (snapshot.musicTracks.length) {
        await db.musicTracks.bulkAdd(snapshot.musicTracks);
      }

      if (snapshot.security.length) {
        await db.security.bulkAdd(snapshot.security);
      }
    },
  );
}

export async function updateScriptSection(
  drId: string,
  sectionId: string,
  updates: Pick<ScriptSection, "title" | "summary" | "bullets">,
) {
  const dr = await db.drs.get(drId);

  if (!dr) {
    return;
  }

  const nextSections = dr.scriptSections.map((section) =>
    section.id === sectionId
      ? {
          ...section,
          title: updates.title,
          summary: updates.summary,
          bullets: updates.bullets,
        }
      : section,
  );

  await db.drs.put({
    ...dr,
    scriptSections: nextSections,
    updatedAt: new Date().toISOString(),
  });
}

export async function addScriptSection(drId: string, section: ScriptSection) {
  const dr = await db.drs.get(drId);

  if (!dr) {
    return;
  }

  await db.drs.put({
    ...dr,
    scriptSections: [...dr.scriptSections, section],
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteScriptSection(drId: string, sectionId: string) {
  const dr = await db.drs.get(drId);

  if (!dr) {
    return;
  }

  await db.drs.put({
    ...dr,
    scriptSections: dr.scriptSections.filter((section) => section.id !== sectionId),
    updatedAt: new Date().toISOString(),
  });
}

export async function updateDesiredReality(
  drId: string,
  updates: Partial<
    Pick<
      DesiredReality,
      "name" | "summary" | "note" | "quote" | "coverLabel" | "palette" | "currentDate"
    >
  >,
) {
  const dr = await db.drs.get(drId);

  if (!dr) {
    return;
  }

  await db.drs.put({
    ...dr,
    ...updates,
    updatedAt: new Date().toISOString(),
  });
}

export async function updateDesiredRealityTraits(drId: string, traits: DesiredReality["selfTraits"]) {
  const dr = await db.drs.get(drId);

  if (!dr) {
    return;
  }

  await db.drs.put({
    ...dr,
    selfTraits: normalizeTraitProfile(traits),
    updatedAt: new Date().toISOString(),
  });
}

export async function exportSnapshot(): Promise<AppSnapshot> {
  const [
    drs,
    characters,
    relationships,
    familyMembers,
    locations,
    diaryEntries,
    calendarEvents,
    sceneCollections,
    scenes,
    goals,
    wardrobeItems,
    belongingItems,
    walletTransactions,
    schoolCourses,
    schoolSessions,
    schoolAssignments,
    schoolYearbookEntries,
    schoolReportCards,
    timelineMilestones,
    fameContacts,
    fameThreads,
    famePosts,
    musicTracks,
    security,
  ] = await Promise.all([
    db.drs.toArray(),
    db.characters.toArray(),
    db.relationships.toArray(),
    db.familyMembers.toArray(),
    db.locations.toArray(),
    db.diaryEntries.toArray(),
    db.calendarEvents.toArray(),
    db.sceneCollections.toArray(),
    db.scenes.toArray(),
    db.goals.toArray(),
    db.wardrobeItems.toArray(),
    db.belongingItems.toArray(),
    db.walletTransactions.toArray(),
    db.schoolCourses.toArray(),
    db.schoolSessions.toArray(),
    db.schoolAssignments.toArray(),
    db.schoolYearbookEntries.toArray(),
    db.schoolReportCards.toArray(),
    db.timelineMilestones.toArray(),
    db.fameContacts.toArray(),
    db.fameThreads.toArray(),
    db.famePosts.toArray(),
    db.musicTracks.toArray(),
    db.security.toArray(),
  ]);

  return {
    snapshotVersion: 4,
    drs,
    characters,
    relationships,
    familyMembers,
    locations,
    diaryEntries,
    calendarEvents,
    sceneCollections,
    scenes,
    goals,
    wardrobeItems,
    belongingItems,
    walletTransactions,
    schoolCourses,
    schoolSessions,
    schoolAssignments,
    schoolYearbookEntries,
    schoolReportCards,
    timelineMilestones,
    fameContacts,
    fameThreads,
    famePosts,
    musicTracks,
    security,
    exportedAt: new Date().toISOString(),
  };
}
