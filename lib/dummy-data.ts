// Dummy analysis result for MODE GLOBAL.
//
// Langkah 1: kerangka frontend pakai data dummy dulu supaya cepat lihat
// tampilan. Nanti (langkah 3) diganti hasil nyata dari API route (LLM),
// lalu bagian gratis dipindah ke rule-based sebelum rilis.

import type { AnalysisResult } from "./types";

export const DUMMY_GLOBAL_RESULT: AnalysisResult = {
  mode: "global",
  overallScore: 58,
  summary:
    "CV kamu punya fondasi kuat, tapi ada beberapa hal yang membuatnya berisiko tersaring sistem ATS perusahaan luar negeri dan kurang menonjolkan dampak. Berikut ringkasan masalah yang kami temukan.",
  issues: [
    {
      id: "photo",
      category: "personal_info",
      severity: "critical",
      title: "CV memuat pas foto",
      detail:
        "Untuk lamaran ke perusahaan AS/UK/Kanada, foto sebaiknya dibuang. Parser ATS bisa gagal membaca layout di sekitar foto, dan foto memunculkan risiko bias yang justru dihindari perekrut di sana.",
      fix: "Hapus foto dari CV. Ganti ruang yang kosong dengan headline profesional singkat (mis. 'Backend Engineer · 4 thn · Python/Go').",
    },
    {
      id: "personal-fields",
      category: "personal_info",
      severity: "critical",
      title: "Ada tanggal lahir & status pernikahan",
      detail:
        "Tanggal lahir, status pernikahan, agama, dan jenis kelamin adalah informasi yang ilegal diminta perekrut di AS. Mencantumkannya membuat CV terlihat tidak familiar dengan norma perekrutan internasional.",
      fix: "Hapus tanggal lahir, status pernikahan, agama, dan jenis kelamin. Cukup nama, kota (opsional), email profesional, nomor telepon, dan tautan LinkedIn/portofolio.",
    },
    {
      id: "tables",
      category: "ats_readability",
      severity: "warning",
      title: "Tata letak dua kolom / tabel kompleks",
      detail:
        "Layout dua kolom dan tabel sering membuat ATS membaca teks dengan urutan acak, sehingga pengalaman kerjamu bisa terpotong atau tercampur.",
      fix: "Ubah ke satu kolom, urutan kronologis terbalik, tanpa tabel/kotak teks. Gunakan heading standar: Experience, Education, Skills.",
    },
    {
      id: "keywords",
      category: "keyword_match",
      severity: "warning",
      title: "5 kata kunci penting dari job desc belum ada",
      detail:
        "Dibanding deskripsi pekerjaan target, beberapa kata kunci inti belum muncul di CV. ATS memberi skor rendah ketika kata kunci tidak cocok.",
      fix: "Selipkan kata kunci yang relevan secara alami di bagian Experience dan Skills — jangan sekadar menumpuk di daftar skill.",
    },
    {
      id: "duties",
      category: "achievements",
      severity: "warning",
      title: "Sebagian besar poin masih 'daftar tugas'",
      detail:
        "Poin seperti 'mengelola tim' menjelaskan tugas, bukan hasil. Perekrut global mencari dampak terukur.",
      fix: "Ubah tugas jadi pencapaian dengan angka: konteks → aksi → hasil.",
      rewrite: {
        before: "Mengelola tim operasional dan memastikan target tercapai.",
        after: "Menumbuhkan tim operasional dari 3 → 10 orang dan menaikkan pencapaian target bulanan 78% → 95% dalam 6 bulan.",
      },
    },
    {
      id: "english",
      category: "language_quality",
      severity: "suggestion",
      title: "Beberapa frasa bahasa Inggris terasa kaku",
      detail:
        "Untuk peran remote, CV adalah sampel kerja pertamamu. Frasa hasil terjemahan langsung bisa terlihat kurang natural bagi perekrut penutur asli.",
      fix: "Gunakan kata kerja aksi yang umum di CV internasional (Led, Built, Shipped, Reduced) dan hindari terjemahan harfiah.",
      rewrite: {
        before: "Responsible for make sure the system always running well.",
        after: "Owned system reliability, sustaining 99.9% uptime across peak traffic.",
      },
    },
  ],
  keywordMatch: {
    jobTitle: "Backend Engineer (Remote, US)",
    matched: ["REST API", "PostgreSQL", "Docker", "CI/CD", "Agile"],
    missing: ["Kubernetes", "gRPC", "observability", "unit testing", "AWS"],
  },
  meta: {
    fileName: "CV_Contoh.pdf",
    analyzedAtLabel: "Contoh hasil (data dummy)",
    engine: "dummy",
  },
};
