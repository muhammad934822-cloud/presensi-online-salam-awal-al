import { pgTable, uuid, text, integer, timestamp, unique } from "drizzle-orm/pg-core"

export const participants = pgTable(
  "participants",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    nama: text("nama").notNull(),
    kelas: text("kelas").notNull(),
    nomorPresensi: integer("nomor_presensi").notNull(),
    passwordHash: text("password_hash").notNull(),
    kodeUnik: text("kode_unik").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    uqKelasNomor: unique("uq_kelas_nomor").on(t.kelas, t.nomorPresensi),
  }),
)

export const attendance = pgTable(
  "attendance",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    participantId: uuid("participant_id").notNull(),
    event: text("event").notNull(),
    code: text("code").notNull(),
    qrShownAt: timestamp("qr_shown_at", { withTimezone: true }),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    uqParticipantEvent: unique("uq_participant_event").on(t.participantId, t.event),
  }),
)

// Tabel audit opsional (dibuat otomatis saat runtime oleh lib/db/migrate.ts).
// Tidak dipakai oleh query lama; penulisan log dibungkus try/catch agar
// kegagalan logging tidak pernah mengganggu alur utama presensi.
export const activityLog = pgTable("activity_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actor: text("actor").notNull(), // nama peserta / "PANITIA"
  action: text("action").notNull(), // e.g. "verifikasi", "reset-password"
  detail: text("detail"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export type Participant = typeof participants.$inferSelect
export type Attendance = typeof attendance.$inferSelect

/* Kategori presensi Gema Ramadhan Teladan — hanya 2 kategori.
   Key lama (studium_generale / mabit / konsumsi) sengaja TIDAK dipakai lagi;
   seluruh data peserta & riwayat presensi lama dibersihkan saat deploy
   melalui migrasi di lib/db/migrate.ts. */
export const EVENTS = ["kehadiran_grt_night", "konsumsi_grt_night"] as const
export type EventKey = (typeof EVENTS)[number]

export const EVENT_LABELS: Record<EventKey, string> = {
  kehadiran_grt_night: "Kehadiran GRT Night",
  konsumsi_grt_night: "Konsumsi GRT Night",
}
