// shared/models/appointment.ts — the therapist appointment (C3 stubs + flow).
// Source of truth: worker.js AppointmentSchema + PATCH status enum +
// db.js listAppointmentsByTherapist row mapping.

import {
  nullString,
  reqEnumOf,
  reqInt,
  reqObj,
  reqString,
} from "../parse.ts";

export const APPOINTMENT_STATUSES = [
  "scheduled",
  "completed",
  "cancelled",
  "no_show",
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface Appointment {
  readonly id: string;
  readonly patientEmail: string;
  /** Unix seconds, when the meeting is scheduled. */
  readonly scheduledAt: number;
  readonly status: AppointmentStatus;
  readonly notes: string | null;
  readonly createdAt: number;
}

export function appointmentFromApi(x: unknown): Appointment {
  const o = reqObj(x, "appointment");
  return {
    id: reqString(o, "id"),
    patientEmail: reqString(o, "patientEmail", { max: 160 }),
    scheduledAt: reqInt(o, "scheduledAt", { min: 0 }),
    status: reqEnumOf(o, "status", APPOINTMENT_STATUSES),
    notes: nullString(o, "notes", { max: 2000 }),
    createdAt: reqInt(o, "createdAt", { min: 0 }),
  };
}
