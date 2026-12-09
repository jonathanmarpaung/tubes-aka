#ifndef RUNNING_TIME_CHART_HPP_
#define RUNNING_TIME_CHART_HPP_

#include <vector>

#include <wx/panel.h>

#include "benchmark_result.hpp"

class wxPaintEvent;

class RunningTimeChart : public wxPanel {
public:
  explicit RunningTimeChart(wxWindow *parent);

  void SetData(const std::vector<BenchmarkResult> &results);

private:
  std::vector<BenchmarkResult> results_;

  void OnPaint(wxPaintEvent &event);
};

#endif // RUNNING_TIME_CHART_HPP_
