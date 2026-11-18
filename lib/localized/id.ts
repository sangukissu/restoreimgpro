import { DASHBOARD_CTA } from "@/lib/site-copy"
import { FAMILY_PLAN, FEATURE_CREDIT_COSTS, PRO_PLAN, STARTER_PLAN } from "@/lib/pricing"
import { FAMILY_PORTRAIT_THEMES } from "@/lib/family-portrait/themes"
import type { LocalizedPageData } from "./types"

const portrait = FEATURE_CREDIT_COSTS.familyPortrait.credits
const addPerson = FEATURE_CREDIT_COSTS.addPerson.credits
const themes = FAMILY_PORTRAIT_THEMES.length

export const id: LocalizedPageData = {
  lang: "id",
  locale: "id-ID",
  slug: "/id/ai-foto-keluarga",
  topic: "familyPortrait",
  ctaHref: DASHBOARD_CTA.familyPortrait,
  meta: {
    title: "AI Foto Keluarga: Gabungkan Foto Terpisah Jadi Satu Foto Keluarga",
    description:
      "Buat foto keluarga dengan AI dari foto-foto terpisah: hingga 8 foto jadi satu potret keluarga yang rapi. Cocok untuk keluarga yang berjauhan atau anggota yang sudah tiada. 2 kredit per foto.",
    keywords: [
      "ai foto keluarga",
      "foto keluarga ai",
      "buat foto keluarga ai",
      "gabungkan foto keluarga",
      "edit foto keluarga ai",
      "menggabungkan foto terpisah",
    ],
  },
  ui: {
    before: "Sebelum",
    after: "Sesudah",
    step: "Langkah",
    input: "Foto asli",
    result: "Hasil",
    seeExamples: "Lihat contoh nyata",
    popular: "Paling banyak dipilih",
  },
  hero: {
    eyebrow: "Foto keluarga dengan AI",
    h1: "AI foto keluarga: satu foto untuk keluarga yang terpisah",
    intro:
      "Kakak bekerja di luar negeri, adik kuliah di kota lain, dan foto bersama terakhir sudah bertahun-tahun lalu. Unggah foto masing-masing anggota keluarga, dan BringBack menyusunnya menjadi satu potret keluarga dengan pencahayaan, ukuran, dan latar yang serasi.",
    cta: "Buat foto keluarga",
    facts: [
      `${portrait} kredit per foto keluarga`,
      "Hingga 8 foto sekaligus",
      "Langsung dari browser HP",
    ],
    visual: {
      kind: "merge",
      inputs: [
        "/separate-family-portrait-father.jpg",
        "/separate-family-portrait-mother.jpg",
        "/separate-family-portrait-son.jpg",
        "/separate-family-portrait-daughter.jpg",
      ],
      output: "/separate-family-portrait-combined.jpg",
      alt: "Empat foto terpisah ayah, ibu, anak laki-laki, dan anak perempuan digabung AI menjadi satu potret keluarga di studio",
      title: "Empat foto terpisah, satu potret keluarga",
      note: "Diambil di empat tempat berbeda, digabung menjadi satu foto studio.",
    },
  },
  answer: {
    question: "Bagaimana cara membuat foto keluarga dengan AI?",
    answer:
      "Unggah satu foto yang jelas untuk setiap anggota keluarga, maksimal 8 foto. Pilih tema latar, atur apakah pakaian asli dipertahankan, lalu pilih ukuran kanvas. BringBack menyusun semua orang menjadi satu potret dengan cahaya dan skala yang serasi. Periksa setiap wajah sebelum mengunduh. Satu foto keluarga memakai 2 kredit.",
  },
  examples: {
    eyebrow: "Contoh nyata",
    heading: "Dari foto terpisah menjadi satu foto keluarga",
    intro:
      "Hasil BringBack dengan catatan jujur di setiap contoh: apa yang berhasil dan apa yang perlu Anda periksa sebelum dicetak atau dibagikan.",
    items: [
      {
        kind: "merge",
        inputs: [
          "/three-generation-reunion-grandparents.jpg",
          "/three-generation-reunion-parents.jpg",
          "/three-generation-reunion-son.jpg",
          "/three-generation-reunion-daughter.jpg",
        ],
        output: "/three-generation-reunion-combined.png",
        alt: "Foto hitam putih kakek nenek, foto pasangan di bandara, dan foto dua anak digabung menjadi satu potret tiga generasi",
        title: "Tiga generasi dalam satu foto",
        note:
          "Foto kakek dan nenek hitam putih, foto orang tua diambil di bandara, dan anak-anak difoto terpisah. Di hasil akhir semuanya berwarna: warna kakek dan nenek adalah perkiraan AI, bukan warna asli. Pastikan wajah mereka masih terlihat seperti dalam foto aslinya.",
      },
      {
        kind: "merge",
        inputs: ["/fam-case2-inputA.jpg", "/fam-case2-inputB.jpg"],
        output: "/fam-case2-combined.jpg",
        alt: "Foto keluarga di ruang tamu dan foto nenek sendirian digabung sehingga nenek duduk bersama keluarga",
        title: "Menambahkan nenek ke foto yang sudah ada",
        note: `Kalau sudah punya foto keluarga dan hanya satu orang yang belum ada, gunakan fitur Tambah Orang (${addPerson} kredit). Nenek ditempatkan di sofa dengan cahaya ruangan yang sama. Perhatikan proporsi tubuh dan tinggi duduknya dibanding anggota keluarga lain.`,
      },
    ],
  },
  steps: {
    eyebrow: "Cara kerja",
    heading: "Empat langkah membuat foto keluarga",
    items: [
      {
        title: "Unggah foto",
        text: "Satu foto per orang, maksimal 8. Wajah yang jelas lebih penting daripada ukuran file.",
      },
      {
        title: "Pilih tema",
        text: `Tersedia ${themes} tema, dari studio polos hingga ruang keluarga dan taman.`,
      },
      {
        title: "Atur pakaian dan kanvas",
        text: "Pertahankan pakaian asli atau samakan dengan tema, lalu pilih kanvas 1:1, 3:4, 4:3, atau 16:9.",
      },
      {
        title: "Periksa dan unduh",
        text: "Cek wajah setiap orang. Kalau ada yang tidak mirip, ganti fotonya dan buat ulang.",
      },
    ],
  },
  guide: {
    eyebrow: "Panduan",
    heading: "Supaya foto keluarga AI terlihat alami",
    intro:
      "Hasil yang meyakinkan sebagian besar ditentukan oleh foto yang Anda pilih. Ini hal-hal yang paling berpengaruh.",
    sections: [
      {
        heading: "Memilih foto untuk setiap anggota keluarga",
        paragraphs: [
          "Pilih foto yang wajahnya menghadap kamera atau sedikit menyamping, mata terbuka, tanpa kacamata hitam dan tanpa filter kecantikan. Filter aplikasi sering mengubah bentuk wajah, dan AI akan meniru wajah yang sudah diubah itu.",
          "Usahakan semua foto punya kualitas yang mirip. Kalau satu orang difoto dengan kamera bagus dan yang lain dari tangkapan layar video call yang buram, perbedaannya akan terlihat. Foto setengah badan biasanya memberi hasil paling rapi.",
        ],
      },
      {
        heading: "Keluarga yang berjauhan, atau yang sudah tiada",
        paragraphs: [
          "Banyak yang membuat foto keluarga AI karena satu anggota keluarga tidak bisa pulang saat Lebaran atau acara keluarga: bekerja di luar negeri, kuliah di kota lain, atau sedang bertugas. Satu foto dari masing-masing orang sudah cukup.",
          "Fitur ini juga dipakai untuk menyatukan anggota keluarga yang sudah meninggal. Hasilnya adalah komposisi buatan AI, bukan foto yang pernah diambil, jadi sebaiknya tunjukkan dulu kepada keluarga terdekat sebelum dibagikan di grup WhatsApp.",
        ],
      },
      {
        heading: "Gabungkan beberapa foto atau tambah satu orang?",
        paragraphs: [
          `Pakai Foto Keluarga AI (${portrait} kredit) kalau semua anggota keluarga ada di foto yang berbeda-beda dan Anda ingin satu potret baru. Pakai Tambah Orang (${addPerson} kredit) kalau sudah punya foto keluarga yang bagus dan hanya satu orang yang belum ada di dalamnya.`,
          "Kalau foto lama seseorang rusak, pudar, atau berjamur, perbaiki dulu dengan Restorasi Foto (1 kredit). Wajah yang lebih jelas membuat hasil gabungan jauh lebih mirip.",
        ],
      },
      {
        heading: "Tema, pakaian, dan ukuran kanvas",
        paragraphs: [
          `Ada ${themes} tema, dari latar studio polos yang cocok untuk dicetak dan dibingkai sampai suasana ruang keluarga atau taman. Anda bisa mempertahankan pakaian asli setiap orang atau meminta pakaian diselaraskan dengan tema.`,
          "Untuk dipajang di dinding, kanvas 3:4 atau 4:3 biasanya paling pas. Pilih 1:1 untuk media sosial dan 16:9 untuk ditampilkan di layar TV.",
        ],
      },
    ],
  },
  limits: {
    heading: "Yang perlu Anda ketahui",
    intro: "Supaya Anda memeriksa hasilnya dengan tepat:",
    items: [
      "Hasilnya adalah gambar baru buatan AI, bukan foto yang benar-benar pernah diambil.",
      "Kemiripan wajah bisa bergeser, terutama dari foto kecil, buram, atau yang memakai filter.",
      "Tinggi badan dan proporsi antaranggota keluarga hanya perkiraan.",
      "Jika salah satu foto hitam putih, warnanya di hasil akhir adalah tebakan AI.",
    ],
  },
  pricing: {
    eyebrow: "Harga",
    heading: "Bayar sekali, kredit tidak pernah kedaluwarsa",
    intro: `Satu foto keluarga AI memakai ${portrait} kredit, begitu juga Tambah Orang. Tidak ada langganan dan tidak ada perpanjangan otomatis.`,
    plans: [
      {
        name: "Starter",
        price: STARTER_PLAN.priceDisplay,
        credits: `${STARTER_PLAN.credits} kredit`,
        covers: `${STARTER_PLAN.credits / portrait} foto keluarga`,
      },
      {
        name: "Value",
        price: PRO_PLAN.priceDisplay,
        credits: `${PRO_PLAN.credits} kredit`,
        covers: `${PRO_PLAN.credits / portrait} foto keluarga`,
        featured: true,
      },
      {
        name: "Family",
        price: FAMILY_PLAN.priceDisplay,
        credits: `${FAMILY_PLAN.credits} kredit`,
        covers: `${FAMILY_PLAN.credits / portrait} foto keluarga, atau dicampur dengan restorasi`,
      },
    ],
    note: "Harga dalam dolar AS. Tidak ada versi gratis. Ada garansi uang kembali 30 hari, dan jika pembuatan gagal karena kesalahan sistem, kredit dikembalikan otomatis.",
  },
  privacy: {
    heading: "Foto keluarga Anda tetap milik Anda",
    text: "Setiap foto hanya diproses untuk fitur yang Anda pilih. Hasilnya tersimpan di akun Anda sampai Anda menghapusnya, dan kami tidak memakai foto keluarga Anda untuk melatih model AI umum.",
  },
  faq: {
    eyebrow: "Pertanyaan umum",
    heading: "Yang sering ditanyakan",
    items: [
      {
        question: "Apakah membuat foto keluarga AI di BringBack gratis?",
        answer: `Tidak, tidak ada versi gratis. Paket terkecil seharga ${STARTER_PLAN.priceDisplay} berisi ${STARTER_PLAN.credits} kredit, cukup untuk ${STARTER_PLAN.credits / portrait} foto keluarga. Bayar sekali tanpa langganan, kredit tidak kedaluwarsa, dan ada garansi uang kembali 30 hari.`,
      },
      {
        question: "Berapa banyak orang yang bisa digabung dalam satu foto?",
        answer: "Hingga 8 foto referensi dalam satu potret. Anda juga bisa menambahkan hewan peliharaan. Semakin banyak orang, semakin penting setiap foto punya wajah yang jelas.",
      },
      {
        question: "Bisakah memasukkan anggota keluarga yang sudah meninggal?",
        answer: "Bisa, cukup satu foto yang wajahnya jelas. Kalau fotonya lama dan rusak, restorasi dulu. Ingat bahwa hasilnya adalah komposisi AI, jadi bandingkan wajahnya dengan foto asli.",
      },
      {
        question: "Bisa pakai foto hitam putih?",
        answer: "Bisa. AI akan menyesuaikan foto itu dengan anggota keluarga lain, dan hasilnya bisa diberi warna. Warna tersebut adalah perkiraan AI, bukan warna aslinya.",
      },
      {
        question: "Apakah perlu memasang aplikasi?",
        answer: "Tidak. BringBack berjalan di browser HP maupun komputer. Unggah foto dari galeri dan simpan hasilnya kembali ke galeri.",
      },
      {
        question: "Bagaimana kalau ada wajah yang tidak mirip?",
        answer: "Jangan diunduh. Ganti foto orang tersebut dengan yang wajahnya lebih jelas, lalu buat ulang. Foto yang memakai filter wajah adalah penyebab paling umum.",
      },
      {
        question: "Apa yang terjadi dengan foto saya?",
        answer: "Hasil disimpan di akun Anda supaya bisa diunduh lagi nanti, dan bisa dihapus kapan saja di menu «My Media». Foto yang Anda unggah dihapus setelah 30 hari. Jika Anda tidak berkunjung selama 3 bulan, kami mengirim email lalu menghapus hasil Anda seminggu kemudian. Penyedia hosting, pembayaran, dan pemrosesan AI hanya menerima data yang diperlukan agar layanan berjalan. Detailnya ada di kebijakan privasi kami.",
      },
    ],
  },
  cta: {
    heading: "Foto bersama yang belum sempat diambil",
    text: "Kumpulkan satu foto dari setiap anggota keluarga, dan lihat hasilnya sebelum menyimpan apa pun.",
    button: "Buat foto keluarga AI",
  },
}
