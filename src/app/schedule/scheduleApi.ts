// Client for the schedule-api proxy (functions/schedule-api), which talks to
// TidyCal on the server so the TidyCal token never reaches the browser.

export const SCHEDULE_API_URL: string =
  ((import.meta as any).env?.VITE_SCHEDULE_API_URL as string | undefined) ||
  'https://us-central1-nichecloud-email-services.cloudfunctions.net/scheduleApi';

export const TIDYCAL_PUBLIC_URL = 'https://tidycal.com/scottcl';

export interface BookingType {
  id: number;
  title: string;
  description: string;
  duration_minutes: number;
  url_slug: string;
  latest_availability_days?: number | null;
  /** The booking stays pending until Scott approves it in TidyCal. */
  approval_required?: boolean | null;
  /** Phone call or video meeting, worked out by the proxy from TidyCal's data; null when unknown. */
  kind?: 'phone' | 'video' | null;
}

export interface Timeslot {
  starts_at: string;
  ends_at: string;
  available_bookings?: number;
}

export interface BookingRequest {
  starts_at: string;
  name: string;
  email: string;
  timezone: string;
  meeting_method: 'video' | 'scott_calls' | 'guest_calls';
  phone?: string;
  notes?: string;
  recaptcha_token?: string;
}

export interface BookingResult {
  starts_at: string;
  ends_at: string | null;
  timezone: string;
  meeting_url: string | null;
  booking_type: { id: number; title: string; duration_minutes: number };
}

export class ScheduleApiError extends Error {
  status: number;
  errors: Record<string, string[]>;
  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(SCHEDULE_API_URL + path, {
      ...init,
      headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
    });
  } catch {
    throw new ScheduleApiError(0, 'The calendar could not be reached.');
  }
  let body: any = null;
  try {
    body = await res.json();
  } catch {
    body = null;
  }
  if (!res.ok) {
    throw new ScheduleApiError(res.status, body?.message || 'Something went wrong.', body?.errors || {});
  }
  return body?.data as T;
}

export const scheduleApi = {
  bookingTypes: () => request<BookingType[]>('/booking-types'),
  timeslots: (typeId: number, startsAt: string, endsAt: string) =>
    request<Timeslot[]>(
      `/booking-types/${typeId}/timeslots?starts_at=${encodeURIComponent(startsAt)}&ends_at=${encodeURIComponent(endsAt)}`
    ),
  book: (typeId: number, body: BookingRequest) =>
    request<BookingResult>(`/booking-types/${typeId}/bookings`, { method: 'POST', body: JSON.stringify(body) }),
};
