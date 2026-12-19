export interface ClosurePeriod {
  is_active: boolean;
  start_at?: string | null;
  end_at: string | null;
}

export function closureStatus(closure: ClosurePeriod, now = new Date()): 'inactive' | 'scheduled' | 'active' | 'ended' {
  if (!closure.is_active) return 'inactive';
  if (closure.end_at && Date.parse(closure.end_at) <= now.getTime()) return 'ended';
  if (closure.start_at && Date.parse(closure.start_at) > now.getTime()) return 'scheduled';
  return 'active';
}

const parisFormatter = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

/** Convert a Paris wall time, not the device's local timezone. Reject nonexistent DST times. */
export function parisInputToIso(value: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error('Date et heure invalides.');
  const target = Date.parse(`${value}:00Z`);
  let instant = target;
  for (let i = 0; i < 4; i++) {
    const civil = parisFormatter.format(new Date(instant)).replace(' ', 'T');
    const delta = target - Date.parse(`${civil}:00Z`);
    if (!delta) return new Date(instant).toISOString();
    instant += delta;
  }
  throw new Error('Cette heure n’existe pas en heure de Paris. Choisissez une autre heure.');
}

export function validateClosurePeriod(start: string | null, end: string | null, scheduled: boolean, now = new Date()): string | null {
  if (scheduled && (!start || !end)) return 'Saisissez une date et heure de début et de fin.';
  if (start && Date.parse(start) <= now.getTime()) return 'La date de début doit être dans le futur.';
  if (end && Date.parse(end) <= (start ? Date.parse(start) : now.getTime())) return 'La date de fin doit être postérieure au début du blocage.';
  return null;
}