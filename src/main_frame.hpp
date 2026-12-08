#ifndef MAIN_FRAME_HPP_
#define MAIN_FRAME_HPP_

#include <wx/frame.h>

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

private:
  wxStaticText *file_label_;
  wxStaticText *record_count_label_;
  wxStaticText *status_label_;

  wxChoice *traversal_choice_;

  wxRadioButton *iterative_radio_;
  wxRadioButton *recursive_radio_;
  wxRadioButton *compare_radio_;

  wxSpinCtrl *input_size_;

  wxSizer *CreateDatasetSection(wxWindow *parent);
  wxSizer *CreateConfigurationSection(wxWindow *parent);

  wxWindow *CreateComparisonPage(wxWindow *parent);
  wxWindow *CreateReportPage(wxWindow *parent);

  void OnLoadCsv(wxCommandEvent &event);
  void OnRun(wxCommandEvent &event);
  void OnReset(wxCommandEvent &event);
};

#endif // MAIN_FRAME_HPP_
