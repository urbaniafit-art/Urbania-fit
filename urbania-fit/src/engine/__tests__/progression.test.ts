import { getProgressionVariants, getProgressionVariantsByGroupId } from '../progression';
import { buildTestIndex } from './fixtures';

describe('getProgressionVariants', () => {
  const index = buildTestIndex();

  it('devuelve las 3 variantes ordenadas fácil→difícil', () => {
    const flexionesEstandar = index.exercisesById.get('flexiones_estandar')!;
    const variants = getProgressionVariants(flexionesEstandar, index);
    expect(variants.map((v) => v.id)).toEqual(['flexiones_rodillas', 'flexiones_estandar', 'flexiones_diamante']);
  });

  it('gym no tiene progression_group_id: devuelve vacío', () => {
    const sentadilla = index.exercisesById.get('sentadilla_barra')!;
    expect(getProgressionVariants(sentadilla, index)).toEqual([]);
  });

  it('getProgressionVariantsByGroupId funciona directo por id de grupo', () => {
    const variants = getProgressionVariantsByGroupId('flexiones_group', index);
    expect(variants).toHaveLength(3);
  });
});
