#include "population_grid_table.hpp"

#include <utility>

PopulationGridTable::PopulationGridTable(const PopulationDataset *dataset)
    : dataset_(dataset) {}

int PopulationGridTable::GetNumberRows() {
  return static_cast<int>(indices_.size());
}

int PopulationGridTable::GetNumberCols() { return 2; }

wxString PopulationGridTable::GetValue(int row, int col) {
  if (dataset_ == nullptr || row < 0 ||
      static_cast<std::size_t>(row) >= indices_.size()) {
    return {};
  }

  const std::size_t index = indices_[static_cast<std::size_t>(row)];

  const PopulationRecord &record = dataset_->GetRecord(index);

  if (col == 0) {
    const char *name = dataset_->GetNamaDesa(index);

    return name ? wxString::FromUTF8(name) : wxString{};
  }

  if (col == 1) {
    return wxString::Format("%u", record.jumlah_penduduk);
  }

  return {};
}

void PopulationGridTable::SetValue(int row, int col, const wxString &value) {
  (void)row;
  (void)col;
  (void)value;
}

wxString PopulationGridTable::GetColLabelValue(int col) {
  if (col == 0) {
    return "Nama Desa";
  }

  if (col == 1) {
    return "Jumlah Penduduk";
  }

  return {};
}

void PopulationGridTable::SetIndices(std::vector<std::size_t> indices) {
  indices_ = std::move(indices);
}