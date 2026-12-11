#include "population_dataset.hpp"

void PopulationDataset::AddRecord(std::string_view nama_desa,
                                  unsigned int jumlah_penduduk) {
  const std::size_t offset = name_storage_.size();

  name_storage_.insert(name_storage_.end(), nama_desa.begin(), nama_desa.end());

  name_storage_.push_back('\0');

  records_.push_back(
      {.nama_desa_offset = offset, .jumlah_penduduk = jumlah_penduduk});
}

std::size_t PopulationDataset::Size() const noexcept { return records_.size(); }

const PopulationRecord &PopulationDataset::GetRecord(std::size_t index) const {
  return records_.at(index);
}

const char *PopulationDataset::GetNamaDesa(std::size_t index) const noexcept {
  if (index >= records_.size()) {
    return nullptr;
  }

  return name_storage_.data() + records_[index].nama_desa_offset;
}