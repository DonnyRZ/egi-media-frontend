export type ContentKind = "article" | "video";

export function contentEmptyState(kind: ContentKind, isAuthor: boolean, filtered: boolean) {
  const noun = kind === "article" ? "artikel" : "video";
  if (filtered) return {
    title: `Tidak ada ${noun}${isAuthor ? " Anda" : ""} yang cocok`,
    description: `Coba kata kunci atau filter lain${isAuthor ? `. Pencarian hanya mencakup ${noun} milik Anda` : ""}.`,
    action: `Lihat semua ${noun}${isAuthor ? " Anda" : ""}`,
  };
  if (isAuthor) return {
    title: kind === "article" ? "Buat artikel pertama Anda" : "Tambahkan video pertama Anda",
    description: `Daftar ini hanya menampilkan ${noun} yang Anda ${kind === "article" ? "tulis" : "tambahkan"}. ${kind === "article" ? "Artikel" : "Video"} penulis lain tetap tersedia di situs.`,
    action: kind === "article" ? "Buat artikel" : "Tambah video",
  };
  return {
    title: `Belum ada ${noun} dalam daftar ini`,
    description: `Mulai tambahkan ${noun} untuk dikelola melalui CMS.`,
    action: kind === "article" ? "Buat artikel" : "Tambah video",
  };
}
