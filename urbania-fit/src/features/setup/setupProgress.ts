import type { UserProfile } from '@/data/repositories/interfaces';
import type { TrainingType } from '@/engine/types';

/**
 * Primer paso incompleto del wizard, en el orden canónico. Se usa para
 * "resumir donde quedó" si el usuario cierra la app a mitad del setup.
 * `hasLevels` viene del training_type ya elegido (o true por defecto mientras
 * no se eligió ninguno, para no saltear el paso de nivel prematuramente).
 */
export function resolveSetupEntryRoute(
  profile: UserProfile | null,
  equipmentCount: number,
  trainingType: TrainingType | null
): string {
  if (!profile?.gender) return '/(setup)/gender';
  if (profile.age == null) return '/(setup)/age';
  if (profile.weightKg == null) return '/(setup)/weight';
  if (profile.heightCm == null) return '/(setup)/height';
  if (!profile.goal) return '/(setup)/goal';
  if (!profile.activityLevel) return '/(setup)/activity-level';
  if (!profile.trainingTypeId) return '/(setup)/training-type';
  if (profile.daysPerWeek == null) return '/(setup)/days';
  if ((trainingType?.hasLevels ?? true) && profile.level == null) return '/(setup)/level';
  if (equipmentCount === 0) return '/(setup)/equipment';
  if (!profile.disclaimerAcceptedAt) return '/(setup)/injuries';
  if (!profile.setupCompletedAt) return '/(setup)/fill-profile';
  return '/(tabs)/home';
}
