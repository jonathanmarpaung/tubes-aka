#ifndef POPULATION_SORT_HPP_
#define POPULATION_SORT_HPP_

#include "population_dataset.hpp"

#include <cstddef>
#include <vector>

std::vector<std::size_t> SortPopulationIndices(const PopulationDataset &dataset,
                                               std::size_t count);

#endif // POPULATION_SORT_HPP_