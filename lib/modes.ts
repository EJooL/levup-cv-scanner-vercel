// Mode configuration.
//
// Satu engine, dua set aturan. Kita BANGUN mode global dulu; mode lokal
// hanya distub (toggle disiapkan, belum aktif) supaya ekspansi nanti tidak
// perlu membongkar arsitektur.
//
// Aturan mode LOKAL sengaja BERLAWANAN dengan global (mis. foto:
// global = buang, lokal = perbaiki) -> jangan diaktifkan sampai mode global
// tervalidasi.

import type { ModeId, IssueCategory } from "./types";

export interface ModeConfig {
  id: ModeId;
  label: string;
  tagline: string;
  /** Hanya mode dengan active=true yang boleh dipilih user. */
  active: boolean;
}

export const MODES: Record<ModeId, ModeConfig> = {
  global: {
    id: "global",
    label: "Global",
    tagline: "CV Indonesia → perusahaan global / luar negeri (standar ATS internasional)",
    active: true,
  },
  local: {
    id: "local",
    label: "Lokal",
    tagline: "CV → perusahaan Indonesia (aturan berbeda) — segera hadir",
    active: false,
  },
};

export const DEFAULT_MODE: ModeId = "global";

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  personal_info: "Data pribadi",
  ats_readability: "Keterbacaan ATS",
  keyword_match: "Kecocokan kata kunci",
  achievements: "Pencapaian terukur",
  language_quality: "Kualitas bahasa Inggris",
};

export const CATEGORY_HINTS: Record<IssueCategory, string> = {
  personal_info:
    "Foto, tanggal lahir, status pernikahan, agama, atau gender — berisiko bias & ilegal diminta di AS.",
  ats_readability: "Tabel / struktur kompleks yang sulit dibaca parser ATS.",
  keyword_match: "Kata kunci dari deskripsi pekerjaan yang belum ada di CV.",
  achievements: "Poin bergaya 'daftar tugas', belum jadi pencapaian terukur.",
  language_quality: "Frasa bahasa Inggris yang kaku — CV = sampel kerja pertama untuk remote.",
};
