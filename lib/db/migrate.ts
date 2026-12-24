import { pool } from "./index"

/**
 * Migrasi ringan & idempoten untuk Gema Ramadhan Teladan 1448 H:
 *
 * 1) activity_log     — buat tabel audit opsional jika belum ada.
 * 2) reset-gema-1448  — HAPUS SEMUA akun peserta + riwayat presensi + log
 *                       aktivitas (termasuk era Salam Awal Al Uswah dengan
 *                       kategori studium_generale / mabit / konsumsi), lalu
 *                       buat ulang AKUN DEMO dengan 2 kategori baru:
 *                       kehadiran_grt_night & konsumsi_grt_night.
 *
 * - Aman dijalankan berkali-kali (sudah ter-guard, tidak menghapus ulang
 *   data GRT yang dibuat setelah migrasi).
 * - Jika gagal, fungsi mengembalikan false tanpa melempar error ke pemanggil.
 */
const ENSURE_SQL = `
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor text NOT NULL,
  action text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_activity_log_created ON activity_log (created_at DESC);
`

let done: Promise<boolean> | null = null

export function ensureActivityLog(): Promise<boolean> {
  // Cache hasil per proses agar query hanya jalan sekali.
  return (done ??= (async () => {
    try {
      await pool.query(ENSURE_SQL)
      await resetGemaRamadhanTeladan()
      return true
    } catch {
      return false
    }
  })())
}

/* ------------------------------------------------------------------ */
/* Reset data era lama -> Gema Ramadhan Teladan                        */
/* ------------------------------------------------------------------ */
let resetDone: Promise<boolean> | null = null

// Hash scrypt dari "demo123456" — format sama persis dengan lib/crypto.ts (salt:hash)
const DEMO_PASSWORD_HASH = "88e150794e7db26b460ab8df0301b092:839345eab70fa0029379bd33197bbcf68ccc5211e4d2e6b914ceaa40897123111bb55bdf165fd179c8c4b4e00ecef29fb9fea694047ebd5537a9d2f8654b7901"

function random16Digit(): string {
  let s = ""
  for (let i = 0; i < 16; i++) s += Math.floor(Math.random() * 10)
  return s
}

async function resetGemaRamadhanTeladan(): Promise<boolean> {
  return (resetDone ??= (async () => {
    const client = await pool.connect()
    try {
      await client.query("BEGIN")

      // Guard: hanya jalankan sekali — cek apakah masih ada data era lama
      // ATAU belum pernah di-reset sama sekali.
      const flag = await client.query(
        "SELECT 1 FROM activity_log WHERE action = 'reset-gema-ramadhan-teladan' LIMIT 1",
      )
      if (flag.rowCount === 0) {
        // Hapus semua riwayat presensi & akun peserta (semua kategori lama/baru)
        await client.query("DELETE FROM attendance")
        await client.query("DELETE FROM participants")
        // Bersihkan log aktivitas era lama
        await client.query("DELETE FROM activity_log")

        // Buat ulang AKUN DEMO (dipakai panitia untuk mode Ujicoba)
        const demo = await client.query<{ id: string }>(
          `INSERT INTO participants (nama, kelas, nomor_presensi, password_hash, kode_unik)
           VALUES ('AKUN DEMO', 'DEMO', 1, $1, 'DEMO1234')
           RETURNING id`,
          [DEMO_PASSWORD_HASH],
        )
        const demoId = demo.rows[0].id
        for (const ev of ["kehadiran_grt_night", "konsumsi_grt_night"]) {
          await client.query(
            "INSERT INTO attendance (participant_id, event, code) VALUES ($1, $2, $3)",
            [demoId, ev, random16Digit()],
          )
        }

        await client.query(
          "INSERT INTO activity_log (actor, action, detail) VALUES ('SISTEM', 'reset-gema-ramadhan-teladan', 'Hapus akun & riwayat era Salam Awal Al Uswah; kategori baru: Kehadiran & Konsumsi GRT Night')",
        )
      }

      await client.query("COMMIT")
      return true
    } catch {
      try {
        await client.query("ROLLBACK")
      } catch {}
      return false
    } finally {
      client.release()
    }
  })())
}
