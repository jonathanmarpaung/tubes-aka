import csv

input_csv = "result/Penduduk_Indonesia_BST_Optimal_Populasi.csv"
output_csv = "result/Penduduk_Indonesia_BST_Optimal_Hasil.csv"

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

with open(input_csv, mode="r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    fieldnames = reader.fieldnames
    rows = list(reader)

populasi_terlihat = set()
rows_unik_populasi = []

for r in rows:
    pop = int(r["jumlah_penduduk"])
    if pop not in populasi_terlihat:
        populasi_terlihat.add(pop)
        rows_unik_populasi.append(r)

rows_unik_populasi.sort(key=lambda r: int(r["jumlah_penduduk"]))

rows_bst_optimal = susun_optimal_bst(rows_unik_populasi)

with open(output_csv, mode="w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(rows_bst_optimal)

print(f"Total awal: {len(rows)} baris")
print(f"Setelah hapus populasi duplikat: {len(rows_unik_populasi)} baris")
print(f"Selesai disimpan di '{output_csv}'.")
