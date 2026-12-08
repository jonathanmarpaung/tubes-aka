
#include <wx/wx.h>

class HelloApp : public wxApp
{
public:
  bool OnInit() override;
};

class HelloFrame : public wxFrame
{
public:
  HelloFrame();
};

bool HelloApp::OnInit()
{
  auto *frame = new HelloFrame();

  frame->Show(true);

  return true;
}

HelloFrame::HelloFrame()
    : wxFrame(
          nullptr,
          wxID_ANY,
          "Hello wxWidgets",
          wxDefaultPosition,
          wxSize(640, 480))
{
  auto *text = new wxStaticText(
      this,
      wxID_ANY,
      "Hello, world!",
      wxDefaultPosition,
      wxDefaultSize,
      wxALIGN_CENTER);

  auto *sizer = new wxBoxSizer(wxVERTICAL);

  sizer->Add(
      text,
      1,
      wxEXPAND | wxALL,
      10);

  SetSizer(sizer);
}

wxIMPLEMENT_APP(HelloApp);
