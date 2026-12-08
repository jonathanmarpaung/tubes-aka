#ifndef RUNNING_TIME_CHART_HPP_
#define RUNNING_TIME_CHART_HPP_

#include <wx/panel.h>

class wxPaintEvent;

class RunningTimeChart : public wxPanel {
public:
  explicit RunningTimeChart(wxWindow *parent);

private:
  void OnPaint(wxPaintEvent &event);
};

#endif // RUNNING_TIME_CHART_HPP_
