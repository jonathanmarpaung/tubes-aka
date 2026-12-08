
#include "main_frame.hpp"
#include "running_time_chart.hpp"

#include <wx/button.h>
#include <wx/choice.h>
#include <wx/filedlg.h>
#include <wx/grid.h>
#include <wx/notebook.h>
#include <wx/panel.h>
#include <wx/radiobut.h>
#include <wx/sizer.h>
#include <wx/spinctrl.h>
#include <wx/stattext.h>

MainFrame::MainFrame()
    : wxFrame(nullptr, wxID_ANY, "Analisis Traversal BST Kependudukan (BPS)"),
      file_label_(nullptr), record_count_label_(nullptr),
      status_label_(nullptr), traversal_choice_(nullptr),
      iterative_radio_(nullptr), recursive_radio_(nullptr),
      compare_radio_(nullptr), input_size_(nullptr) {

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

  RunningTimeChart *chart = new RunningTimeChart(right_panel);

  chart_sizer->Add(chart, 1, wxEXPAND | wxALL, FromDIP(6));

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

  wxGrid *grid = new wxGrid(page, wxID_ANY);

  grid->CreateGrid(5, 4);

  grid->SetColLabelValue(0, "Input Size (N)");
  grid->SetColLabelValue(1, "Iteratif (\xB5s)");
  grid->SetColLabelValue(2, "Rekursif (\xB5s)");
  grid->SetColLabelValue(3, "Selisih (\xB5s)");

  const wxString values[5][4] = {{"100", "12", "16", "+4"},
                                 {"500", "48", "65", "+17"},
                                 {"1000", "92", "124", "+32"},
                                 {"2500", "224", "298", "+74"},
                                 {"5000", "442", "575", "+133"}};

  for (int row = 0; row < 5; ++row) {
    for (int col = 0; col < 4; ++col) {
      grid->SetCellValue(row, col, values[row][col]);

      if (row % 2 == 1) {
        grid->SetCellBackgroundColour(row, col, wxColour(245, 245, 245));
      }
    }
  }

  grid->SetRowLabelSize(0);
  grid->SetColLabelSize(FromDIP(30));
  grid->SetDefaultRowSize(FromDIP(28), true);
  grid->SetDefaultCellAlignment(wxALIGN_LEFT, wxALIGN_CENTER);

  grid->SetColLabelAlignment(wxALIGN_LEFT, wxALIGN_CENTER);

  grid->SetColSize(0, FromDIP(200));
  grid->SetColSize(1, FromDIP(200));
  grid->SetColSize(2, FromDIP(200));
  grid->SetColSize(3, FromDIP(200));

  grid->EnableEditing(false);
  grid->EnableGridLines(true);

  layout->Add(grid, 1, wxEXPAND | wxALL, FromDIP(8));

  page->SetSizer(layout);

  return page;
}

wxWindow *MainFrame::CreateReportPage(wxWindow *parent) {
  wxPanel *page = new wxPanel(parent);

  wxBoxSizer *layout = new wxBoxSizer(wxVERTICAL);

  wxGrid *grid = new wxGrid(page, wxID_ANY);

  grid->CreateGrid(5, 4);

  grid->SetColLabelValue(0, "Provinsi");
  grid->SetColLabelValue(1, "Laki-Laki");
  grid->SetColLabelValue(2, "Perempuan");
  grid->SetColLabelValue(3, "Jumlah");

  const wxString values[5][4] = {{"Aceh", "-", "-", "-"},
                                 {"Sumatera Utara", "-", "-", "-"},
                                 {"Sumatera Barat", "-", "-", "-"},
                                 {"Riau", "-", "-", "-"},
                                 {"Jambi", "-", "-", "-"}};

  for (int row = 0; row < 5; ++row) {
    for (int col = 0; col < 4; ++col) {
      grid->SetCellValue(row, col, values[row][col]);

      if (row % 2 == 1) {
        grid->SetCellBackgroundColour(row, col, wxColour(245, 245, 245));
      }
    }
  }

  grid->SetRowLabelSize(0);
  grid->SetColLabelSize(FromDIP(30));
  grid->SetDefaultRowSize(FromDIP(28), true);
  grid->SetDefaultCellAlignment(wxALIGN_LEFT, wxALIGN_CENTER);

  grid->SetColLabelAlignment(wxALIGN_LEFT, wxALIGN_CENTER);

  grid->SetColSize(0, FromDIP(250));
  grid->SetColSize(1, FromDIP(180));
  grid->SetColSize(2, FromDIP(180));
  grid->SetColSize(3, FromDIP(180));

  grid->EnableEditing(false);
  grid->EnableGridLines(true);

  layout->Add(grid, 1, wxEXPAND | wxALL, FromDIP(8));

  page->SetSizer(layout);

  return page;
}

void MainFrame::OnLoadCsv(wxCommandEvent &event) {
  (void)event;

  wxFileDialog dialog(this, "Pilih Dataset BPS", "", "",
                      "CSV files (*.csv)|*.csv|All files (*.*)|*.*",
                      wxFD_OPEN | wxFD_FILE_MUST_EXIST);

  if (dialog.ShowModal() != wxID_OK) {
    return;
  }

  file_label_->SetLabel(dialog.GetFilename());

  record_count_label_->SetLabel("Jumlah data: belum dihitung");

  status_label_->SetLabel("Status: File berhasil dipilih");

  SetStatusText("File CSV dipilih.");

  Layout();
}

void MainFrame::OnRun(wxCommandEvent &event) {
  (void)event;

  SetStatusText("Algoritma BST belum dihubungkan.");
}

void MainFrame::OnReset(wxCommandEvent &event) {
  (void)event;

  traversal_choice_->SetSelection(0);

  iterative_radio_->SetValue(false);
  recursive_radio_->SetValue(false);
  compare_radio_->SetValue(true);

  input_size_->SetValue(5000);

  file_label_->SetLabel("Belum ada dataset");

  record_count_label_->SetLabel("Jumlah data: -");

  status_label_->SetLabel("Status: Dataset belum dimuat");

  SetStatusText("Status: Siap");

  Layout();
}
