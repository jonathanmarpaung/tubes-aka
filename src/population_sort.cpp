#include "population_sort.hpp"

#include <algorithm>
#include <numeric>
#include <stdexcept>

std::vector<std::size_t> SortPopulationIndices(const PopulationDataset &dataset,
                                               std::size_t count) {
  if (count > dataset.Size()) {
    throw std::out_of_range("Population count exceeds dataset size.");
  }

  std::vector<std::size_t> indices(count);

  std::iota(indices.begin(), indices.end(), 0);

  std::sort(indices.begin(), indices.end(),
            [&dataset](std::size_t a, std::size_t b) {
              const unsigned int lhs = dataset.GetRecord(a).jumlah_penduduk;

              const unsigned int rhs = dataset.GetRecord(b).jumlah_penduduk;

              if (lhs != rhs) {
                return lhs < rhs;
              }

              return a < b;
            });

  return indices;
}