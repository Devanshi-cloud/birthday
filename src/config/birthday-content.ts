/**
 * SEMUA TEKS YANG BISA DIEDIT ADA DI SINI.
 * Ganti nama, tanggal, cerita, petunjuk, soal, caption, surat, dan ucapan
 * tanpa perlu menyentuh komponen.
 */
import type { PhotoId, QuizId } from "@/types/progress";

export const people = {
  recipientFullName: "Nindy Kumala Sari",
  recipientNickname: "Nindy",
  sender: "Arin",
  birthdayLabel: "28 November",
  worldName: "Lemorin",
} as const;

/** Kode puzzle. Selalu string supaya angka nol di depan/belakang tetap aman. */
export const secretCode = "281100";

export const intro = {
  darkLine: "Psst… ada sesuatu yang menunggumu di seberang sana.",
  followButton: "Ikuti ombaknya",
  gateLines: [
    "Tempat ini disiapkan untuk satu orang.",
    "Kalau kamu merasa orangnya… coba pecahkan rahasianya.",
  ],
  gateButton: "Pecahkan rahasianya",
} as const;

export type StoryBeat =
  | { kind: "grow"; text: string; button: string }
  | {
      kind: "choice";
      text: string;
      choices: { label: string; response: string }[];
      continueButton: string;
    }
  | { kind: "text"; text: string; button: string }
  | { kind: "question"; question: string; instruction: string; button: string };

export const story: { title: string; beats: StoryBeat[] } = {
  title: "Siapa pemilik kunci ini?",
  beats: [
    {
      kind: "grow",
      text: "Pada suatu hari, sebuah keluarga kecil menyambut seseorang yang kelak tumbuh tinggi… sampai teman-temannya harus sedikit mendongak kalau ngobrol dengannya.",
      button: "Kayaknya aku kenal…",
    },
    {
      kind: "choice",
      text: "Anaknya cantik. Baik hati juga. Walaupun kadang, cara ngomongnya bikin orang mikir: ini dia marah… atau memang begini nadanya?",
      choices: [
        { label: "Memang begitu orangnya 😭", response: "Tenang, kami sudah mulai terbiasa kok." },
        { label: "Namanya juga tegas 💅", response: "Baik, Bu. Tegas. Dicatat." },
      ],
      continueButton: "Lanjut ceritanya",
    },
    {
      kind: "text",
      text: "Dia tumbuh, belajar tentang jalan dan jembatan, lalu ikut bekerja di dunia yang menghubungkan satu tempat dengan tempat lainnya.",
      button: "Terus?",
    },
    {
      kind: "text",
      text: "Namun, sebelum semua perjalanan itu dimulai, ada satu hari ketika kehadirannya membawa harapan dan kebahagiaan baru untuk keluarganya.",
      button: "Hari apa itu?",
    },
    {
      kind: "question",
      question: "Pada tanggal berapa perjalanan si perempuan tinggi ini dimulai?",
      instruction: "Susun tanggal, bulan, dan dua angka terakhir tahunnya. Enam angka itu adalah kuncimu.",
      button: "Masukkan kuncinya",
    },
  ],
};

export const codeScreen = {
  title: "Gerbang rahasia",
  format: "Tanggal · Bulan · Tahun (dua angka terakhir)",
  label: "Kode rahasia enam angka",
  submit: "Buka gerbang",
  wrong: [
    "Hmm… kuncinya belum cocok.",
    "Coba ingat ulang tahun orang paling tinggi di cerita tadi.",
  ],
  incomplete: "Kuncinya butuh enam angka, ya.",
  hintsTitle: "Butuh petunjuk?",
  skip: "Lewati animasi",
};

export interface Hint {
  id: string;
  position: "Awal" | "Tengah" | "Akhir";
  text: string;
  reveal: string;
}

export const hints: Hint[] = [
  {
    id: "day",
    position: "Awal",
    text: "Empat minggu penuh. Kalau dihitung dalam hari, berapa?",
    reveal: "28",
  },
  {
    id: "month",
    position: "Tengah",
    text: "Sebulan sebelum Desember. Bulan ketika tokoh utama kita lahir.",
    reveal: "11",
  },
  {
    id: "year",
    position: "Akhir",
    text: "Tahun kelahirannya 2000. Ambil dua angka paling belakang.",
    reveal: "00",
  },
];

export const welcome = {
  title: `Selamat datang di dunia ${people.worldName}, ${people.recipientNickname}.`,
  lines: [
    "Hari ini kamu nggak perlu mengejar deadline.",
    "Cukup ikuti jalannya. Ada beberapa hal kecil yang sengaja ditinggalkan untukmu.",
  ],
  button: "Mulai jalan-jalan",
};

export const tutorial = {
  title: "Cara jalan-jalan",
  keyboard: "Pakai ← → atau A / D buat jalan. Tekan E atau Enter kalau sudah dekat sesuatu yang bercahaya.",
  touch: "Tekan-tahan tombol panah buat jalan. Tombol aksi muncul kalau kamu dekat sesuatu.",
  easy: "Kesulitan jalan? Nyalakan “Navigasi mudah” di pojok atas.",
  button: "Oke, paham",
};

export interface QuizContent {
  id: QuizId;
  speaker: "sign" | "crab";
  title: string;
  intro: string[];
  question: string;
  options: number[];
  unit?: string;
  answer: number;
  wrong: string;
  extraHelp: string;
  success: string[];
  successButton: string;
}

export const quizzes: Record<QuizId, QuizContent> = {
  distance: {
    id: "distance",
    speaker: "sign",
    title: "Sebentar, Bu Engineer. Ada hitungan kecil dulu.",
    intro: [],
    question:
      "Dari gerbang ke jembatan jaraknya 120 meter. Dari jembatan ke taman hadiah 180 meter. Kalau mengikuti jalur ini, berapa total jarak yang ditempuh?",
    options: [260, 300, 320],
    unit: "meter",
    answer: 300,
    wrong: "Coba jumlahkan dua ruas jalannya dulu. Tenang, ini nggak masuk laporan proyek kok.",
    extraHelp: "Bantuan: 120 + 180. Puluhan dulu: 20 + 80 = 100. Ratusan: 100 + 100 = 200. Totalnya?",
    success: ["Betul! 300 meter.", "Jalan menuju hadiah dinyatakan layak dilalui."],
    successButton: "Lanjut, seberangi jembatan",
  },
  multiplication: {
    id: "multiplication",
    speaker: "crab",
    title: "Penjaga jalan",
    intro: ["Aku penjaga jalan ini.", "Syarat lewatnya gampang. Katanya kamu jago hitung, ya?"],
    question: "7 × 8 = …?",
    options: [54, 56, 64],
    answer: 56,
    wrong: "Petunjuk: 7 × 4 itu 28. Nah, tinggal dua kali lipatnya.",
    extraHelp: "Bantuan: 28 + 28. Delapan tambah delapan itu 16, jadi angka belakangnya 6.",
    success: [
      "56! Oke, silakan lewat.",
      "Aku cuma mau memastikan hadiah ini diterima orang yang tepat.",
    ],
    successButton: "Makasih, Kepiting!",
  },
};

export const crabNotReady = [
  "Eh, sebentar.",
  "Tadi ada yang berkilau di dekat bunga, lho. Lihat dulu, gih. Aku tunggu di sini.",
];

export interface PhotoContent {
  id: PhotoId;
  title: string;
  caption: string[];
  alt: string;
}

export const photos: Record<PhotoId, PhotoContent> = {
  "photo-1": {
    id: "photo-1",
    title: "Kenangan pertama",
    caption: ["Oh, ternyata ada kamu di sini.", "Cantik juga. Oke, kali ini nggak dibantah."],
    alt: "Foto Nindy",
  },
  "photo-2": {
    id: "photo-2",
    title: "Kenangan dekat bangku",
    caption: ["Di antara hari-hari yang sibuk, semoga selalu ada waktu buat ketawa seperti ini."],
    alt: "Foto Nindy sedang tertawa",
  },
  "photo-3": {
    id: "photo-3",
    title: "Kenangan dekat lampu taman",
    caption: [
      "Simpan yang ini juga.",
      "Buat pengingat kalau hidup bukan cuma soal kerjaan dan hal-hal yang harus selesai.",
    ],
    alt: "Foto Nindy",
  },
};

export const photoOneHint = "Katanya ada sesuatu yang berkilau di dekat bunga. Coba lihat lebih dekat…";

export const letter = {
  greeting: "Hai, Nindy.",
  paragraphs: [
    "Kalau kamu sudah sampai di sini, berarti kamu berhasil melewati gerbang rahasia, menghitung jalan, dan menjawab perkalian yang sebenarnya nggak perlu-perlu amat itu. Makasih sudah mau mengikuti keisenganku 😭",
    "Aku cuma mau bilang, senang bisa kenal dan berteman sama kamu. Sama kamu yang tinggi, cantik, kadang sedikit ketus, tapi baik hatinya tetap kelihatan.",
    "Semoga di tengah kerjaan dan semua hal yang lagi kamu usahakan, kamu juga punya waktu buat diri sendiri. Buat istirahat, makan enak, jalan-jalan, dan menikmati hal kecil yang bikin kamu senang.",
    "Kamu nggak harus selalu kuat atau punya jawaban untuk semuanya. Kalau capek, semoga ada tempat pulang dan orang-orang yang bisa kamu ajak cerita.",
    "Terima kasih sudah jadi temanku. Semoga banyak hal baik menemui kamu di umur yang baru ini.",
  ],
  signature: "Dari Arin, yang sengaja bikin kamu hitung-hitungan dulu sebelum dapat hadiah 🤍",
  saveButton: "Simpan surat & lanjut jalan",
  closeButton: "Tutup surat",
};

export const stageContent = {
  arriveLines: ["Oke, satu tempat terakhir.", "Yang ini nggak ada hitungannya. Janji."],
  openButton: "Buka kejutannya",
  headline: `Happy Birthday, ${people.recipientFullName}!`,
  date: people.birthdayLabel,
  wishLines: [
    "Sebelum lilinnya padam, buat satu harapan dulu.",
    "Nggak perlu ditulis. Simpan saja dalam hati.",
  ],
  wishButton: "Sudah, aku siap",
  blowLine: "Sekarang tiup lilinnya…",
  holdButton: "Tiup lilin",
  holdHint: "Tekan dan tahan sekitar dua detik",
  clickAlternative: "Padamkan lilin (sekali klik)",
};

export const finalMessage = {
  opening: "Selamat ulang tahun, Ninnnyddyyy! 🎂🤍",
  paragraphs: [
    "Terima kasih sudah lahir ke dunia ini dan sudah menjalani hidup dengan baik, sampai hari ini.",
    "Semoga langkahmu selalu diiringi kebaikan, hatimu punya banyak alasan untuk bahagia, dan hal-hal yang sedang kamu usahakan pelan-pelan menemukan jalannya.",
    "Sehat-sehat, ya. Banyak ketawa, makan yang enak, dan jangan lupa kasih waktu buat diri sendiri.",
  ],
  love: "Lovee sekebonnn 🌷🌻🌹🌼",
  signature: "— Arin",
  showAll: "Tampilkan semua",
  buttons: {
    album: "Lihat semua foto",
    letter: "Baca surat lagi",
    restart: "Main dari awal",
  },
  restartConfirm: {
    title: "Main dari awal?",
    body: "Semua progres (foto yang ditemukan, kuis, surat) akan dihapus dari perangkat ini.",
    confirm: "Iya, ulang dari awal",
    cancel: "Nggak jadi",
  },
};

export const resume = {
  title: "Eh, kamu sudah pernah ke sini.",
  body: "Mau lanjut dari tempat terakhir, atau mulai lagi dari pantai?",
  continueButton: "Lanjutkan perjalanan",
  restartButton: "Mulai lagi",
};

export const worldText = {
  album: "Album",
  albumTitle: "Album kenangan",
  albumEmpty: "Belum ada foto. Jalan-jalan dulu, yuk.",
  easyModeOn: "Navigasi mudah: nyala",
  easyModeOff: "Navigasi mudah",
  nextLocation: "Ke lokasi berikutnya",
  memoryProgress: (n: number, total: number) => `Kenangan ditemukan: ${n}/${total}`,
  barrierBridge: "Jembatannya belum turun. Baca papan proyek dulu.",
  barrierCrab: "Kepiting penjaga masih menghalangi jalan.",
  barrierStage: "Jalan ke depan masih tertutup. Kumpulkan kenangan di taman dulu.",
};
