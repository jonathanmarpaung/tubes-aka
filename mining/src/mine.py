import pypdf
import re
import csv

pdf_path = "source/Penduduk_Indonesia_Menurut_Desa_SP2010_1659510623.pdf"
csv_path = "result/Penduduk_Indonesia_Menurut_Desa_SP2010.csv"

reader = pypdf.PdfReader(pdf_path)

bt_re = re.compile(r'BT\s+(.*?)\s+ET', re.DOTALL)
tm_re = re.compile(r'1\s+0\s+0\s+1\s+([\d\.\-]+)\s+([\d\.\-]+)\s+Tm')
str_re = re.compile(r'\((?:\\.|[^\\()])*\)')
kode_nama_re = re.compile(r'^\[?(\d+)\]?\s*(.+)$')

def decode_pdf_string(s):
    s = s[1:-1].replace(r'\(', '(').replace(r'\)', ')').replace(r'\\', '\\')
    return s.replace('\x00', '')

def pisah_kode_nama(teks):
    m = kode_nama_re.match(teks.strip())
    if m:
        return m.group(1), m.group(2).strip()
    return "", teks.strip()

cur_prov = ("", "")
cur_kab = ("", "")
cur_kec = ("", "")

with open(csv_path, "w", newline="", encoding="utf-8") as f:
    writer = csv.writer(f)
    writer.writerow([
        "kode_provinsi", "nama_provinsi",
        "kode_kabupaten", "nama_kabupaten",
        "kode_kecamatan", "nama_kecamatan",
        "kode_desa", "nama_desa", "jumlah_penduduk"
    ])

    for page in reader.pages:
        data = page.get_contents().get_data().decode('latin1', errors='ignore')
        rows = {}
        for m in bt_re.finditer(data):
            block = m.group(1)
            tm_m = tm_re.search(block)
            if not tm_m:
                continue
            x, y = float(tm_m.group(1)), round(float(tm_m.group(2)), 1)
            if y > 510:  # Lewati header halaman
                continue
            text = ''.join(decode_pdf_string(sm.group(0)) for sm in str_re.finditer(block)).strip()
            if not text:
                continue
            rows.setdefault(y, []).append((x, text))

        for y in sorted(rows.keys(), reverse=True):
            cols = sorted(rows[y], key=lambda item: item[0])
            desa_txt, pop_txt = "", ""
            for x, text in cols:
                if x < 150:
                    cur_prov = pisah_kode_nama(text)
                elif x < 300:
                    cur_kab = pisah_kode_nama(text)
                elif x < 450:
                    cur_kec = pisah_kode_nama(text)
                elif x < 650:
                    desa_txt = text
                else:
                    pop_txt = text.replace(",", "").replace(".", "")
            
            if desa_txt and pop_txt.isdigit():
                kode_desa, nama_desa = pisah_kode_nama(desa_txt)
                writer.writerow([
                    cur_prov[0], cur_prov[1],
                    cur_kab[0], cur_kab[1],
                    cur_kec[0], cur_kec[1],
                    kode_desa, nama_desa, int(pop_txt)
                ])
