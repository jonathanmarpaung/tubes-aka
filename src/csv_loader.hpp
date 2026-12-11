#ifndef CSV_LOADER_HPP_
#define CSV_LOADER_HPP_

#include "population_dataset.hpp"

#include <cstddef>
#include <filesystem>
#include <string>

bool LoadPopulationCsv(const std::filesystem::path &path, std::size_t limit,
                       PopulationDataset &dataset, std::string &error);

#endif