import type { SQLiteDatabase } from 'expo-sqlite';

import seedParte1 from '../seed/urbania_fit_seed_parte1.json';
import seedParte2 from '../seed/urbania_fit_seed_parte2.json';
import seedParte3 from '../seed/urbania_fit_seed_parte3.json';
import seedParte4 from '../seed/urbania_fit_seed_parte4.json';
import seedParte5 from '../seed/urbania_fit_seed_parte5.json';
import seedParte6 from '../seed/urbania_fit_seed_parte6.json';
import seedParte7 from '../seed/urbania_fit_seed_parte7.json';
import demoContent from '../seed/demoContent.json';
import type { SeedPart } from '../seed/types';
import { getDb } from './client';

/** Partes del seed embebidas, en orden. Catálogo completo: parte 1 (taxonomía + muestra) + 2-6 (ejercicios) + 7 (routine_templates). */
const SEED_PARTS: SeedPart[] = [
  seedParte1 as SeedPart,
  seedParte2 as SeedPart,
  seedParte3 as SeedPart,
  seedParte4 as SeedPart,
  seedParte5 as SeedPart,
  seedParte6 as SeedPart,
  seedParte7 as SeedPart,
];

/** Súbelo cada vez que cambie el contenido de SEED_PARTS para forzar recarga. */
const SEED_VERSION = '4';
const SEED_VERSION_KEY = 'seed_version';

const CATALOG_TABLES_IN_DELETE_ORDER = [
  'slot_substitutions',
  'routine_slots',
  'routine_blocks',
  'routine_days',
  'routine_warmup_steps',
  'routine_templates',
  'periodization',
  'exercises',
  'movement_patterns',
  'muscle_groups',
  'equipment_types',
  'training_types',
];

async function getSeedVersion(db: SQLiteDatabase): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_meta WHERE key = ?',
    [SEED_VERSION_KEY]
  );
  return row?.value ?? null;
}

async function clearCatalog(db: SQLiteDatabase): Promise<void> {
  for (const table of CATALOG_TABLES_IN_DELETE_ORDER) {
    await db.runAsync(`DELETE FROM ${table}`);
  }
}

async function insertSeedPart(db: SQLiteDatabase, part: SeedPart): Promise<void> {
  for (const t of part.training_types ?? []) {
    await db.runAsync(
      `INSERT INTO training_types (id, name, parent_id, has_levels, has_periodization, days_options, content_pending)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        t.id,
        t.name,
        t.parent_id,
        t.has_levels ? 1 : 0,
        t.has_periodization ? 1 : 0,
        JSON.stringify(t.days_options),
        t.content_pending ? 1 : 0,
      ]
    );
  }

  for (const e of part.equipment_types ?? []) {
    await db.runAsync(
      `INSERT INTO equipment_types (id, name, category, status, equivalent_equipment_ids)
       VALUES (?, ?, ?, ?, ?)`,
      [e.id, e.name, e.category, e.status, JSON.stringify(e.equivalent_equipment_ids)]
    );
  }

  for (const m of part.muscle_groups ?? []) {
    await db.runAsync(`INSERT INTO muscle_groups (id, name) VALUES (?, ?)`, [m.id, m.name]);
  }

  for (const p of part.movement_patterns ?? []) {
    await db.runAsync(
      `INSERT INTO movement_patterns (id, name, description) VALUES (?, ?, ?)`,
      [p.id, p.name, p.description]
    );
  }

  for (const ex of part.exercises ?? []) {
    await db.runAsync(
      `INSERT INTO exercises (
         id, name, movement_pattern_id, primary_muscle_group_id, synergist_muscle_ids,
         equipment_type_id, complexity, progression_group_id, progression_order,
         instructions, common_errors, video_placeholder, is_draft
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        ex.id,
        ex.name,
        ex.movement_pattern_id,
        ex.primary_muscle_group_id,
        JSON.stringify(ex.synergist_muscle_ids ?? []),
        ex.equipment_type_id,
        ex.complexity,
        ex.progression_group_id,
        ex.progression_order,
        ex.instructions,
        ex.common_errors,
        ex.video_placeholder,
      ]
    );
  }

  for (const pz of part.periodization ?? []) {
    await db.runAsync(
      `INSERT INTO periodization (
         training_type_id, level, week, focus, sets, reps, focus_load, tempo, rest_seconds, provisional
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pz.training_type_id,
        pz.level,
        pz.week,
        pz.focus,
        pz.sets,
        pz.reps,
        pz.focus_load,
        pz.tempo,
        pz.rest_seconds,
        pz.provisional ? 1 : 0,
      ]
    );
  }

  for (const tpl of part.routine_templates ?? []) {
    await db.runAsync(
      `INSERT INTO routine_templates (id, training_type_id, days_per_week, level, status)
       VALUES (?, ?, ?, ?, ?)`,
      [tpl.id, tpl.training_type_id, tpl.days_per_week, tpl.level, tpl._status ? 'draft' : 'draft']
    );

    for (const step of tpl.warmup ?? []) {
      await db.runAsync(
        `INSERT INTO routine_warmup_steps (template_id, step_order, description, duration_or_reps)
         VALUES (?, ?, ?, ?)`,
        [tpl.id, step.order, step.description, step.duration_or_reps]
      );
    }

    for (const day of tpl.days ?? []) {
      const dayId = `${tpl.id}_d${day.day_number}`;
      await db.runAsync(
        `INSERT INTO routine_days (id, template_id, day_number, name) VALUES (?, ?, ?, ?)`,
        [dayId, tpl.id, day.day_number, day.name]
      );

      for (let blockIndex = 0; blockIndex < (day.blocks ?? []).length; blockIndex++) {
        const block = day.blocks[blockIndex];
        const blockId = `${dayId}_b${blockIndex}_${block.muscle_group_id}`;
        await db.runAsync(
          `INSERT INTO routine_blocks (id, day_id, block_order, muscle_group_id) VALUES (?, ?, ?, ?)`,
          [blockId, dayId, blockIndex, block.muscle_group_id]
        );

        for (const slot of block.slots ?? []) {
          const slotId = `${blockId}_s${slot.order}`;
          await db.runAsync(
            `INSERT INTO routine_slots (
               id, block_id, slot_order, movement_pattern_id, default_exercise_id,
               complement_exercise_id, set_type
             ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              slotId,
              blockId,
              slot.order,
              slot.movement_pattern_id,
              slot.default_exercise_id,
              slot.complement_exercise_id,
              slot.set_type,
            ]
          );

          for (let i = 0; i < (slot.substitution_ids ?? []).length; i++) {
            await db.runAsync(
              `INSERT INTO slot_substitutions (slot_id, exercise_id, priority) VALUES (?, ?, ?)`,
              [slotId, slot.substitution_ids[i], i + 1]
            );
          }
        }
      }
    }
  }
}

/**
 * Carga el catálogo (seed) en SQLite si la versión embebida cambió desde la
 * última carga. Idempotente: en cada cambio de versión limpia y reinserta
 * todo el catálogo completo (las tablas de usuario nunca se tocan).
 */
export async function ensureSeedLoaded(): Promise<void> {
  const db = await getDb();
  const loadedVersion = await getSeedVersion(db);

  if (loadedVersion === SEED_VERSION) return;

  await db.withTransactionAsync(async () => {
    await clearCatalog(db);
    for (const part of SEED_PARTS) {
      await insertSeedPart(db, part);
    }
    await db.runAsync(
      `INSERT INTO app_meta (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [SEED_VERSION_KEY, SEED_VERSION]
    );
  });
}

const DEMO_CONTENT_VERSION = '1';
const DEMO_CONTENT_VERSION_KEY = 'demo_content_version';
const DEMO_TABLES_IN_DELETE_ORDER = [
  'community_comments',
  'community_posts',
  'challenges',
  'meals',
  'workout_videos',
  'articles',
];

/** Contenido demo (nutrición, comunidad, videos, artículos, retos): editable, is_demo=true, independiente del catálogo del entrenador. */
export async function ensureDemoContentLoaded(): Promise<void> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM app_meta WHERE key = ?', [
    DEMO_CONTENT_VERSION_KEY,
  ]);
  if (row?.value === DEMO_CONTENT_VERSION) return;

  await db.withTransactionAsync(async () => {
    for (const table of DEMO_TABLES_IN_DELETE_ORDER) {
      await db.runAsync(`DELETE FROM ${table}`);
    }

    for (const a of demoContent.articles) {
      await db.runAsync(
        `INSERT INTO articles (id, title, category, body, image_key, read_minutes, is_demo) VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [a.id, a.title, a.category, a.body, a.image_key, a.read_minutes]
      );
    }
    for (const v of demoContent.workout_videos) {
      await db.runAsync(
        `INSERT INTO workout_videos (id, title, category, video_key, duration_seconds, image_key, is_demo) VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [v.id, v.title, v.category, v.video_key, v.duration_seconds, v.image_key]
      );
    }
    for (const m of demoContent.meals) {
      await db.runAsync(
        `INSERT INTO meals (id, meal_type, title, description, kcal, image_key, is_demo) VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [m.id, m.meal_type, m.title, m.description, m.kcal, m.image_key]
      );
    }
    for (const p of demoContent.community_posts) {
      await db.runAsync(
        `INSERT INTO community_posts (id, author_name, avatar_key, body, created_at, likes, is_demo) VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [p.id, p.author_name, p.avatar_key, p.body, p.created_at, p.likes]
      );
    }
    for (const c of demoContent.community_comments) {
      await db.runAsync(
        `INSERT INTO community_comments (id, post_id, author_name, body, created_at) VALUES (?, ?, ?, ?, ?)`,
        [c.id, c.post_id, c.author_name, c.body, c.created_at]
      );
    }
    for (const c of demoContent.challenges) {
      await db.runAsync(
        `INSERT INTO challenges (id, title, description, image_key, starts_at, ends_at, is_weekly, is_demo) VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
        [c.id, c.title, c.description, c.image_key, c.starts_at, c.ends_at, c.is_weekly ? 1 : 0]
      );
    }

    await db.runAsync(
      `INSERT INTO app_meta (key, value) VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      [DEMO_CONTENT_VERSION_KEY, DEMO_CONTENT_VERSION]
    );
  });
}
