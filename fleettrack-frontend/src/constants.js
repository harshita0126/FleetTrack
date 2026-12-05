export const VEHICLE_TYPES = [
  { value: 'BIKE', label: 'Bike' },
  { value: 'CAR', label: 'Car' },
  { value: 'EV', label: 'EV' },
];

export const VEHICLE_LABELS = { BIKE: 'Bike', CAR: 'Car', EV: 'EV' };

export const TIME_SLOTS = ['09:00-11:00', '11:00-13:00', '14:00-16:00', '16:00-18:00'];

// Order matters: a booking moves forward through these, or ends as CANCELLED.
export const ALL_STATUSES = ['BOOKED', 'IN_PROGRESS', 'READY_FOR_DELIVERY', 'COMPLETED', 'CANCELLED'];
export const PROGRESS_STEPS = ['BOOKED', 'IN_PROGRESS', 'READY_FOR_DELIVERY', 'COMPLETED'];

export const STATUS_META = {
  BOOKED: { label: 'Booked', tone: 'booked', step: 'Booked' },
  IN_PROGRESS: { label: 'In progress', tone: 'progress', step: 'In progress' },
  READY_FOR_DELIVERY: { label: 'Ready for delivery', tone: 'ready', step: 'Ready for pickup' },
  COMPLETED: { label: 'Completed', tone: 'done', step: 'Completed' },
  CANCELLED: { label: 'Cancelled', tone: 'cancelled', step: 'Cancelled' },
};

export const ONGOING_STATUSES = ['BOOKED', 'IN_PROGRESS', 'READY_FOR_DELIVERY'];

/** Statuses an admin may move a booking to (mirrors the rules in booking-service). */
export function allowedNextStatuses(current) {
  if (current === 'COMPLETED' || current === 'CANCELLED') return [];
  const idx = ALL_STATUSES.indexOf(current);
  return ALL_STATUSES.filter((s) => s === 'CANCELLED' || ALL_STATUSES.indexOf(s) > idx);
}

export const homeFor = (role) => (role === 'ADMIN' ? '/admin' : '/');

export function formatPrice(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return '';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Formats a yyyy-MM-dd string without timezone surprises. */
export function formatDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/** Today as yyyy-MM-dd in the user's local timezone. */
export function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
