#ifndef POPULATION_GRID_TABLE_HPP_
#define POPULATION_GRID_TABLE_HPP_

#include "population_dataset.hpp"

#include <wx/grid.h>

#include <cstddef>
#include <vector>

class PopulationGridTable : public wxGridTableBase {
public:
  explicit PopulationGridTable(const PopulationDataset *dataset);

  int GetNumberRows() override;
  int GetNumberCols() override;

  wxString GetValue(int row, int col) override;
  void SetValue(int row, int col, const wxString &value) override;

  wxString GetColLabelValue(int col) override;

  void SetIndices(std::vector<std::size_t> indices);

private:
  const PopulationDataset *dataset_;
  std::vector<std::size_t> indices_;
};

#endif