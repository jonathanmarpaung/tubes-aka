import csv

input_csv = "result/Penduduk_Indonesia_Menurut_Desa_SP2010.csv"
output_csv = "result/Penduduk_Indonesia_BST_Optimal_Populasi.csv"

def susun_optimal_bst(data_terurut):
    hasil = []

    def rekursif_tengah(kiri, kanan):
        if kiri > kanan:
            return
        tengah = (kiri + kanan) // 2
        hasil.append(data_terurut[tengah])
        rekursif_tengah(kiri, tengah - 1) 
        rekursif_tengah(tengah + 1, kanan)

    rekursif_tengah(0, len(data_terurut) - 1)
    return hasil

# 1. Baca data dari CSV
with open(input_csv, mode="r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    fieldnames = reader.fieldnames
    rows = list(reader)

rows.sort(key=lambda r: (
    int(r["jumlah_penduduk"]),
    r["kode_provinsi"],
    r["kode_kabupaten"],
    r["kode_kecamatan"],
    r["kode_desa"]
))

rows_bst_optimal = susun_optimal_bst(rows)

with open(output_csv, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows_bst_optimal)

print(f"Selesai! {len(rows_bst_optimal)} baris telah disusun optimal berdasarkan populasi di '{output_csv}'.")
