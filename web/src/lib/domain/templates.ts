import type { TaskTemplate } from "./types";

// Mirrors docs/03-task-templates.md. Fees are first estimates (⚠️ assumption).
export const TEMPLATES: TaskTemplate[] = [
  {
    id: "t1-price-list",
    code: "T1",
    title: "Daftar harga / menu cetak",
    short: "Menu atau daftar harga siap cetak A4/A5 + versi WhatsApp",
    fields: [
      { key: "business", label: "Nama usaha", kind: "text", required: true, placeholder: "Warung Bu Sari" },
      { key: "items", label: "Daftar item & harga (satu per baris)", kind: "textarea", required: true, placeholder: "Nasi ayam geprek - 15000\nEs teh manis - 4000" },
      { key: "size", label: "Ukuran cetak", kind: "select", options: ["A4", "A5"], required: true },
      { key: "colors", label: "Warna yang disukai", kind: "text", placeholder: "Merah & krem" },
    ],
    deliverables: [
      "PDF siap cetak ukuran {size}, 300 dpi",
      "PNG untuk WhatsApp / Instagram",
      "Link file sumber yang bisa diedit (Canva/Figma)",
    ],
    criteria: [
      { id: "c1", text: "Semua {itemCount} item dan harga sama persis dengan daftar pemilik", required: true },
      { id: "c2", text: "Teks terbaca dari jarak ±1 meter saat dicetak", required: true },
      { id: "c3", text: "Nama usaha \"{business}\" dan kategori terlihat jelas", required: true },
      { id: "c4", text: "File dikirim dalam ukuran dan format yang diminta", required: true },
      { id: "c5", text: "Warna dan gaya sesuai preferensi pemilik", required: false },
    ],
    minFee: 75000,
    estHours: [2, 4],
    defaultDeadlineDays: 3,
    sampleFiles: ["/samples/price-list.svg"],
  },
  {
    id: "t2-poster",
    code: "T2",
    title: "Poster promosi",
    short: "1 desain promo untuk cetak dan status WhatsApp",
    fields: [
      { key: "business", label: "Nama usaha", kind: "text", required: true },
      { key: "message", label: "Pesan promo", kind: "text", required: true, placeholder: "Diskon 20% semua minuman" },
      { key: "period", label: "Periode promo", kind: "text", required: true, placeholder: "1–14 Desember" },
      { key: "contact", label: "Kontak / lokasi", kind: "text", required: true },
      { key: "use", label: "Dipakai untuk", kind: "select", options: ["Cetak A4 + story WhatsApp", "Story WhatsApp saja", "Cetak A4 saja"], required: true },
    ],
    deliverables: ["Desain poster ({use})", "Link file sumber"],
    criteria: [
      { id: "c1", text: "Pesan \"{message}\" dan periode \"{period}\" benar", required: true },
      { id: "c2", text: "Kontak / lokasi tercantum dan benar", required: true },
      { id: "c3", text: "Ukuran sesuai permintaan", required: true },
      { id: "c4", text: "Tidak memakai gambar berhak cipta tanpa izin", required: true },
      { id: "c5", text: "Pesan utama terbaca sekilas (satu headline jelas)", required: false },
    ],
    minFee: 75000,
    estHours: [2, 3],
    defaultDeadlineDays: 3,
    sampleFiles: ["/samples/poster.svg"],
  },
  {
    id: "t3-gbp",
    code: "T3",
    title: "Google Business Profile",
    short: "Usaha muncul di Google Maps dengan jam buka & foto",
    fields: [
      { key: "business", label: "Nama usaha", kind: "text", required: true },
      { key: "address", label: "Alamat", kind: "text", required: true },
      { key: "hours", label: "Jam buka", kind: "text", required: true, placeholder: "Sen–Sab 07.00–21.00" },
      { key: "phone", label: "No. WhatsApp usaha", kind: "text", required: true },
    ],
    deliverables: [
      "Profil dibuat/dilengkapi di akun Google milik pemilik (mahasiswa tidak memegang password)",
      "Minimal 3 foto diunggah",
      "Panduan singkat membalas ulasan",
    ],
    criteria: [
      { id: "c1", text: "Nama, alamat/pin, jam buka \"{hours}\", telepon, kategori benar", required: true },
      { id: "c2", text: "Minimal 3 foto berkualitas baik", required: true },
      { id: "c3", text: "Pemilik tetap pemilik utama; akses mahasiswa dicabut setelah selesai", required: true },
      { id: "c4", text: "Verifikasi Google sudah diajukan", required: true },
      { id: "c5", text: "Pemilik menerima panduan singkat", required: false },
    ],
    minFee: 100000,
    estHours: [2, 4],
    defaultDeadlineDays: 7,
    sampleFiles: ["/samples/gbp.svg"],
  },
  {
    id: "t4-wa-catalog",
    code: "T4",
    title: "Katalog WhatsApp Business",
    short: "Produk tampil rapi di katalog WhatsApp",
    fields: [
      { key: "business", label: "Nama usaha", kind: "text", required: true },
      { key: "items", label: "Daftar produk & harga (satu per baris)", kind: "textarea", required: true },
      { key: "visit", label: "Waktu bisa ditemui", kind: "text", required: true, placeholder: "Sore setelah jam 3" },
    ],
    deliverables: ["Katalog di aplikasi WhatsApp Business milik pemilik", "Profil bisnis terisi", "Pesan sapaan & pesan otomatis"],
    criteria: [
      { id: "c1", text: "Semua {itemCount} produk ada di katalog dengan nama & harga benar", required: true },
      { id: "c2", text: "Setiap produk punya foto", required: true },
      { id: "c3", text: "Profil bisnis (jam, alamat, deskripsi) terisi", required: true },
      { id: "c4", text: "Dikerjakan di HP pemilik / bersama pemilik; tidak ada berbagi password", required: true },
      { id: "c5", text: "Pesan sapaan & away message aktif", required: false },
    ],
    minFee: 75000,
    estHours: [2, 3],
    defaultDeadlineDays: 5,
    sampleFiles: ["/samples/wa-catalog.svg"],
  },
  {
    id: "t5-ig-feed",
    code: "T5",
    title: "Paket 3 post feed Instagram",
    short: "3 desain feed + caption siap posting",
    fields: [
      { key: "business", label: "Nama usaha", kind: "text", required: true },
      { key: "handle", label: "Akun Instagram", kind: "text", required: true, placeholder: "@warungbusari" },
      { key: "topics", label: "3 topik post", kind: "textarea", required: true, placeholder: "Menu best seller\nPromo akhir bulan\nJam buka" },
      { key: "tone", label: "Gaya", kind: "select", options: ["Ceria", "Hangat & rumahan", "Minimalis"], required: true },
    ],
    deliverables: ["3 desain 1080×1350", "Caption + hashtag untuk tiap post", "Link file sumber"],
    criteria: [
      { id: "c1", text: "3 desain 1080×1350 dengan gaya konsisten", required: true },
      { id: "c2", text: "Caption untuk tiap post, harga/detail benar", required: true },
      { id: "c3", text: "Tidak memakai gambar berhak cipta tanpa izin", required: true },
      { id: "c4", text: "Sesuai gaya \"{tone}\"", required: false },
      { id: "c5", text: "Hashtag relevan dengan lokasi", required: false },
    ],
    minFee: 100000,
    estHours: [3, 5],
    defaultDeadlineDays: 5,
    sampleFiles: ["/samples/ig-feed.svg"],
  },
];

export function getTemplate(id: string): TaskTemplate {
  const t = TEMPLATES.find((x) => x.id === id);
  if (!t) throw new Error(`Unknown template ${id}`);
  return t;
}
