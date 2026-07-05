import { addDays, differenceInCalendarDays, formatISO, parseISO } from 'date-fns';

/** Fechas siempre como 'yyyy-MM-dd' (sin hora) para evitar líos de zona horaria en el ciclo. */
export type ISODate = string;

export function toISODate(date: Date): ISODate {
  return formatISO(date, { representation: 'date' });
}

export function daysBetween(fromISO: ISODate, toISO: ISODate): number {
  return differenceInCalendarDays(parseISO(toISO), parseISO(fromISO));
}

export function addDaysISO(iso: ISODate, days: number): ISODate {
  return toISODate(addDays(parseISO(iso), days));
}
