export interface Migration {
  version: number;
  name: string;
  sql: string;
}

/**
 * Migraciones versionadas. Se aplican en orden ascendente contra
 * `PRAGMA user_version`. Nunca editar una migración ya lanzada: agregar una
 * nueva con el siguiente número de versión.
 */
export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    sql: `
-- ===================== Catálogo (seed, solo lectura) =====================
CREATE TABLE training_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  parent_id TEXT NULL REFERENCES training_types(id),
  has_levels INTEGER NOT NULL DEFAULT 0,
  has_periodization INTEGER NOT NULL DEFAULT 0,
  days_options TEXT NOT NULL, -- JSON int[]
  content_pending INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE equipment_types (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('general','maquina')),
  status TEXT NOT NULL CHECK (status IN ('principal','opcional')),
  equivalent_equipment_ids TEXT NOT NULL DEFAULT '[]' -- JSON string[]
);

CREATE TABLE muscle_groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL
);

CREATE TABLE movement_patterns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT ''
);

CREATE TABLE exercises (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  movement_pattern_id TEXT NOT NULL REFERENCES movement_patterns(id),
  primary_muscle_group_id TEXT NOT NULL REFERENCES muscle_groups(id),
  synergist_muscle_ids TEXT NOT NULL DEFAULT '[]', -- JSON string[]
  equipment_type_id TEXT NOT NULL REFERENCES equipment_types(id),
  complexity TEXT NOT NULL CHECK (complexity IN ('baja','media','alta','muy_alta')),
  progression_group_id TEXT NULL,
  progression_order INTEGER NULL,
  instructions TEXT NOT NULL DEFAULT '',
  common_errors TEXT NOT NULL DEFAULT '',
  video_placeholder TEXT NOT NULL DEFAULT '',
  image_key TEXT NULL,
  video_key TEXT NULL,
  is_draft INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX idx_exercises_pattern_muscle ON exercises(movement_pattern_id, primary_muscle_group_id);
CREATE INDEX idx_exercises_progression_group ON exercises(progression_group_id);

CREATE TABLE periodization (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  training_type_id TEXT NOT NULL REFERENCES training_types(id),
  level INTEGER NULL,
  week INTEGER NULL,
  focus TEXT NOT NULL,
  sets TEXT NOT NULL,
  reps TEXT NOT NULL,
  focus_load TEXT NOT NULL DEFAULT '',
  tempo TEXT NOT NULL DEFAULT '',
  rest_seconds TEXT NOT NULL,
  provisional INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_periodization_lookup ON periodization(training_type_id, level, week);

CREATE TABLE routine_templates (
  id TEXT PRIMARY KEY,
  training_type_id TEXT NOT NULL REFERENCES training_types(id),
  days_per_week INTEGER NOT NULL,
  level INTEGER NULL,
  status TEXT NOT NULL DEFAULT 'draft'
);
CREATE INDEX idx_routine_templates_lookup ON routine_templates(training_type_id, days_per_week, level);

CREATE TABLE routine_warmup_steps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  template_id TEXT NOT NULL REFERENCES routine_templates(id),
  step_order INTEGER NOT NULL,
  description TEXT NOT NULL,
  duration_or_reps TEXT NOT NULL
);
CREATE INDEX idx_warmup_template ON routine_warmup_steps(template_id);

CREATE TABLE routine_days (
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES routine_templates(id),
  day_number INTEGER NOT NULL,
  name TEXT NOT NULL
);
CREATE INDEX idx_routine_days_template ON routine_days(template_id);

CREATE TABLE routine_blocks (
  id TEXT PRIMARY KEY,
  day_id TEXT NOT NULL REFERENCES routine_days(id),
  block_order INTEGER NOT NULL,
  muscle_group_id TEXT NOT NULL REFERENCES muscle_groups(id)
);
CREATE INDEX idx_routine_blocks_day ON routine_blocks(day_id);

CREATE TABLE routine_slots (
  id TEXT PRIMARY KEY,
  block_id TEXT NOT NULL REFERENCES routine_blocks(id),
  slot_order INTEGER NOT NULL,
  movement_pattern_id TEXT NOT NULL REFERENCES movement_patterns(id),
  default_exercise_id TEXT NOT NULL REFERENCES exercises(id),
  complement_exercise_id TEXT NULL REFERENCES exercises(id),
  set_type TEXT NOT NULL CHECK (set_type IN ('simple','bi_serie','super_serie'))
);
CREATE INDEX idx_routine_slots_block ON routine_slots(block_id);

CREATE TABLE slot_substitutions (
  slot_id TEXT NOT NULL REFERENCES routine_slots(id),
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  priority INTEGER NOT NULL,
  PRIMARY KEY (slot_id, exercise_id)
);
CREATE INDEX idx_slot_substitutions_slot ON slot_substitutions(slot_id, priority);

-- ===================== Usuario y estado =====================
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE TABLE user_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  gender TEXT NULL CHECK (gender IN ('femenino','masculino')),
  age INTEGER NULL,
  weight_kg REAL NULL,
  height_cm REAL NULL,
  goal TEXT NULL,
  activity_level TEXT NULL,
  training_type_id TEXT NULL REFERENCES training_types(id),
  days_per_week INTEGER NULL,
  level INTEGER NULL,
  injuries_notes TEXT NOT NULL DEFAULT '',
  disclaimer_accepted_at TEXT NULL,
  avatar_key TEXT NULL,
  setup_completed_at TEXT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE user_equipment (
  user_id TEXT NOT NULL REFERENCES users(id),
  equipment_type_id TEXT NOT NULL REFERENCES equipment_types(id),
  PRIMARY KEY (user_id, equipment_type_id)
);

CREATE TABLE user_cycle_state (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  routine_template_id TEXT NOT NULL REFERENCES routine_templates(id),
  cycle_start_date TEXT NOT NULL,
  current_week INTEGER NULL,
  week_start_date TEXT NOT NULL,
  last_workout_date TEXT NULL,
  level_started_at TEXT NOT NULL,
  completed_days_this_week TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE user_slot_favorites (
  user_id TEXT NOT NULL REFERENCES users(id),
  slot_id TEXT NOT NULL REFERENCES routine_slots(id),
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  PRIMARY KEY (user_id, slot_id)
);

CREATE TABLE user_variant_selections (
  user_id TEXT NOT NULL REFERENCES users(id),
  progression_group_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  PRIMARY KEY (user_id, progression_group_id)
);

CREATE TABLE level_suggestion_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL REFERENCES users(id),
  trigger_kind TEXT NOT NULL CHECK (trigger_kind IN ('felt_easy','three_months')),
  suggested_at TEXT NOT NULL,
  decision TEXT NOT NULL DEFAULT 'pending' CHECK (decision IN ('accepted','kept','pending'))
);

-- ===================== Sesiones y logs =====================
CREATE TABLE workout_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  template_id TEXT NOT NULL REFERENCES routine_templates(id),
  day_number INTEGER NOT NULL,
  week_in_cycle INTEGER NULL,
  focus TEXT NOT NULL DEFAULT '',
  started_at TEXT NOT NULL,
  completed_at TEXT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','completed','abandoned')),
  duration_seconds INTEGER NULL,
  felt_easy INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  -- Snapshot completo del SessionPlan (JSON) al crear la sesión: permite recuperar
  -- una sesión in_progress tras cerrar la app sin perder warmup/modo circuito/
  -- pairedWithNext. session_exercises/session_sets quedan igual para historial y
  -- gráficos de progreso (peso/reps por serie).
  plan_snapshot TEXT NOT NULL DEFAULT '{}'
);
CREATE INDEX idx_workout_sessions_user ON workout_sessions(user_id, started_at);

CREATE TABLE session_exercises (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES workout_sessions(id),
  slot_id TEXT NULL REFERENCES routine_slots(id),
  item_order INTEGER NOT NULL,
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  role TEXT NOT NULL CHECK (role IN ('principal','complemento')),
  was_substituted INTEGER NOT NULL DEFAULT 0,
  substituted_from_id TEXT NULL REFERENCES exercises(id),
  skipped INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_session_exercises_session ON session_exercises(session_id, item_order);

CREATE TABLE session_sets (
  id TEXT PRIMARY KEY,
  session_exercise_id TEXT NOT NULL REFERENCES session_exercises(id),
  set_number INTEGER NOT NULL,
  set_kind TEXT NOT NULL DEFAULT 'normal' CHECK (set_kind IN ('normal','dropset')),
  target_reps TEXT NOT NULL DEFAULT '',
  reps_done INTEGER NULL,
  weight_kg REAL NULL,
  completed_at TEXT NULL,
  rest_taken_seconds INTEGER NULL
);
CREATE INDEX idx_session_sets_exercise ON session_sets(session_exercise_id, set_number);

-- ===================== Contenido demo y app =====================
CREATE TABLE articles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  image_key TEXT NULL,
  read_minutes INTEGER NOT NULL DEFAULT 3,
  is_demo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE workout_videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '',
  video_key TEXT NULL,
  duration_seconds INTEGER NOT NULL DEFAULT 30,
  image_key TEXT NULL,
  is_demo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE meals (
  id TEXT PRIMARY KEY,
  meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner')),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  kcal INTEGER NOT NULL DEFAULT 0,
  image_key TEXT NULL,
  is_demo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE community_posts (
  id TEXT PRIMARY KEY,
  author_name TEXT NOT NULL,
  avatar_key TEXT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE community_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES community_posts(id),
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX idx_community_comments_post ON community_comments(post_id);

CREATE TABLE challenges (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_key TEXT NULL,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  is_weekly INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE content_favorites (
  user_id TEXT NOT NULL REFERENCES users(id),
  content_type TEXT NOT NULL CHECK (content_type IN ('workout','video','article')),
  content_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, content_type, content_id)
);

CREATE TABLE custom_routines (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE custom_routine_items (
  id TEXT PRIMARY KEY,
  routine_id TEXT NOT NULL REFERENCES custom_routines(id),
  item_order INTEGER NOT NULL,
  exercise_id TEXT NOT NULL REFERENCES exercises(id),
  sets INTEGER NOT NULL DEFAULT 3,
  reps TEXT NOT NULL DEFAULT ''
);
CREATE INDEX idx_custom_routine_items_routine ON custom_routine_items(routine_id, item_order);

CREATE TABLE app_notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  type TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  read INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_app_notifications_user ON app_notifications(user_id, created_at);

CREATE TABLE app_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`,
  },
  {
    version: 2,
    name: 'notification_prefs',
    sql: `
CREATE TABLE notification_prefs (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  reminder_enabled INTEGER NOT NULL DEFAULT 0,
  reminder_hour INTEGER NOT NULL DEFAULT 18,
  reminder_minute INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
`,
  },
];
