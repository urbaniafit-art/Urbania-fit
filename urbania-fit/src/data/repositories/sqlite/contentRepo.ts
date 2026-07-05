import { getDb } from '@/data/db/client';
import { ensureDemoContentLoaded } from '@/data/db/seedLoader';
import type {
  Article,
  Challenge,
  CommunityComment,
  CommunityPost,
  IContentRepo,
  Meal,
  WorkoutVideo,
} from '@/data/repositories/interfaces';

interface ArticleRow {
  id: string;
  title: string;
  category: string;
  body: string;
  image_key: string | null;
  read_minutes: number;
}

interface VideoRow {
  id: string;
  title: string;
  category: string;
  video_key: string | null;
  duration_seconds: number;
  image_key: string | null;
}

interface MealRow {
  id: string;
  meal_type: Meal['mealType'];
  title: string;
  description: string;
  kcal: number;
  image_key: string | null;
}

interface CommunityPostRow {
  id: string;
  author_name: string;
  avatar_key: string | null;
  body: string;
  created_at: string;
  likes: number;
}

interface CommunityCommentRow {
  id: string;
  post_id: string;
  author_name: string;
  body: string;
  created_at: string;
}

interface ChallengeRow {
  id: string;
  title: string;
  description: string;
  image_key: string | null;
  starts_at: string;
  ends_at: string;
  is_weekly: number;
}

function mapArticle(r: ArticleRow): Article {
  return { id: r.id, title: r.title, category: r.category, body: r.body, imageKey: r.image_key, readMinutes: r.read_minutes };
}

function mapVideo(r: VideoRow): WorkoutVideo {
  return {
    id: r.id,
    title: r.title,
    category: r.category,
    videoKey: r.video_key,
    durationSeconds: r.duration_seconds,
    imageKey: r.image_key,
  };
}

function mapMeal(r: MealRow): Meal {
  return { id: r.id, mealType: r.meal_type, title: r.title, description: r.description, kcal: r.kcal, imageKey: r.image_key };
}

function mapChallenge(r: ChallengeRow): Challenge {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    imageKey: r.image_key,
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    isWeekly: r.is_weekly === 1,
  };
}

export const sqliteContentRepo: IContentRepo = {
  async listArticles(): Promise<Article[]> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const rows = await db.getAllAsync<ArticleRow>('SELECT * FROM articles ORDER BY title');
    return rows.map(mapArticle);
  },

  async getArticleById(id: string): Promise<Article | null> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const row = await db.getFirstAsync<ArticleRow>('SELECT * FROM articles WHERE id = ?', [id]);
    return row ? mapArticle(row) : null;
  },

  async listVideos(): Promise<WorkoutVideo[]> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const rows = await db.getAllAsync<VideoRow>('SELECT * FROM workout_videos ORDER BY title');
    return rows.map(mapVideo);
  },

  async getVideoById(id: string): Promise<WorkoutVideo | null> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const row = await db.getFirstAsync<VideoRow>('SELECT * FROM workout_videos WHERE id = ?', [id]);
    return row ? mapVideo(row) : null;
  },

  async listMeals(mealType): Promise<Meal[]> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const rows = mealType
      ? await db.getAllAsync<MealRow>('SELECT * FROM meals WHERE meal_type = ? ORDER BY title', [mealType])
      : await db.getAllAsync<MealRow>('SELECT * FROM meals ORDER BY meal_type, title');
    return rows.map(mapMeal);
  },

  async getMealById(id: string): Promise<Meal | null> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const row = await db.getFirstAsync<MealRow>('SELECT * FROM meals WHERE id = ?', [id]);
    return row ? mapMeal(row) : null;
  },

  async listCommunityPosts(): Promise<CommunityPost[]> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const rows = await db.getAllAsync<CommunityPostRow>('SELECT * FROM community_posts ORDER BY created_at DESC');
    return rows.map((r) => ({
      id: r.id,
      authorName: r.author_name,
      avatarKey: r.avatar_key,
      body: r.body,
      createdAt: r.created_at,
      likes: r.likes,
    }));
  },

  async listCommunityComments(postId: string): Promise<CommunityComment[]> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const rows = await db.getAllAsync<CommunityCommentRow>(
      'SELECT * FROM community_comments WHERE post_id = ? ORDER BY created_at ASC',
      [postId]
    );
    return rows.map((r) => ({ id: r.id, postId: r.post_id, authorName: r.author_name, body: r.body, createdAt: r.created_at }));
  },

  async listChallenges(): Promise<Challenge[]> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const rows = await db.getAllAsync<ChallengeRow>('SELECT * FROM challenges ORDER BY starts_at DESC');
    return rows.map(mapChallenge);
  },

  async getChallengeById(id: string): Promise<Challenge | null> {
    await ensureDemoContentLoaded();
    const db = await getDb();
    const row = await db.getFirstAsync<ChallengeRow>('SELECT * FROM challenges WHERE id = ?', [id]);
    return row ? mapChallenge(row) : null;
  },
};
