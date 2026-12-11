#ifndef MAIN_FRAME_HPP_
#define MAIN_FRAME_HPP_

#include "benchmark_result.hpp"
#include "population_dataset.hpp"

#include <cstddef>
#include <filesystem>
#include <vector>


#include <wx/frame.h>

class RunningTimeChart;
class PopulationGridTable;
class wxGrid;
class wxChoice;
class wxCommandEvent;
class wxRadioButton;
class wxSizer;
class wxSpinCtrl;
class wxStaticText;
class wxWindow;

class MainFrame : public wxFrame {
public:
  MainFrame();

  void SetBenchmarkResults(const std::vector<BenchmarkResult> &results);

  const PopulationDataset &GetDataset() const noexcept;

  std::size_t GetSelectedCount() const noexcept;

private:
  PopulationDataset dataset_;
  std::size_t selected_count_;
  wxGrid *report_grid_;

  PopulationGridTable *report_table_;

  wxStaticText *file_label_;
  wxStaticText *record_count_label_;
  wxStaticText *status_label_;

  wxChoice *traversal_choice_;

  wxRadioButton *iterative_radio_;
  wxRadioButton *recursive_radio_;
  wxRadioButton *compare_radio_;

  wxSpinCtrl *input_size_;

  RunningTimeChart *chart_;

  wxGrid *comparison_grid_;

  std::filesystem::path csv_path_;

  wxSizer *CreateDatasetSection(wxWindow *parent);
  wxSizer *CreateConfigurationSection(wxWindow *parent);

  wxWindow *CreateComparisonPage(wxWindow *parent);
  wxWindow *CreateReportPage(wxWindow *parent);

  void SetReportOrder(std::vector<std::size_t> indices);

  bool LoadSelectedDataset();

  void OnLoadCsv(wxCommandEvent &event);
  void OnRun(wxCommandEvent &event);
  void OnReset(wxCommandEvent &event);
};

#endif