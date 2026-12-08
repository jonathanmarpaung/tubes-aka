#include "main_frame.hpp"

#include <wx/wx.h>

class App : public wxApp {
public:
  bool OnInit() override;
};

bool App::OnInit() {
  MainFrame *frame = new MainFrame();
  frame->Show(true);
  return true;
}

wxIMPLEMENT_APP(App);