import type {
  BelongingItem,
  CalendarEvent,
  Character,
  ColorPalette,
  DiaryEntry,
  FamilyMember,
  FameContact,
  FamePost,
  FameThread,
  Goal,
  Location,
  ModuleId,
  MusicTrack,
  RelationshipLink,
  Scene,
  SceneCollection,
  ScriptSection,
  SchoolAssignment,
  SchoolCourse,
  SchoolReportCard,
  SchoolSession,
  SchoolYearbookEntry,
  TimelineMilestone,
  TraitProfile,
  WalletTransaction,
  WardrobeItem,
} from "@/lib/types";

export interface DrStarterKit {
  characters?: Character[];
  relationships?: RelationshipLink[];
  familyMembers?: FamilyMember[];
  locations?: Location[];
  diaryEntries?: DiaryEntry[];
  calendarEvents?: CalendarEvent[];
  sceneCollections?: SceneCollection[];
  scenes?: Scene[];
  goals?: Goal[];
  wardrobeItems?: WardrobeItem[];
  belongingItems?: BelongingItem[];
  walletTransactions?: WalletTransaction[];
  schoolCourses?: SchoolCourse[];
  schoolSessions?: SchoolSession[];
  schoolAssignments?: SchoolAssignment[];
  schoolYearbookEntries?: SchoolYearbookEntry[];
  schoolReportCards?: SchoolReportCard[];
  timelineMilestones?: TimelineMilestone[];
  fameContacts?: FameContact[];
  fameThreads?: FameThread[];
  famePosts?: FamePost[];
  musicTracks?: MusicTrack[];
}

export interface DrStarterTemplate {
  id: string;
  name: string;
  shortLabel: string;
  description: string;
  focus: string;
  note: string;
  quote?: string;
  coverLabel: string;
  defaultDate: string;
  palette: ColorPalette;
  modules: ModuleId[];
  selfTraits: TraitProfile;
  scriptSections: Array<Omit<ScriptSection, "id">>;
  buildStarterKit: (drId: string, currentDate: string) => DrStarterKit;
}

export const defaultDrModules: ModuleId[] = [
  "script",
  "diary",
  "calendar",
  "characters",
  "relationships",
  "family",
  "scenes",
  "locations",
  "goals",
  "school",
  "wardrobe",
  "wallet",
  "belongings",
  "fame",
  "music",
];

export const defaultScriptSectionDrafts: Array<Omit<ScriptSection, "id">> = [
  {
    title: "Identity",
    summary: "Who you are in this reality and how you move through it.",
    bullets: ["What your role is", "What feels naturally true here"],
  },
  {
    title: "Rules & Physics",
    summary: "The stable rules that keep the DR coherent and deterministic.",
    bullets: ["How time behaves", "What always stays true"],
  },
  {
    title: "Abilities",
    summary: "What you can do here without making the world feel weightless.",
    bullets: ["Skills that matter", "Limits that keep things grounded"],
  },
  {
    title: "Time",
    summary: "How weeks, seasons, and milestones should be experienced.",
    bullets: ["What period this DR is in", "What rhythm the days follow"],
  },
  {
    title: "Safety",
    summary: "The clear guardrails that protect the experience.",
    bullets: ["How you exit", "What always keeps the world safe"],
  },
];

export const scriptSectionStarterPresets: Array<{
  id: string;
  title: string;
  summary: string;
  bullets: string[];
}> = [
  ...defaultScriptSectionDrafts.map((section) => ({
    id: section.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    title: section.title,
    summary: section.summary,
    bullets: section.bullets,
  })),
  {
    id: "habits",
    title: "Habits & Rituals",
    summary: "The repeating gestures and routines that make this world feel lived in.",
    bullets: ["Morning ritual", "Weekly rhythm", "What always resets you"],
  },
  {
    id: "home-base",
    title: "Home Base",
    summary: "The place, atmosphere, and objects that make you feel located in the DR.",
    bullets: ["Where you return to", "What the room smells or sounds like", "Which objects matter most"],
  },
  {
    id: "social-rules",
    title: "Social Rules",
    summary: "The emotional and relational logic that shapes how people act around you here.",
    bullets: ["Who knows the truth", "What intimacy looks like", "What people never say aloud"],
  },
];

export const diaryMoodSuggestions = ["Grounded", "Tender", "Electric", "Soft", "Protective", "Unsteady", "Hopeful"];
export const diaryWeatherSuggestions = [
  "Rain against the windows",
  "Cold morning mist",
  "Late sun on stone",
  "Snow beginning",
  "Warm library air",
  "Thunder far away",
];
export const sceneMoodSuggestions = ["Tense", "Glamorous", "Slow-burn", "Restless", "Luminous", "Guarded", "Intimate"];
export const characterRoleSuggestions = [
  "Anchor",
  "Complicated ally",
  "Closest friend",
  "Mentor",
  "Rival",
  "Love interest",
  "Protective sibling",
];
export const relationshipSuggestions = [
  "Tense affection",
  "Protective friend",
  "Public chemistry",
  "Trusted professor",
  "Messy history",
  "Slow-burn pull",
];
export const locationKindSuggestions = ["school", "room", "home", "sanctuary", "event", "city", "workspace"];
export const wardrobeVibeSuggestions = ["Winter glamour", "Sharp academic", "Off-duty soft", "Stage-ready", "Quiet luxury"];
export const wardrobeOccasionSuggestions = ["Class day", "Formal event", "Late-night scene", "Travel day", "Performance"];
export const belongingCategorySuggestions = ["Study", "Magic", "Storage", "Keepsake", "Tech", "Travel"];
export const walletCategorySuggestions = ["Allowance", "Wardrobe", "School", "Travel", "Food", "Appearance fee"];
export const familyRelationSuggestions = ["Mother", "Father", "Sister", "Brother", "Guardian", "Cousin", "Self"];
export const schoolCourseSuggestions = ["Potions", "Transfiguration", "Media Studies", "Astrophysics", "History", "Art Studio"];
export const fameRoleSuggestions = ["Closest contact", "Manager", "Press risk", "Stylist", "Public chemistry", "Producer"];
export const famePlatformSuggestions = ["Feed", "Notes", "Stories", "Close friends", "Drafts"];
export const fameVisibilitySuggestions = ["Public", "Close circle", "Draft only", "Inner circle", "Private archive"];
export const musicMoodSuggestions = ["Winter ache", "Restless tension", "Soft focus", "Afterglow", "Night drive", "Tender static"];

function shiftDate(date: string, offsetDays: number) {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() + offsetDays);
  return value.toISOString().slice(0, 10);
}

export function buildScriptSectionsFromDrafts(
  drafts: Array<Omit<ScriptSection, "id">>,
): ScriptSection[] {
  return drafts.map((section) => ({
    id: crypto.randomUUID(),
    title: section.title,
    summary: section.summary,
    bullets: [...section.bullets],
  }));
}

function buildWizardSchoolStarterKit(drId: string, currentDate: string): DrStarterKit {
  const roommateId = crypto.randomUUID();
  const mentorId = crypto.randomUUID();
  const rivalId = crypto.randomUUID();
  const hallId = crypto.randomUUID();
  const dormitoryId = crypto.randomUUID();
  const classroomId = crypto.randomUUID();
  const collectionId = crypto.randomUUID();
  const sceneId = crypto.randomUUID();
  const courseAlchemyId = crypto.randomUUID();
  const courseHistoryId = crypto.randomUUID();
  const contactRoommateId = crypto.randomUUID();

  return {
    characters: [
      {
        id: roommateId,
        drId,
        name: "Iris Vale",
        role: "Roommate anchor",
        description: "The person who notices when the week feels too loud and steadies it without making a performance of it.",
        relationship: "Protective friend",
        aesthetic: "Ink-smudged cuffs, wool cardigans, steady eye contact",
        traits: { kindToCold: 22, emotionalToLogical: 48, confidentToInsecure: 37 },
      },
      {
        id: mentorId,
        drId,
        name: "Professor Rowan",
        role: "Trusted professor",
        description: "Measured, dryly funny, and careful with the kind of advice that changes the pace of a whole term.",
        relationship: "Trusted mentor",
        aesthetic: "Pressed robes, cedar smoke, silver-edged notes",
        traits: { kindToCold: 46, emotionalToLogical: 72, confidentToInsecure: 18 },
      },
      {
        id: rivalId,
        drId,
        name: "Lucian Vale",
        role: "Slow-burn rival",
        description: "Sharp, composed, and annoyingly present in every scene that matters more than it first appears to.",
        relationship: "Tense affection",
        aesthetic: "Dark tailoring, green glass light, unreadable smiles",
        traits: { kindToCold: 71, emotionalToLogical: 69, confidentToInsecure: 34 },
      },
    ],
    relationships: [
      {
        id: crypto.randomUUID(),
        drId,
        fromCharacterId: roommateId,
        toCharacterId: rivalId,
        type: "rival",
        strength: 46,
        note: "Light friction that sharpens scenes without swallowing them.",
      },
      {
        id: crypto.randomUUID(),
        drId,
        fromCharacterId: mentorId,
        toCharacterId: rivalId,
        type: "mentor",
        strength: 38,
        note: "Respect exists here, but it never looks warm from the outside.",
      },
    ],
    familyMembers: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "You",
        relation: "Self",
        branch: "Household line",
        note: "The center point where school structure and private emotion meet.",
        parentIds: [],
      },
    ],
    locations: [
      {
        id: hallId,
        drId,
        name: "Moon Hall",
        kind: "school",
        description: "The central hall where announcements, breakfasts, and too many unspoken looks gather.",
      },
      {
        id: dormitoryId,
        drId,
        name: "North Tower Dormitory",
        kind: "room",
        description: "A quiet shared room that smells like paper, cedar, and wet scarves after class.",
      },
      {
        id: classroomId,
        drId,
        name: "Alchemy Classroom",
        kind: "school",
        description: "Stone counters, warm brass tools, and a silence that means everyone is concentrating too hard.",
      },
    ],
    diaryEntries: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "The week finally settled",
        type: "reflection",
        date: currentDate,
        time: "21:10",
        mood: "Grounded",
        weather: "Cold corridors, clear sky",
        body: "For the first time, the timetable did not feel theoretical. It felt like a real life with corners and texture.",
        characterIds: [roommateId],
        locationId: dormitoryId,
        favorite: true,
        createdAt: `${currentDate}T21:10:00.000Z`,
      },
    ],
    calendarEvents: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Alchemy seminar",
        date: currentDate,
        startTime: "09:00",
        endTime: "10:30",
        category: "school",
        description: "Foundational lab block that sets the tone of the week.",
        characterIds: [rivalId],
        locationId: classroomId,
        notes: "Bring the annotated notebook.",
      },
      {
        id: crypto.randomUUID(),
        drId,
        title: "Late tea in the dormitory",
        date: shiftDate(currentDate, 1),
        startTime: "20:00",
        endTime: "21:00",
        category: "personal",
        description: "A softer pause so the world does not become all pressure.",
        characterIds: [roommateId],
        locationId: dormitoryId,
      },
    ],
    sceneCollections: [
      {
        id: collectionId,
        drId,
        title: "Arc: First Week Settling",
        kind: "arc",
        summary: "The early stretch where routine starts to feel lived-in instead of imagined.",
        order: 1,
      },
    ],
    scenes: [
      {
        id: sceneId,
        drId,
        collectionId,
        title: "After the seminar",
        mode: "screenplay",
        date: currentDate,
        mood: "Tense",
        locationId: classroomId,
        characterIds: [rivalId],
        scriptText:
          "INT. ALCHEMY CLASSROOM - LATE MORNING\nWarm brass glows against the stone counters.\n\nLUCIAN: You only look calm when you already know the answer.\n\nI cap the ink bottle more carefully than necessary.\n\nLUCIAN: That was not a criticism.",
        outcome: "The rivalry sharpens into something more watchful.",
        notes: "Keep the scene controlled and close.",
        updatedAt: `${currentDate}T10:45:00.000Z`,
      },
    ],
    goals: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Stabilize the first school rhythm",
        progress: 32,
        linkedSceneIds: [sceneId],
        targetDate: shiftDate(currentDate, 7),
      },
    ],
    wardrobeItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Seminar uniform",
        vibe: "Sharp academic",
        occasion: "Class day",
        description: "Layered dark fabrics with enough structure to make you feel composed before you speak.",
        linkedSceneIds: [sceneId],
      },
    ],
    belongingItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Margin-heavy notebook",
        category: "Study",
        description: "The place where class notes quietly become scenes and plans.",
        locationId: classroomId,
        linkedSceneIds: [sceneId],
      },
    ],
    walletTransactions: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Weekly allowance",
        date: shiftDate(currentDate, -1),
        amount: 40,
        type: "income",
        category: "Allowance",
        note: "Enough to keep the week moving.",
      },
    ],
    schoolCourses: [
      {
        id: courseAlchemyId,
        drId,
        name: "Alchemy",
        teacher: "Professor Rowan",
        room: "Alchemy Classroom",
        summary: "Controlled practical work that rewards precision more than bravado.",
      },
      {
        id: courseHistoryId,
        drId,
        name: "History of Magic",
        teacher: "Professor Hale",
        room: "Moon Hall Annex",
        summary: "A slower class that gives the week a steadier pulse.",
      },
    ],
    schoolSessions: [
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseAlchemyId,
        weekday: "mon",
        startTime: "09:00",
        endTime: "10:30",
      },
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseHistoryId,
        weekday: "thu",
        startTime: "14:00",
        endTime: "15:30",
      },
    ],
    schoolAssignments: [
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseAlchemyId,
        title: "Stability notes revision",
        dueDate: shiftDate(currentDate, 3),
        status: "planned",
        note: "Pull the strongest observations from the first seminar.",
      },
    ],
    schoolYearbookEntries: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Lucian Vale",
        title: "Most likely to act unimpressed and still remember everything",
        quote: "Control is not the same thing as distance.",
        linkedCharacterId: rivalId,
      },
    ],
    schoolReportCards: [
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseAlchemyId,
        term: "Opening term",
        grade: "A-",
        note: "Excellent control. Push the confidence slightly higher under pressure.",
      },
    ],
    timelineMilestones: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Routine begins to hold",
        date: shiftDate(currentDate, 2),
        description: "The world stops feeling like setup and starts feeling inhabited.",
        linkedSceneIds: [sceneId],
        locationId: hallId,
      },
    ],
    fameContacts: [
      {
        id: contactRoommateId,
        drId,
        name: "Iris Vale",
        role: "Closest contact",
        handle: "@iris.notes",
        note: "The person you message when the week needs perspective.",
        linkedCharacterId: roommateId,
      },
    ],
    fameThreads: [
      {
        id: crypto.randomUUID(),
        drId,
        contactId: contactRoommateId,
        title: "Tea after class?",
        preview: "Bring the notebook. I want to hear what actually happened in Alchemy.",
        unread: false,
        updatedAt: `${currentDate}T17:30:00.000Z`,
      },
    ],
    famePosts: [
      {
        id: crypto.randomUUID(),
        drId,
        platform: "Notes",
        caption: "The week finally stopped feeling staged and started feeling true.",
        mood: "Grounded",
        date: currentDate,
        visibility: "Draft only",
      },
    ],
    musicTracks: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Saturn",
        artist: "Sleeping At Last",
        album: "Atlas: Space 1",
        mood: "Soft focus",
        listenedOn: currentDate,
        linkedSceneId: sceneId,
        note: "Quiet gravity for the school-week settling in.",
      },
    ],
  };
}

function buildCityFameStarterKit(drId: string, currentDate: string): DrStarterKit {
  const managerId = crypto.randomUUID();
  const starId = crypto.randomUUID();
  const stylistId = crypto.randomUUID();
  const loftId = crypto.randomUUID();
  const stageId = crypto.randomUUID();
  const collectionId = crypto.randomUUID();
  const sceneId = crypto.randomUUID();
  const contactManagerId = crypto.randomUUID();
  const contactStarId = crypto.randomUUID();

  return {
    characters: [
      {
        id: managerId,
        drId,
        name: "Cam Arden",
        role: "Manager",
        description: "Protective, strategic, and annoyingly right about what will become a headline.",
        relationship: "Protective collaborator",
        aesthetic: "Pressed black shirts, silver watch, airport coffee",
        traits: { kindToCold: 44, emotionalToLogical: 76, confidentToInsecure: 21 },
      },
      {
        id: starId,
        drId,
        name: "Nova Vale",
        role: "Public twin flame",
        description: "Magnetic on stage, impossible to read in interviews, and always one scene away from becoming trouble.",
        relationship: "Public chemistry",
        aesthetic: "Stage glitter, espresso, long leather coats",
        traits: { kindToCold: 59, emotionalToLogical: 46, confidentToInsecure: 33 },
      },
      {
        id: stylistId,
        drId,
        name: "Sera Bloom",
        role: "Stylist",
        description: "The person who turns nerves into silhouette, polish, and something camera-ready.",
        relationship: "Creative ally",
        aesthetic: "Tape measure around the wrist, silk bags, precise humor",
        traits: { kindToCold: 37, emotionalToLogical: 61, confidentToInsecure: 26 },
      },
    ],
    relationships: [
      {
        id: crypto.randomUUID(),
        drId,
        fromCharacterId: managerId,
        toCharacterId: starId,
        type: "ally",
        strength: 63,
        note: "Professional loyalty with low patience for chaos.",
      },
      {
        id: crypto.randomUUID(),
        drId,
        fromCharacterId: starId,
        toCharacterId: stylistId,
        type: "friend",
        strength: 58,
        note: "Their best conversations happen while getting ready to be seen.",
      },
    ],
    locations: [
      {
        id: loftId,
        drId,
        name: "Skyline Loft",
        kind: "home",
        description: "A private apartment with tall windows, floor lamps, and just enough distance from the city noise.",
      },
      {
        id: stageId,
        drId,
        name: "Mercury Stage",
        kind: "event",
        description: "Low haze, warm light, and the exact kind of pressure that makes a scene feel alive.",
      },
      {
        id: crypto.randomUUID(),
        drId,
        name: "Backstage corridor",
        kind: "workspace",
        description: "Mirrors, rolling cases, and small moments that feel bigger than the show.",
        parentId: stageId,
      },
    ],
    diaryEntries: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "I finally believed the stage was mine",
        type: "memory",
        date: currentDate,
        time: "23:40",
        mood: "Electric",
        weather: "Neon reflected in rain",
        body: "The show was loud, but the strongest part was the quiet minute before the lights. It felt like control instead of fear.",
        characterIds: [managerId, starId],
        locationId: stageId,
        favorite: true,
        createdAt: `${currentDate}T23:40:00.000Z`,
      },
    ],
    calendarEvents: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Soundcheck",
        date: currentDate,
        startTime: "16:00",
        endTime: "17:00",
        category: "fame",
        description: "Rehearsal pass before the room fills.",
        characterIds: [managerId, starId],
        locationId: stageId,
      },
      {
        id: crypto.randomUUID(),
        drId,
        title: "Late rooftop debrief",
        date: shiftDate(currentDate, 1),
        startTime: "22:00",
        endTime: "23:00",
        category: "personal",
        description: "The private conversation after the public version ends.",
        characterIds: [starId],
        locationId: loftId,
      },
    ],
    sceneCollections: [
      {
        id: collectionId,
        drId,
        title: "Series: Tour Week",
        kind: "series",
        summary: "Private control and public spectacle moving in parallel.",
        order: 1,
      },
    ],
    scenes: [
      {
        id: sceneId,
        drId,
        collectionId,
        title: "Five minutes before stage",
        mode: "dialogue",
        date: currentDate,
        mood: "Restless",
        locationId: stageId,
        characterIds: [managerId, starId],
        scriptText:
          "CAM: If you want the truth, you already have it.\nNOVA: That is exactly why I asked you.\nCAM: Then stop pacing and let the lights do their job.",
        outcome: "The nerves turn into momentum instead of collapse.",
        notes: "Keep it clipped and controlled.",
        updatedAt: `${currentDate}T15:20:00.000Z`,
      },
    ],
    goals: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Protect the private life without flattening the public one",
        progress: 27,
        linkedSceneIds: [sceneId],
        targetDate: shiftDate(currentDate, 10),
      },
    ],
    wardrobeItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Stage black look",
        vibe: "Stage-ready",
        occasion: "Performance",
        description: "Black silk and structured lines that read cleanly under hot lights.",
        linkedSceneIds: [sceneId],
      },
    ],
    belongingItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Voice memo recorder",
        category: "Tech",
        description: "A private place to store the thoughts that never go into interviews.",
        locationId: loftId,
        linkedSceneIds: [sceneId],
      },
    ],
    walletTransactions: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Show fee",
        date: currentDate,
        amount: 950,
        type: "income",
        category: "Appearance fee",
        note: "Performance night payout.",
      },
      {
        id: crypto.randomUUID(),
        drId,
        title: "Wardrobe tailoring",
        date: shiftDate(currentDate, -1),
        amount: 160,
        type: "expense",
        category: "Wardrobe",
      },
    ],
    timelineMilestones: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Tour voice becomes consistent",
        date: shiftDate(currentDate, 6),
        description: "The public-facing version starts to feel coherent instead of improvised.",
        linkedSceneIds: [sceneId],
        locationId: stageId,
      },
    ],
    fameContacts: [
      {
        id: contactManagerId,
        drId,
        name: "Cam Arden",
        role: "Manager",
        handle: "@cam.on.call",
        note: "Best for reality checks before something becomes public.",
        linkedCharacterId: managerId,
      },
      {
        id: contactStarId,
        drId,
        name: "Nova Vale",
        role: "Public chemistry",
        handle: "@nova.afterdark",
        note: "Every message feels lighter than it really is.",
        linkedCharacterId: starId,
      },
    ],
    fameThreads: [
      {
        id: crypto.randomUUID(),
        drId,
        contactId: contactManagerId,
        title: "Post-show notes",
        preview: "Keep the interview answer short and do not let the rooftop photos set the narrative.",
        unread: true,
        updatedAt: `${currentDate}T23:00:00.000Z`,
      },
      {
        id: crypto.randomUUID(),
        drId,
        contactId: contactStarId,
        title: "After the lights",
        preview: "You only look calm from the audience. That is not the same thing.",
        unread: false,
        updatedAt: `${currentDate}T23:25:00.000Z`,
      },
    ],
    famePosts: [
      {
        id: crypto.randomUUID(),
        drId,
        platform: "Feed",
        caption: "Post-show city glow and a little more control than last week.",
        mood: "Polished",
        date: currentDate,
        visibility: "Public",
      },
    ],
    musicTracks: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Supercut",
        artist: "Lorde",
        album: "Melodrama",
        mood: "Night drive",
        listenedOn: currentDate,
        linkedSceneId: sceneId,
        note: "The restless pre-stage energy.",
      },
    ],
  };
}

function buildStarshipStarterKit(drId: string, currentDate: string): DrStarterKit {
  const pilotId = crypto.randomUUID();
  const engineerId = crypto.randomUUID();
  const captainId = crypto.randomUUID();
  const deckId = crypto.randomUUID();
  const messId = crypto.randomUUID();
  const engineId = crypto.randomUUID();
  const sceneId = crypto.randomUUID();
  const collectionId = crypto.randomUUID();

  return {
    characters: [
      {
        id: pilotId,
        drId,
        name: "Tamsin Vale",
        role: "Pilot",
        description: "Fast-thinking, occasionally reckless, and far gentler in private than their flight logs imply.",
        relationship: "Trusted friend",
        aesthetic: "Flight jacket creases, copper rings, worn star maps",
        traits: { kindToCold: 33, emotionalToLogical: 54, confidentToInsecure: 29 },
      },
      {
        id: engineerId,
        drId,
        name: "Jun Mercer",
        role: "Engineer",
        description: "A calm fixer who trusts systems, small routines, and the people who prove themselves slowly.",
        relationship: "Quiet anchor",
        aesthetic: "Grease on knuckles, folded sleeves, warm machine light",
        traits: { kindToCold: 28, emotionalToLogical: 74, confidentToInsecure: 35 },
      },
      {
        id: captainId,
        drId,
        name: "Captain Sol Anik",
        role: "Captain",
        description: "Measured and impossible to rush, with the kind of authority that changes a room by getting quieter.",
        relationship: "Watchful mentor",
        aesthetic: "Dark uniform, navigation glass, stillness under pressure",
        traits: { kindToCold: 49, emotionalToLogical: 78, confidentToInsecure: 16 },
      },
    ],
    relationships: [
      {
        id: crypto.randomUUID(),
        drId,
        fromCharacterId: pilotId,
        toCharacterId: engineerId,
        type: "ally",
        strength: 81,
        note: "Found-family trust that grows strongest when the ship is under strain.",
      },
    ],
    locations: [
      {
        id: deckId,
        drId,
        name: "Observation Deck",
        kind: "sanctuary",
        description: "A quiet glass-lined space where the ship feels less mechanical and more alive.",
      },
      {
        id: messId,
        drId,
        name: "Mess Hall",
        kind: "home",
        description: "Late meals, soft arguments, and the feeling that the crew is becoming a family.",
      },
      {
        id: engineId,
        drId,
        name: "Engine Bay",
        kind: "workspace",
        description: "Warm metal, amber lights, and the steady hum that keeps everyone moving.",
      },
    ],
    diaryEntries: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "The ship started to feel like home",
        type: "reflection",
        date: currentDate,
        mood: "Soft",
        weather: "Cold stars, warm deck glass",
        body: "I stopped thinking about the route and started noticing the way the ship breathes. That is usually when a world becomes real to me.",
        characterIds: [pilotId, engineerId],
        locationId: deckId,
        favorite: true,
        createdAt: `${currentDate}T22:10:00.000Z`,
      },
    ],
    calendarEvents: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Outer ring watch",
        date: currentDate,
        startTime: "22:00",
        endTime: "23:30",
        category: "travel",
        description: "Observation shift before course correction.",
        characterIds: [captainId],
        locationId: deckId,
      },
    ],
    sceneCollections: [
      {
        id: collectionId,
        drId,
        title: "Arc: Outer Ring Drift",
        kind: "arc",
        summary: "Quiet space scenes where routine and found-family trust deepen.",
        order: 1,
      },
    ],
    scenes: [
      {
        id: sceneId,
        drId,
        collectionId,
        title: "Night watch on the deck",
        mode: "book",
        date: currentDate,
        mood: "Luminous",
        locationId: deckId,
        characterIds: [pilotId, captainId],
        scriptText:
          "The stars did not feel distant tonight. They felt arranged, like someone had finally stopped shaking the sky long enough for it to settle.",
        outcome: "The mission feels more intimate than strategic.",
        notes: "Keep the scale large and the dialogue sparse.",
        updatedAt: `${currentDate}T22:15:00.000Z`,
      },
    ],
    goals: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Make the ship's routine feel fully inhabited",
        progress: 41,
        linkedSceneIds: [sceneId],
        targetDate: shiftDate(currentDate, 8),
      },
    ],
    belongingItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Folded star chart",
        category: "Keepsake",
        description: "The map that makes unfamiliar routes feel personal.",
        locationId: deckId,
        linkedSceneIds: [sceneId],
      },
    ],
    wardrobeItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Watch uniform",
        vibe: "Quiet luxury",
        occasion: "Late-night scene",
        description: "A dark ship uniform softened by small personal details that stop it feeling military.",
        linkedSceneIds: [sceneId],
      },
    ],
    timelineMilestones: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "The crew becomes family",
        date: shiftDate(currentDate, 5),
        description: "The mission stops being abstract and starts feeling shared.",
        linkedSceneIds: [sceneId],
        locationId: messId,
      },
    ],
    musicTracks: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Space Song",
        artist: "Beach House",
        album: "Depression Cherry",
        mood: "Tender static",
        listenedOn: currentDate,
        linkedSceneId: sceneId,
        note: "For the deck at night when the stars feel arranged.",
      },
    ],
  };
}

function buildCozyCampusStarterKit(drId: string, currentDate: string): DrStarterKit {
  const roommateId = crypto.randomUUID();
  const professorId = crypto.randomUUID();
  const crushId = crypto.randomUUID();
  const apartmentId = crypto.randomUUID();
  const studioId = crypto.randomUUID();
  const cafeId = crypto.randomUUID();
  const courseStudioId = crypto.randomUUID();
  const courseHistoryId = crypto.randomUUID();
  const sceneId = crypto.randomUUID();
  const collectionId = crypto.randomUUID();

  return {
    characters: [
      {
        id: roommateId,
        drId,
        name: "Elena Park",
        role: "Roommate",
        description: "Warm, funny, and impossible to stay disconnected around for long.",
        relationship: "Closest friend",
        aesthetic: "Oversized sweaters, sketchbook corners, coffee stains",
        traits: { kindToCold: 18, emotionalToLogical: 43, confidentToInsecure: 38 },
      },
      {
        id: professorId,
        drId,
        name: "Professor Hart",
        role: "Mentor",
        description: "A clear-eyed teacher who wants the work to mean something real.",
        relationship: "Trusted professor",
        aesthetic: "Charcoal blazers, annotated handouts, patient silence",
        traits: { kindToCold: 39, emotionalToLogical: 68, confidentToInsecure: 24 },
      },
      {
        id: crushId,
        drId,
        name: "Noah Quinn",
        role: "Slow-burn crush",
        description: "The person who always seems to end up in the same cafe booth and the same unfinished conversations.",
        relationship: "Soft tension",
        aesthetic: "Half-zipped jackets, camera strap, late bus lights",
        traits: { kindToCold: 47, emotionalToLogical: 52, confidentToInsecure: 41 },
      },
    ],
    relationships: [
      {
        id: crypto.randomUUID(),
        drId,
        fromCharacterId: roommateId,
        toCharacterId: crushId,
        type: "ally",
        strength: 55,
        note: "Roommate support that notices the crush before you admit it.",
      },
    ],
    locations: [
      {
        id: apartmentId,
        drId,
        name: "Studio apartment",
        kind: "home",
        description: "A small apartment with warm lamps, books on the floor, and windows that make rain feel cinematic.",
      },
      {
        id: studioId,
        drId,
        name: "Art studio",
        kind: "workspace",
        description: "Paint, clipped reference photos, and enough quiet to hear your own thoughts again.",
      },
      {
        id: cafeId,
        drId,
        name: "Corner cafe",
        kind: "sanctuary",
        description: "The recurring place where deadlines, crushes, and self-reflection all overlap.",
      },
    ],
    diaryEntries: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "The campus finally felt mine",
        type: "personal",
        date: currentDate,
        time: "19:10",
        mood: "Hopeful",
        weather: "Warm rain after class",
        body: "It stopped feeling like I was borrowing a life. The rooms, people, and little routines started holding together on their own.",
        characterIds: [roommateId],
        locationId: apartmentId,
        favorite: true,
        createdAt: `${currentDate}T19:10:00.000Z`,
      },
    ],
    calendarEvents: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Studio practice block",
        date: currentDate,
        startTime: "10:00",
        endTime: "12:00",
        category: "school",
        description: "Time reserved for building the portfolio piece slowly and well.",
        characterIds: [professorId],
        locationId: studioId,
      },
      {
        id: crypto.randomUUID(),
        drId,
        title: "Cafe reading hour",
        date: shiftDate(currentDate, 1),
        startTime: "18:30",
        endTime: "19:30",
        category: "personal",
        description: "A ritual that makes the week feel softer and more yours.",
        characterIds: [crushId],
        locationId: cafeId,
      },
    ],
    sceneCollections: [
      {
        id: collectionId,
        drId,
        title: "Arc: First Semester Warmth",
        kind: "arc",
        summary: "The stretch where routine, work, and tenderness begin to align.",
        order: 1,
      },
    ],
    scenes: [
      {
        id: sceneId,
        drId,
        collectionId,
        title: "Closing the cafe",
        mode: "book",
        date: shiftDate(currentDate, 1),
        mood: "Tender",
        locationId: cafeId,
        characterIds: [crushId],
        scriptText:
          "By the time the chairs were turned onto the tables, the conversation had become too specific to be casual and too careful to be called honest.",
        outcome: "The tension becomes impossible to dismiss as coincidence.",
        notes: "Keep it quiet and close to the room.",
        updatedAt: `${shiftDate(currentDate, 1)}T19:40:00.000Z`,
      },
    ],
    goals: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Build a rhythm that feels like home",
        progress: 36,
        linkedSceneIds: [sceneId],
        targetDate: shiftDate(currentDate, 14),
      },
    ],
    wardrobeItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Cafe knit look",
        vibe: "Off-duty soft",
        occasion: "Late-night scene",
        description: "Soft layers and worn-in textures that make the whole evening feel less guarded.",
        linkedSceneIds: [sceneId],
      },
    ],
    belongingItems: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Portfolio sketchbook",
        category: "Study",
        description: "The book where assignments and private notes keep bleeding into each other.",
        locationId: studioId,
        linkedSceneIds: [sceneId],
      },
    ],
    schoolCourses: [
      {
        id: courseStudioId,
        drId,
        name: "Studio Practice",
        teacher: "Professor Hart",
        room: "Art studio",
        summary: "Long blocks of focused making and critique.",
      },
      {
        id: courseHistoryId,
        drId,
        name: "Modern Visual History",
        teacher: "Professor Vale",
        room: "Seminar room 2",
        summary: "A slower course that gives shape to the rest of the week.",
      },
    ],
    schoolSessions: [
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseStudioId,
        weekday: "tue",
        startTime: "10:00",
        endTime: "12:00",
      },
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseHistoryId,
        weekday: "thu",
        startTime: "13:00",
        endTime: "14:30",
      },
    ],
    schoolAssignments: [
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseStudioId,
        title: "Portfolio spread revision",
        dueDate: shiftDate(currentDate, 5),
        status: "in-progress",
        note: "Keep only the pieces that still feel true.",
      },
    ],
    schoolYearbookEntries: [
      {
        id: crypto.randomUUID(),
        drId,
        name: "Elena Park",
        title: "Most likely to save everyone with snacks and emotional clarity",
        quote: "You do not need a dramatic life to have a real one.",
        linkedCharacterId: roommateId,
      },
    ],
    schoolReportCards: [
      {
        id: crypto.randomUUID(),
        drId,
        courseId: courseStudioId,
        term: "Autumn term",
        grade: "A",
        note: "Strong personal voice and better confidence in critique.",
      },
    ],
    musicTracks: [
      {
        id: crypto.randomUUID(),
        drId,
        title: "Kyoto",
        artist: "Phoebe Bridgers",
        album: "Punisher",
        mood: "Afterglow",
        listenedOn: currentDate,
        linkedSceneId: sceneId,
        note: "The slightly wistful campus feeling.",
      },
    ],
  };
}

export const drStarterTemplates: DrStarterTemplate[] = [
  {
    id: "wizard-school",
    name: "Wizard School",
    shortLabel: "School fantasy",
    description: "A structured school-life DR with classes, rituals, rivalries, and a calm emotional center.",
    focus: "Best when you want calendar, script, school, and scenes to all matter together.",
    note: "Template",
    quote: "Routine becomes magic when memory and time agree.",
    coverLabel: "Velvet green, candlelight, old paper",
    defaultDate: "2026-09-14",
    palette: {
      background: "#f4efe3",
      surface: "#f7f1e8",
      accent: "#5c7457",
      highlight: "#b58b56",
    },
    modules: defaultDrModules,
    selfTraits: { kindToCold: 34, emotionalToLogical: 58, confidentToInsecure: 41 },
    scriptSections: [
      {
        title: "Identity",
        summary: "Who you are at school and what kind of presence you bring into rooms that matter.",
        bullets: ["Year or role", "What people notice first", "What feels naturally true here"],
      },
      {
        title: "Rules & Physics",
        summary: "The quiet laws that make the world feel magical without feeling chaotic.",
        bullets: ["How time behaves", "What magic can and cannot do", "What always stays safe"],
      },
      {
        title: "Routine",
        summary: "The weekly structure that makes the world feel lived-in instead of cinematic only.",
        bullets: ["Class rhythm", "Morning and evening pattern", "What anchors the week"],
      },
      {
        title: "Relationships",
        summary: "The emotional rules under the school surface: who pulls close, who resists, who protects.",
        bullets: ["Closest friend", "Main tension", "What intimacy looks like here"],
      },
      {
        title: "Safety",
        summary: "The stable boundaries that protect the DR and keep it deterministic.",
        bullets: ["Return cue", "Memory stability", "What always keeps the world safe"],
      },
    ],
    buildStarterKit: buildWizardSchoolStarterKit,
  },
  {
    id: "city-fame",
    name: "City Fame",
    shortLabel: "Public/private",
    description: "A polished fame-forward DR with stage life, private debriefs, money movement, and curated social surfaces.",
    focus: "Best when you want Phone, Music, Wallet, Calendar, and Scenes to feel tightly connected.",
    note: "Template",
    quote: "Public light means more when the private room still exists.",
    coverLabel: "Bronze neon, black silk, skyline haze",
    defaultDate: "2026-06-18",
    palette: {
      background: "#f3ebe3",
      surface: "#faf4ee",
      accent: "#8a5f44",
      highlight: "#e0b87f",
    },
    modules: ["script", "diary", "calendar", "characters", "relationships", "scenes", "locations", "goals", "wardrobe", "wallet", "belongings", "fame", "music"],
    selfTraits: { kindToCold: 57, emotionalToLogical: 63, confidentToInsecure: 48 },
    scriptSections: [
      {
        title: "Identity",
        summary: "Who you are in public and what stays protected off-camera.",
        bullets: ["Public persona", "Private truth", "What you refuse to perform"],
      },
      {
        title: "Career Logic",
        summary: "The shape of work, appearances, and what counts as success in this reality.",
        bullets: ["Current era", "Main pressure point", "What the schedule revolves around"],
      },
      {
        title: "Relationships",
        summary: "The personal dynamics that keep the public narrative emotionally charged.",
        bullets: ["Who knows the real version", "Who complicates the public version", "What intimacy costs here"],
      },
      {
        title: "Safety",
        summary: "The boundaries that stop fame from flattening the DR into stress.",
        bullets: ["Who controls access", "What remains private", "How you recover after exposure"],
      },
    ],
    buildStarterKit: buildCityFameStarterKit,
  },
  {
    id: "starship-drift",
    name: "Starship Drift",
    shortLabel: "Found-family sci-fi",
    description: "A slow sci-fi DR with ship routines, emotional quiet, and a world that grows through scene texture.",
    focus: "Best when you want Scenes, Locations, Diary, Belongings, and Music to carry most of the feeling.",
    note: "Template",
    quote: "Distance becomes intimate when the ship starts to feel alive.",
    coverLabel: "Clay orange, midnight blue, soft chrome",
    defaultDate: "2026-03-28",
    palette: {
      background: "#f1ece4",
      surface: "#fbf6ef",
      accent: "#587083",
      highlight: "#d48c4f",
    },
    modules: ["script", "diary", "calendar", "characters", "relationships", "scenes", "locations", "goals", "wardrobe", "belongings", "music"],
    selfTraits: { kindToCold: 46, emotionalToLogical: 67, confidentToInsecure: 39 },
    scriptSections: [
      {
        title: "Identity",
        summary: "Who you are on the ship and what role you hold when routine becomes pressure.",
        bullets: ["Crew role", "What you are trusted with", "What still feels unresolved"],
      },
      {
        title: "Ship Logic",
        summary: "The physical and emotional rules that govern the vessel and the life inside it.",
        bullets: ["What the ship requires daily", "How distance affects people", "What always keeps the crew safe"],
      },
      {
        title: "Found Family",
        summary: "The emotional center of the DR and how trust is built slowly in closed quarters.",
        bullets: ["Who anchors you", "Who challenges you", "How the crew becomes home"],
      },
      {
        title: "Time",
        summary: "How missions, watches, and quiet weeks should feel over time.",
        bullets: ["Daily rhythm", "What counts as a turning point", "How long stretches should feel"],
      },
    ],
    buildStarterKit: buildStarshipStarterKit,
  },
  {
    id: "cozy-campus",
    name: "Cozy Campus",
    shortLabel: "Soft daily life",
    description: "A warm, grounded DR built around study, routines, relationships, and the feeling of quietly becoming at home.",
    focus: "Best when you want Diary, Calendar, School, and slow-burn Scenes to work together.",
    note: "Template",
    quote: "A small life can still feel completely real.",
    coverLabel: "Dusty rose, rain on windows, cafe light",
    defaultDate: "2026-10-04",
    palette: {
      background: "#f5eee8",
      surface: "#fff7f1",
      accent: "#9a6d63",
      highlight: "#d7b289",
    },
    modules: ["script", "diary", "calendar", "characters", "relationships", "family", "scenes", "locations", "goals", "school", "wardrobe", "belongings", "music"],
    selfTraits: { kindToCold: 29, emotionalToLogical: 47, confidentToInsecure: 52 },
    scriptSections: [
      {
        title: "Identity",
        summary: "Who you are in this quieter daily-life world and what kind of softness you are allowed to have.",
        bullets: ["What you study or do", "What steadies you", "What still feels in progress"],
      },
      {
        title: "Routine",
        summary: "The small repeating structures that make this DR feel believable and easy to return to.",
        bullets: ["Study rhythm", "Favorite places", "What the week always returns to"],
      },
      {
        title: "Relationships",
        summary: "The people and dynamics that make the world feel emotionally inhabited.",
        bullets: ["Closest person", "Slow-burn tension", "How comfort looks here"],
      },
      {
        title: "Home Base",
        summary: "The room, city corners, and personal details that make the DR feel like yours.",
        bullets: ["Where you sleep", "Where you think", "What object always appears"],
      },
    ],
    buildStarterKit: buildCozyCampusStarterKit,
  },
];

export function getDrStarterTemplate(templateId?: string | null) {
  if (!templateId) {
    return undefined;
  }

  return drStarterTemplates.find((template) => template.id === templateId);
}
