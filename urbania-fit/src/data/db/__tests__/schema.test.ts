import { MIGRATIONS } from '../schema.sql';

describe('schema migrations', () => {
  it('has at least one migration in ascending version order', () => {
    expect(MIGRATIONS.length).toBeGreaterThan(0);
    const versions = MIGRATIONS.map((m) => m.version);
    expect(versions).toEqual([...versions].sort((a, b) => a - b));
  });

  it('creates every table required by the domain model', () => {
    const sql = MIGRATIONS.map((m) => m.sql).join('\n');
    const expectedTables = [
      'training_types',
      'equipment_types',
      'muscle_groups',
      'movement_patterns',
      'exercises',
      'periodization',
      'routine_templates',
      'routine_warmup_steps',
      'routine_days',
      'routine_blocks',
      'routine_slots',
      'slot_substitutions',
      'users',
      'user_profiles',
      'user_equipment',
      'user_cycle_state',
      'user_slot_favorites',
      'user_variant_selections',
      'level_suggestion_events',
      'workout_sessions',
      'session_exercises',
      'session_sets',
      'articles',
      'workout_videos',
      'meals',
      'community_posts',
      'community_comments',
      'challenges',
      'content_favorites',
      'custom_routines',
      'custom_routine_items',
      'app_notifications',
      'app_meta',
      'notification_prefs',
    ];

    for (const table of expectedTables) {
      expect(sql).toMatch(new RegExp(`CREATE TABLE ${table} \\(`));
    }
  });
});
