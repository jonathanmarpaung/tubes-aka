#ifndef POPULATION_DATASET_HPP_
#define POPULATION_DATASET_HPP_

#include "population_record.hpp"

#include <cstddef>
#include <string_view>
#include <vector>

class PopulationDataset {
public:
  void AddRecord(std::string_view nama_desa, unsigned int jumlah_penduduk);

  std::size_t Size() const noexcept;

  const PopulationRecord &GetRecord(std::size_t index) const;

  const char *GetNamaDesa(std::size_t index) const noexcept;

private:
  std::vector<char> name_storage_;
  std::vector<PopulationRecord> records_;
};

#endif