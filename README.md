# Tugas Besar Analisis Kompleksitas Algoritma

![Screenshot](assets/screenshot.png)

## Deskripsi
Dengan topik yang diambil adalah **Traversal Pohon Biner (preorder/inorder/postorder)**.

Data yang digunakan adalah [data kependudukan tingkat desa](https://ppid.bps.go.id/upload/doc/Penduduk_Indonesia_Menurut_Desa_SP2010_1659510623.pdf) dari **BPS**. Dan data tersebut diolah agar layak digunakan pada BST (**Binary Search Tree**), dan data olah bisa [didownload di sini](https://github.com/jonathanmarpaung/tubes-aka/releases/download/data-release/Penduduk_Indonesia_BST_Optimal_Hasil.csv).

## Requirement
Tugas besar ini dikerjakan menggunakan bahasa pemograman C++ dan Typescript. Dan diperlukan alat-alat yakni:
- Compiler C++ seperti **Mingw**, **clang**, atau **MSVC**.
- **NodeJS** versi 18 ke atas
- **CMAKE** versi diatas 3.16
- **git**


## Structure
Tugas besar ini dikerjakan dengan membagi dua bagian sistem, yaitu: **server** dan **client**.

Kode server berada pada root folder. Sedangkan client berada pada folder `www`.

## Usage
### Server
Untuk menggunakan server pertama yaitu **konfigurasi**:
```sh
mkdir build
cd build
cmake ..
```

setelah itu **build** servernya:
```
cmake --build .
```

dan hasil build akan menghasilkan file executable `tubes.exe` atau `tubes`.

Sehingga executable bisa dijalankan:
```
./tubes
```

**Note: tidak ada log pada executable dan tidak boleh ada aplikasi yang menggunakan aplikasi yang memakai port 8080!**

### Client
Pertama-tama masuk ke folder `www` dan mengdownload semua package yang diperlukan:
```sh
cd www
npm install
```

setelah itu buat file `.env.local` dan isi dengan:
```sh
VITE_API_BASE_URL=/api
```

Jika semua sudah dilakukan maka sudah bisa di*running*:
```sh
npm run dev
```

**Note: Client akan melihat server aktif atau tidak. Dan bila server belum aktif maka client gak dapat melakukan aksi apapun!**