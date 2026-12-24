import { db } from "./db"
import { participants, attendance, activityLog, type EventKey } from "./db/schema"
import { asc, desc, eq, sql } from "drizzle-orm"
import { ensureActivityLog } from "./db/migrate"

/**
 * Tulis satu baris riwayat aktivitas. Sepenuhnya opsional: error ditelan
 * (fire-and-forget) supaya logging tidak pernah mengganggu aksi utama.
 */
export function logActivity(actor: string, action: string, detail?: string) {
  void ensureActivityLog()
    .then((ok) => (ok ? db.insert(activityLog).values({ actor, action, detail: detail ?? null }) : undefined))
    .catch(() => {})
}

export type ActivityRow = {
  id: string
  actor: string
  action: string
  detail: string | null
  createdAt: Date
}

/** Ambil SEMUA riwayat aktivitas (untuk halaman rekap lengkap). */
export async function getAllActivity(): Promise<ActivityRow[]> {
  const ok = await ensureActivityLog()
  if (!ok) return []
  try {
    return await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.createdAt))
      .limit(1000)
  } catch {
    return []
  }
}

/** Ambil riwayat aktivitas terbaru (hanya jika tabelnya sudah ada). */
export async function getRecentActivity(limit = 20): Promise<ActivityRow[]> {
  const ok = await ensureActivityLog()
  if (!ok) return []
  try {
    return await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.createdAt))
      .limit(limit)
  } catch {
    return []
  }
}

export type ClassStat = { event: EventKey; kelas: string; total: number; hadir: number }

/** Statistik kehadiran per kelas, dikelompokkan per kegiatan. */
export async function getClassStats(): Promise<ClassStat[]> {
  const rows = await db
    .select({
      event: attendance.event,
      kelas: participants.kelas,
      total: sql<number>`count(*)`,
      hadir: sql<number>`count(*) filter (where ${attendance.verifiedAt} is not null)`,
    })
    .from(attendance)
    .innerJoin(participants, eq(attendance.participantId, participants.id))
    .groupBy(attendance.event, participants.kelas)
    .orderBy(asc(attendance.event), asc(participants.kelas))
  return rows.map((r) => ({
    event: r.event as EventKey,
    kelas: r.kelas,
    total: Number(r.total),
    hadir: Number(r.hadir),
  }))
}

export type RecapRow = {
  attendanceId: string
  participantId: string
  nama: string
  kelas: string
  nomorPresensi: number
  qrShownAt: Date | null
  verifiedAt: Date | null
}

export async function getRecapForEvent(event: EventKey): Promise<RecapRow[]> {
  const rows = await db
    .select({
      attendanceId: attendance.id,
      participantId: participants.id,
      nama: participants.nama,
      kelas: participants.kelas,
      nomorPresensi: participants.nomorPresensi,
      qrShownAt: attendance.qrShownAt,
      verifiedAt: attendance.verifiedAt,
    })
    .from(attendance)
    .innerJoin(participants, eq(attendance.participantId, participants.id))
    .where(eq(attendance.event, event))
    .orderBy(asc(participants.kelas), asc(participants.nomorPresensi))

  // Only participants who have shown a QR or already been verified.
  return rows.filter((r) => r.qrShownAt !== null || r.verifiedAt !== null)
}

export type AccountRow = {
  id: string
  nama: string
  kelas: string
  nomorPresensi: number
  createdAt: Date
  lastActiveAt: Date
}

export async function getAllParticipants(): Promise<AccountRow[]> {
  const rows = await db
    .select({
      id: participants.id,
      nama: participants.nama,
      kelas: participants.kelas,
      nomorPresensi: participants.nomorPresensi,
      createdAt: participants.createdAt,
      lastActiveAt: participants.lastActiveAt,
    })
    .from(participants)
    .orderBy(asc(participants.kelas), asc(participants.nomorPresensi))
  // Akun demo (kelas "DEMO") disembunyikan dari Daftar Peserta — hanya
  // muncul di menu Ujicoba. Data peserta asli tidak tersentuh.
  return rows.filter((r) => r.kelas !== "DEMO")
}

/** Cuplikan data presensi ASLI untuk latar halaman maintenance (read-only). */
export type MaintenanceFeed = {
  rows: { nama: string; kelas: string; nomorPresensi: number; status: string }[]
  stats: { event: string; total: number; hadir: number }[]
  log: { actor: string; action: string }[]
}

export async function getMaintenanceFeed(): Promise<MaintenanceFeed | null> {
  try {
    // Pastikan migrasi & reset data Gema Ramadhan Teladan berjalan sekali
    // per proses (fire-and-forget, error ditelan di dalam).
    void ensureActivityLog()
    const [recap, stats, log] = await Promise.all([
      db
        .select({
          nama: participants.nama,
          kelas: participants.kelas,
          nomorPresensi: participants.nomorPresensi,
          verifiedAt: attendance.verifiedAt,
        })
        .from(attendance)
        .innerJoin(participants, eq(attendance.participantId, participants.id))
        .where(sql`${attendance.verifiedAt} is not null`)
        .orderBy(desc(attendance.verifiedAt))
        .limit(48),
      getClassStats(),
      getRecentActivity(12),
    ])
    if (recap.length === 0 && stats.length === 0 && log.length === 0) return null
    const byEvent = new Map<string, { total: number; hadir: number }>()
    for (const s of stats) {
      const cur = byEvent.get(s.event) ?? { total: 0, hadir: 0 }
      cur.total += s.total
      cur.hadir += s.hadir
      byEvent.set(s.event, cur)
    }
    return {
      rows: recap.map((r) => ({
        nama: r.nama,
        kelas: r.kelas,
        nomorPresensi: r.nomorPresensi,
        status: "HADIR",
      })),
      stats: [...byEvent.entries()].map(([event, v]) => ({
        event,
        total: v.total,
        hadir: v.hadir,
      })),
      log: log.map((l) => ({ actor: l.actor, action: l.action })),
    }
  } catch {
    return null
  }
}

export async function getMyCodes(participantId: string) {
  const rows = await db
    .select({
      event: attendance.event,
      code: attendance.code,
      verifiedAt: attendance.verifiedAt,
    })
    .from(attendance)
    .where(eq(attendance.participantId, participantId))
  const map: Record<string, { code: string; verifiedAt: Date | null }> = {}
  for (const r of rows) map[r.event] = { code: r.code, verifiedAt: r.verifiedAt }
  return map
}
