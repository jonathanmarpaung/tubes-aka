#include "main_frame.hpp"

#include "csv_loader.hpp"
#include "population_grid_table.hpp"
#include "population_sort.hpp"
#include "running_time_chart.hpp"

#include <algorithm>
#include <exception>
#include <filesystem>
#include <string>
#include <utility>
#include <vector>

#include <wx/button.h>
#include <wx/choice.h>
#include <wx/filedlg.h>
#include <wx/grid.h>
#include <wx/msgdlg.h>
#include <wx/notebook.h>
#include <wx/panel.h>
#include <wx/radiobut.h>
#include <wx/sizer.h>
#include <wx/spinctrl.h>
#include <wx/stattext.h>

namespace {

void ResizeGridRows(wxGrid *grid, int row_count) {
  const int current_count = grid->GetNumberRows();

  if (current_count > row_count) {
    grid->DeleteRows(row_count, current_count - row_count);
  } else if (current_count < row_count) {
    grid->AppendRows(row_count - current_count);
  }
}

} // namespace

MainFrame::MainFrame()
    : wxFrame(nullptr, wxID_ANY, "Analisis Traversal BST Kependudukan (BPS)"),
      selected_count_(0), report_table_(nullptr), file_label_(nullptr),
      record_count_label_(nullptr), status_label_(nullptr),
      traversal_choice_(nullptr), iterative_radio_(nullptr),
      recursive_radio_(nullptr), compare_radio_(nullptr), input_size_(nullptr),
      chart_(nullptr), comparison_grid_(nullptr), report_grid_(nullptr) {

  SetSize(FromDIP(wxSize(1200, 720)));
  SetMinSize(FromDIP(wxSize(1050, 700)));

  const int gap = FromDIP(12);

  wxPanel *main_panel = new wxPanel(this);

  wxBoxSizer *main_sizer = new wxBoxSizer(wxHORIZONTAL);

  wxPanel *left_panel = new wxPanel(main_panel);

  wxBoxSizer *left_sizer = new wxBoxSizer(wxVERTICAL);

  left_sizer->Add(CreateDatasetSection(left_panel), 0, wxEXPAND | wxBOTTOM,
                  gap);

  left_sizer->Add(CreateConfigurationSection(left_panel), 1, wxEXPAND);

  left_panel->SetSizer(left_sizer);
  left_panel->SetMinSize(wxSize(FromDIP(300), -1));

  wxPanel *right_panel = new wxPanel(main_panel);

  wxBoxSizer *right_sizer = new wxBoxSizer(wxVERTICAL);

  wxStaticBoxSizer *chart_sizer = new wxStaticBoxSizer(
      wxVERTICAL, right_panel, "Grafik Perbandingan Running Time");

  chart_ = new RunningTimeChart(right_panel);

  chart_sizer->Add(chart_, 1, wxEXPAND | wxALL, FromDIP(6));

  right_sizer->Add(chart_sizer, 3, wxEXPAND | wxBOTTOM, gap);

  wxNotebook *result_notebook = new wxNotebook(right_panel, wxID_ANY);

  result_notebook->AddPage(CreateComparisonPage(result_notebook),
                           "Tabel Perbandingan Running Time", true);

  result_notebook->AddPage(CreateReportPage(result_notebook),
                           "Laporan Wilayah Terurut");

  right_sizer->Add(result_notebook, 2, wxEXPAND);

  right_panel->SetSizer(right_sizer);

  main_sizer->Add(left_panel, 0, wxEXPAND | wxALL, gap);

  main_sizer->Add(right_panel, 1, wxEXPAND | wxTOP | wxRIGHT | wxBOTTOM, gap);

  main_panel->SetSizer(main_sizer);

  CreateStatusBar();
  SetStatusText("Status: Siap");
}

wxSizer *MainFrame::CreateDatasetSection(wxWindow *parent) {
  const int gap = FromDIP(10);

  wxStaticBoxSizer *section =
      new wxStaticBoxSizer(wxVERTICAL, parent, "Dataset BPS");

  wxButton *load_button = new wxButton(parent, wxID_ANY, "Muat CSV BPS");

  file_label_ = new wxStaticText(parent, wxID_ANY, "Belum ada dataset");

  record_count_label_ = new wxStaticText(parent, wxID_ANY, "Jumlah data: -");

  status_label_ =
      new wxStaticText(parent, wxID_ANY, "Status: Dataset belum dimuat");

  section->Add(load_button, 0, wxEXPAND | wxALL, gap);

  section->Add(file_label_, 0, wxLEFT | wxRIGHT | wxBOTTOM, gap);

  section->Add(record_count_label_, 0, wxLEFT | wxRIGHT | wxBOTTOM, gap);

  section->Add(status_label_, 0, wxLEFT | wxRIGHT | wxBOTTOM, gap);

  load_button->Bind(wxEVT_BUTTON, &MainFrame::OnLoadCsv, this);

  return section;
}

wxSizer *MainFrame::CreateConfigurationSection(wxWindow *parent) {
  const int gap = FromDIP(10);

  wxStaticBoxSizer *section =
      new wxStaticBoxSizer(wxVERTICAL, parent, "Konfigurasi");

  wxBoxSizer *layout = new wxBoxSizer(wxVERTICAL);

  layout->Add(new wxStaticText(parent, wxID_ANY, "Jenis Traversal:"), 0,
              wxBOTTOM, FromDIP(5));

  wxArrayString traversal_options;

  traversal_options.Add("Inorder (Kecil ke Besar)");
  traversal_options.Add("Preorder");
  traversal_options.Add("Postorder");

  traversal_choice_ = new wxChoice(parent, wxID_ANY, wxDefaultPosition,
                                   wxDefaultSize, traversal_options);

  traversal_choice_->SetSelection(0);

  layout->Add(traversal_choice_, 0, wxEXPAND | wxBOTTOM, gap);

  layout->Add(new wxStaticText(parent, wxID_ANY, "Metode:"), 0, wxBOTTOM,
              FromDIP(5));

  iterative_radio_ =
      new wxRadioButton(parent, wxID_ANY, "Iteratif", wxDefaultPosition,
                        wxDefaultSize, wxRB_GROUP);

  recursive_radio_ = new wxRadioButton(parent, wxID_ANY, "Rekursif");

  compare_radio_ = new wxRadioButton(parent, wxID_ANY, "Bandingkan Keduanya");

  compare_radio_->SetValue(true);

  layout->Add(iterative_radio_, 0, wxBOTTOM, FromDIP(5));

  layout->Add(recursive_radio_, 0, wxBOTTOM, FromDIP(5));

  layout->Add(compare_radio_, 0, wxBOTTOM, gap);

  layout->Add(new wxStaticText(parent, wxID_ANY, "Input Size (N):"), 0,
              wxBOTTOM, FromDIP(5));

  input_size_ = new wxSpinCtrl(parent, wxID_ANY, "5000", wxDefaultPosition,
                               wxDefaultSize, wxSP_ARROW_KEYS, 1, 100000, 5000);

  layout->Add(input_size_, 0, wxEXPAND | wxBOTTOM, gap);

  wxBoxSizer *button_sizer = new wxBoxSizer(wxHORIZONTAL);

  wxButton *run_button = new wxButton(parent, wxID_ANY, "Jalankan");

  wxButton *reset_button = new wxButton(parent, wxID_ANY, "Reset");

  run_button->SetBackgroundColour(wxColour(0, 120, 215));
  run_button->SetForegroundColour(wxColour(255, 255, 255));

  button_sizer->Add(run_button, 1, wxEXPAND | wxRIGHT, FromDIP(8));

  button_sizer->Add(reset_button, 1, wxEXPAND);

  layout->Add(button_sizer, 0, wxEXPAND | wxTOP, gap);

  section->Add(layout, 1, wxEXPAND | wxALL, gap);

  run_button->Bind(wxEVT_BUTTON, &MainFrame::OnRun, this);

  reset_button->Bind(wxEVT_BUTTON, &MainFrame::OnReset, this);

  return section;
}

wxWindow *MainFrame::CreateComparisonPage(wxWindow *parent) {
  wxPanel *page = new wxPanel(parent);

  wxBoxSizer *layout = new wxBoxSizer(wxVERTICAL);

  comparison_grid_ = new wxGrid(page, wxID_ANY);

  comparison_grid_->CreateGrid(0, 4);

  comparison_grid_->SetColLabelValue(0, "Input Size (N)");

  comparison_grid_->SetColLabelValue(
      1, wxString::FromUTF8("Iteratif (\xC2\xB5s)"));

  comparison_grid_->SetColLabelValue(
      2, wxString::FromUTF8("Rekursif (\xC2\xB5s)"));

  comparison_grid_->SetColLabelValue(3,
                                     wxString::FromUTF8("Selisih (\xC2\xB5s)"));

  comparison_grid_->SetRowLabelSize(0);
  comparison_grid_->SetColLabelSize(FromDIP(36));
  comparison_grid_->SetDefaultRowSize(FromDIP(28), true);

  comparison_grid_->SetColSize(0, FromDIP(160));
  comparison_grid_->SetColSize(1, FromDIP(160));
  comparison_grid_->SetColSize(2, FromDIP(160));
  comparison_grid_->SetColSize(3, FromDIP(160));

  comparison_grid_->SetDefaultCellAlignment(wxALIGN_RIGHT, wxALIGN_CENTER);

  comparison_grid_->EnableEditing(false);
  comparison_grid_->EnableGridLines(true);

  layout->Add(comparison_grid_, 1, wxEXPAND | wxALL, FromDIP(8));

  page->SetSizer(layout);

  return page;
}

void MainFrame::SetBenchmarkResults(
    const std::vector<BenchmarkResult> &results) {
  const int row_count = static_cast<int>(results.size());

  comparison_grid_->BeginBatch();

  ResizeGridRows(comparison_grid_, row_count);

  for (int row = 0; row < row_count; ++row) {
    const BenchmarkResult &result = results[row];

    const double difference = result.recursive_us - result.iterative_us;

    comparison_grid_->SetCellValue(row, 0,
                                   wxString::Format("%d", result.input_size));

    comparison_grid_->SetCellValue(
        row, 1, wxString::Format("%.2f", result.iterative_us));

    comparison_grid_->SetCellValue(
        row, 2, wxString::Format("%.2f", result.recursive_us));

    comparison_grid_->SetCellValue(row, 3,
                                   wxString::Format("%+.2f", difference));

    if (row % 2 == 1) {
      for (int col = 0; col < 4; ++col) {
        comparison_grid_->SetCellBackgroundColour(row, col,
                                                  wxColour(245, 245, 245));
      }
    }
  }

  comparison_grid_->EndBatch();
  comparison_grid_->ForceRefresh();

  chart_->SetData(results);
}

wxWindow *MainFrame::CreateReportPage(wxWindow *parent) {
  wxPanel *page = new wxPanel(parent);

  wxBoxSizer *layout = new wxBoxSizer(wxVERTICAL);

  report_grid_ = new wxGrid(page, wxID_ANY);

  report_table_ = new PopulationGridTable(&dataset_);

  report_grid_->SetTable(report_table_, true);

  report_grid_->SetRowLabelSize(0);
  report_grid_->SetColLabelSize(FromDIP(36));
  report_grid_->SetDefaultRowSize(FromDIP(28), true);

  report_grid_->SetColSize(0, FromDIP(400));
  report_grid_->SetColSize(1, FromDIP(180));

  report_grid_->SetDefaultCellAlignment(wxALIGN_LEFT, wxALIGN_CENTER);

  report_grid_->EnableEditing(false);
  report_grid_->EnableGridLines(true);

  layout->Add(report_grid_, 1, wxEXPAND | wxALL, FromDIP(8));

  page->SetSizer(layout);

  return page;
}

void MainFrame::SetReportOrder(std::vector<std::size_t> indices) {
  if (report_grid_ == nullptr || report_table_ == nullptr) {
    return;
  }

  const int old_count = report_table_->GetNumberRows();

  report_grid_->BeginBatch();

  if (old_count > 0) {
    report_table_->SetIndices({});

    wxGridTableMessage deleted(report_table_, wxGRIDTABLE_NOTIFY_ROWS_DELETED,
                               0, old_count);

    report_grid_->ProcessTableMessage(deleted);
  } else {
    report_table_->SetIndices({});
  }

  if (!indices.empty()) {
    const int new_count = static_cast<int>(indices.size());

    report_table_->SetIndices(std::move(indices));

    wxGridTableMessage appended(report_table_, wxGRIDTABLE_NOTIFY_ROWS_APPENDED,
                                new_count, -1);

    report_grid_->ProcessTableMessage(appended);
  }

  report_grid_->EndBatch();
  report_grid_->ForceRefresh();
}

const PopulationDataset &MainFrame::GetDataset() const noexcept {
  return dataset_;
}

std::size_t MainFrame::GetSelectedCount() const noexcept {
  return selected_count_;
}

bool MainFrame::LoadSelectedDataset() {
  if (csv_path_.empty()) {
    wxMessageBox("Pilih file CSV terlebih dahulu.", "Dataset Belum Dipilih",
                 wxOK | wxICON_WARNING, this);

    return false;
  }

  const std::size_t requested =
      static_cast<std::size_t>(input_size_->GetValue());

  PopulationDataset loaded;
  std::string error;

  if (!LoadPopulationCsv(csv_path_, requested, loaded, error)) {
    wxMessageBox(wxString::FromUTF8(error.c_str()), "Gagal Membaca CSV",
                 wxOK | wxICON_ERROR, this);

    return false;
  }

  if (loaded.Size() == 0) {
    wxMessageBox("Tidak ada record yang berhasil dimuat.", "Dataset Kosong",
                 wxOK | wxICON_WARNING, this);

    return false;
  }

  std::vector<std::size_t> sorted_indices;

  try {
    sorted_indices = SortPopulationIndices(loaded, loaded.Size());
  } catch (const std::exception &exception) {
    wxMessageBox(exception.what(), "Gagal Mengurutkan Data",
                 wxOK | wxICON_ERROR, this);

    return false;
  }

  SetReportOrder({});

  dataset_ = std::move(loaded);
  selected_count_ = dataset_.Size();

  SetReportOrder(std::move(sorted_indices));

  input_size_->SetValue(static_cast<int>(selected_count_));

  record_count_label_->SetLabel(wxString::Format(
      "Data dimuat: %llu", static_cast<unsigned long long>(selected_count_)));

  status_label_->SetLabel("Status: Dataset berhasil dimuat");

  SetStatusText("Dataset berhasil dimuat dan diurutkan.");

  return true;
}

void MainFrame::OnLoadCsv(wxCommandEvent &event) {
  (void)event;

  wxFileDialog dialog(this, "Pilih Dataset BPS", "", "",
                      "CSV files (*.csv)|*.csv|All files (*.*)|*.*",
                      wxFD_OPEN | wxFD_FILE_MUST_EXIST);

  if (dialog.ShowModal() != wxID_OK) {
    return;
  }

  csv_path_ = dialog.GetPath().ToStdWstring();

  SetReportOrder({});

  dataset_ = PopulationDataset{};
  selected_count_ = 0;

  file_label_->SetLabel(dialog.GetFilename());
  record_count_label_->SetLabel("Data belum dimuat");
  status_label_->SetLabel("Status: CSV dipilih");

  SetStatusText("CSV dipilih. Tekan Jalankan untuk memuat dataset.");

  Layout();
}

void MainFrame::OnRun(wxCommandEvent &event) {
  (void)event;

  if (!LoadSelectedDataset()) {
    return;
  }

  const PopulationDataset &dataset = dataset_;
  const std::size_t n = selected_count_;

  SetStatusText("Dataset siap untuk diproses.");

  // Bagian benchmark milikmu dimulai di sini.
}

void MainFrame::OnReset(wxCommandEvent &event) {
  (void)event;

  csv_path_.clear();

  SetReportOrder({});

  dataset_ = PopulationDataset{};
  selected_count_ = 0;

  traversal_choice_->SetSelection(0);

  iterative_radio_->SetValue(false);
  recursive_radio_->SetValue(false);
  compare_radio_->SetValue(true);

  input_size_->SetValue(5000);

  file_label_->SetLabel("Belum ada dataset");

  record_count_label_->SetLabel("Jumlah data: -");

  status_label_->SetLabel("Status: Dataset belum dimuat");

  std::vector<BenchmarkResult> empty_benchmark;
  SetBenchmarkResults(empty_benchmark);

  SetStatusText("Status: Siap");

  Layout();
}