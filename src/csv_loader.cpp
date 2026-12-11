#include "csv_loader.hpp"

#include <charconv>
#include <fstream>
#include <new>
#include <string>
#include <string_view>
#include <system_error>
#include <utility>
#include <vector>

namespace {

enum class CsvStatus { Row, End, Error };

CsvStatus ReadCsvRow(std::istream &input, std::vector<std::string> &fields,
                     std::string &error) {
  fields.clear();

  std::string field;

  bool quoted = false;
  bool after_quote = false;
  bool consumed = false;

  char ch;

  while (input.get(ch)) {
    consumed = true;

    if (quoted) {
      if (ch == '"') {
        if (input.peek() == '"') {
          input.get(ch);
          field.push_back('"');
        } else {
          quoted = false;
          after_quote = true;
        }
      } else {
        field.push_back(ch);
      }

      continue;
    }

    if (after_quote) {
      if (ch == ',') {
        fields.push_back(std::move(field));
        field.clear();
        after_quote = false;
      } else if (ch == '\r' || ch == '\n') {
        if (ch == '\r' && input.peek() == '\n') {
          input.get();
        }

        fields.push_back(std::move(field));
        return CsvStatus::Row;
      } else if (ch != ' ' && ch != '\t') {
        error = "Karakter tidak valid setelah tanda kutip.";
        return CsvStatus::Error;
      }

      continue;
    }

    if (ch == ',') {
      fields.push_back(std::move(field));
      field.clear();
    } else if (ch == '\r' || ch == '\n') {
      if (ch == '\r' && input.peek() == '\n') {
        input.get();
      }

      fields.push_back(std::move(field));
      return CsvStatus::Row;
    } else if (ch == '"') {
      if (!field.empty()) {
        error = "Tanda kutip tidak valid pada field CSV.";
        return CsvStatus::Error;
      }

      quoted = true;
    } else {
      field.push_back(ch);
    }
  }

  if (quoted) {
    error = "Field CSV memiliki tanda kutip yang tidak ditutup.";
    return CsvStatus::Error;
  }

  if (input.bad()) {
    error = "Terjadi kesalahan saat membaca file.";
    return CsvStatus::Error;
  }

  if (!consumed && fields.empty() && field.empty()) {
    return CsvStatus::End;
  }

  fields.push_back(std::move(field));

  return CsvStatus::Row;
}

std::string_view Trim(std::string_view value) {
  while (!value.empty() && (value.front() == ' ' || value.front() == '\t' ||
                            value.front() == '\r' || value.front() == '\n')) {
    value.remove_prefix(1);
  }

  while (!value.empty() && (value.back() == ' ' || value.back() == '\t' ||
                            value.back() == '\r' || value.back() == '\n')) {
    value.remove_suffix(1);
  }

  return value;
}

std::size_t FindColumn(const std::vector<std::string> &header,
                       std::string_view name) {
  for (std::size_t i = 0; i < header.size(); ++i) {
    if (Trim(header[i]) == name) {
      return i;
    }
  }

  return std::string::npos;
}

void RemoveBom(std::string &value) {
  if (value.size() >= 3 && value.compare(0, 3, "\xEF\xBB\xBF") == 0) {
    value.erase(0, 3);
  }
}

} // namespace

bool LoadPopulationCsv(const std::filesystem::path &path, std::size_t limit,
                       PopulationDataset &dataset, std::string &error) {
  std::ifstream input(path, std::ios::binary);

  if (limit == 0) {
    error = "Jumlah data harus lebih dari nol.";
    return false;
  }

  if (!input.is_open()) {
    error = "File CSV tidak dapat dibuka.";
    return false;
  }

  try {
    PopulationDataset loaded;
    std::vector<std::string> fields;

    CsvStatus status = ReadCsvRow(input, fields, error);

    if (status != CsvStatus::Row) {
      if (error.empty()) {
        error = "Header CSV tidak ditemukan.";
      }

      return false;
    }

    if (!fields.empty()) {
      RemoveBom(fields[0]);
    }

    const std::size_t name_col = FindColumn(fields, "nama_desa");

    const std::size_t population_col = FindColumn(fields, "jumlah_penduduk");

    if (name_col == std::string::npos || population_col == std::string::npos) {
      error = "Kolom nama_desa atau jumlah_penduduk tidak ditemukan.";
      return false;
    }

    std::size_t record_number = 1;

    while (loaded.Size() < limit) {
      status = ReadCsvRow(input, fields, error);

      if (status == CsvStatus::End) {
        break;
      }

      ++record_number;

      if (status == CsvStatus::Error) {
        error += " Record CSV: " + std::to_string(record_number) + ".";
        return false;
      }

      if (fields.size() == 1 && Trim(fields[0]).empty()) {
        continue;
      }

      const std::size_t required_col =
          name_col > population_col ? name_col : population_col;

      if (fields.size() <= required_col) {
        error = "Jumlah kolom tidak sesuai pada record " +
                std::to_string(record_number) + ".";
        return false;
      }

      const std::string_view name = Trim(fields[name_col]);

      const std::string_view population_text = Trim(fields[population_col]);

      if (name.empty() || population_text.empty()) {
        error = "Nama desa atau jumlah penduduk kosong pada record " +
                std::to_string(record_number) + ".";
        return false;
      }

      unsigned int population = 0;

      const auto result = std::from_chars(
          population_text.data(),
          population_text.data() + population_text.size(), population);

      if (result.ec != std::errc{} ||
          result.ptr != population_text.data() + population_text.size()) {
        error = "Jumlah penduduk tidak valid pada record " +
                std::to_string(record_number) + ".";
        return false;
      }

      loaded.AddRecord(name, population);
    }

    dataset = std::move(loaded);
    error.clear();

    return true;
  } catch (const std::bad_alloc &) {
    error = "Memori tidak cukup untuk memuat dataset.";
    return false;
  }
}