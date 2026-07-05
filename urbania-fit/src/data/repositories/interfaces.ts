import type {
  Catalog,
  CycleState,
  Exercise,
  SessionPlan,
  SessionStatus,
  TrainingType,
} from '@/engine/types';

/**
 * Contratos de repositorio. La UI y el engine solo dependen de estas
 * interfaces — nunca de SQLite ni (a futuro) de Supabase directamente.
 * `src/data/repositories/index.ts` decide qué implementación entregar.
 */

export interface ICatalogRepo {
  /** Carga todo el catálogo (seed) a memoria; el engine trabaja sobre este objeto. */
  loadCatalog(): Promise<Catalog>;
  getExerciseById(id: string): Promise<Exercise | null>;
  getTrainingTypeById(id: string): Promise<TrainingType | null>;
  listTrainingTypes(): Promise<TrainingType[]>;
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  gender: 'femenino' | 'masculino' | null;
  age: number | null;
  weightKg: number | null;
  heightCm: number | null;
  goal: string | null;
  activityLevel: string | null;
  trainingTypeId: string | null;
  daysPerWeek: number | null;
  level: number | null;
  injuriesNotes: string;
  disclaimerAcceptedAt: string | null;
  avatarKey: string | null;
  setupCompletedAt: string | null;
  updatedAt: string;
}

export interface IUserRepo {
  createUser(input: { email: string; passwordHash: string; name: string }): Promise<UserRecord>;
  getUserByEmail(email: string): Promise<UserRecord | null>;
  getUserById(id: string): Promise<UserRecord | null>;
  updateName(userId: string, name: string): Promise<void>;
  getPasswordHash(userId: string): Promise<string | null>;
  updatePasswordHash(userId: string, passwordHash: string): Promise<void>;
  getProfile(userId: string): Promise<UserProfile | null>;
  upsertProfile(profile: UserProfile): Promise<void>;
  setEquipment(userId: string, equipmentTypeIds: string[]): Promise<void>;
  getEquipment(userId: string): Promise<string[]>;
}

export interface ICycleRepo {
  getCycleState(userId: string): Promise<CycleState | null>;
  saveCycleState(state: CycleState): Promise<void>;
  getSlotFavorite(userId: string, slotId: string): Promise<string | null>;
  setSlotFavorite(userId: string, slotId: string, exerciseId: string): Promise<void>;
  getVariantSelection(userId: string, progressionGroupId: string): Promise<string | null>;
  setVariantSelection(userId: string, progressionGroupId: string, exerciseId: string): Promise<void>;
  /** true si ya se le mostró esta sugerencia de nivel (dedupe, no repetir hasta que cambie de nivel). */
  hasLevelSuggestionBeenShown(userId: string, triggerKind: 'felt_easy' | 'three_months'): Promise<boolean>;
  recordLevelSuggestion(userId: string, triggerKind: 'felt_easy' | 'three_months', suggestedAt: string): Promise<void>;
  /** Limpia las sugerencias registradas (llamar al subir de nivel o reiniciar ciclo) para que puedan volver a ofrecerse en el nuevo nivel. */
  clearLevelSuggestions(userId: string): Promise<void>;
}

export interface ISessionRepo {
  createSession(input: {
    userId: string;
    plan: SessionPlan;
  }): Promise<string>;
  /** Persiste el plan actualizado (tras SUBSTITUTE_FOR_SESSION/SKIP_EXERCISE) para que la recuperación tras cerrar la app no pierda esos cambios. */
  updateSessionPlanSnapshot(sessionId: string, plan: SessionPlan): Promise<void>;
  completeSession(
    sessionId: string,
    input: { durationSeconds: number; feltEasy: boolean; notes?: string }
  ): Promise<void>;
  abandonSession(sessionId: string): Promise<void>;
  recordSet(input: {
    sessionId: string;
    itemOrder: number;
    setNumber: number;
    repsDone: number | null;
    weightKg: number | null;
    restTakenSeconds: number | null;
  }): Promise<void>;
  getInProgressSession(userId: string): Promise<{ id: string; plan: SessionPlan } | null>;
  listHistory(userId: string, limit?: number): Promise<
    Array<{
      id: string;
      templateId: string;
      dayNumber: number;
      focus: string;
      startedAt: string;
      completedAt: string | null;
      status: SessionStatus;
      durationSeconds: number | null;
    }>
  >;
}

export interface IFavoritesRepo {
  isFavorite(userId: string, contentType: 'workout' | 'video' | 'article', contentId: string): Promise<boolean>;
  toggleFavorite(userId: string, contentType: 'workout' | 'video' | 'article', contentId: string): Promise<boolean>;
  listFavorites(userId: string, contentType: 'workout' | 'video' | 'article'): Promise<string[]>;
}

export interface Article {
  id: string;
  title: string;
  category: string;
  body: string;
  imageKey: string | null;
  readMinutes: number;
}

export interface WorkoutVideo {
  id: string;
  title: string;
  category: string;
  videoKey: string | null;
  durationSeconds: number;
  imageKey: string | null;
}

export interface Meal {
  id: string;
  mealType: 'breakfast' | 'lunch' | 'dinner';
  title: string;
  description: string;
  kcal: number;
  imageKey: string | null;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  avatarKey: string | null;
  body: string;
  createdAt: string;
  likes: number;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  imageKey: string | null;
  startsAt: string;
  endsAt: string;
  isWeekly: boolean;
}

export interface CommunityComment {
  id: string;
  postId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface IContentRepo {
  listArticles(): Promise<Article[]>;
  getArticleById(id: string): Promise<Article | null>;
  listVideos(): Promise<WorkoutVideo[]>;
  getVideoById(id: string): Promise<WorkoutVideo | null>;
  listMeals(mealType?: 'breakfast' | 'lunch' | 'dinner'): Promise<Meal[]>;
  getMealById(id: string): Promise<Meal | null>;
  listCommunityPosts(): Promise<CommunityPost[]>;
  listCommunityComments(postId: string): Promise<CommunityComment[]>;
  listChallenges(): Promise<Challenge[]>;
  getChallengeById(id: string): Promise<Challenge | null>;
}

export interface CustomRoutineItem {
  id: string;
  exerciseId: string;
  order: number;
  sets: number;
  reps: string;
}

export interface CustomRoutine {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  items: CustomRoutineItem[];
}

export interface ICustomRoutineRepo {
  list(userId: string): Promise<CustomRoutine[]>;
  create(
    userId: string,
    name: string,
    items: Array<{ exerciseId: string; sets: number; reps: string }>
  ): Promise<string>;
  remove(routineId: string): Promise<void>;
}

export interface AppNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface NotificationPrefs {
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
}

export interface INotificationsRepo {
  list(userId: string): Promise<AppNotification[]>;
  markRead(id: string): Promise<void>;
  markAllRead(userId: string): Promise<void>;
  unreadCount(userId: string): Promise<number>;
  create(input: { userId: string; type: string; title: string; body: string }): Promise<string>;
  getReminderPrefs(userId: string): Promise<NotificationPrefs>;
  setReminderPrefs(userId: string, prefs: NotificationPrefs): Promise<void>;
}

export interface Repositories {
  catalog: ICatalogRepo;
  user: IUserRepo;
  cycle: ICycleRepo;
  session: ISessionRepo;
  favorites: IFavoritesRepo;
  content: IContentRepo;
  customRoutines: ICustomRoutineRepo;
  notifications: INotificationsRepo;
}
