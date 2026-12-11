#ifndef POPULATION_RECORD_HPP_
#define POPULATION_RECORD_HPP_

#include <cstddef>

struct PopulationRecord {
  std::size_t nama_desa_offset;
  unsigned int jumlah_penduduk;
};

#endif // POPULATION_RECORD_HPP_