
#include "running_time_chart.hpp"

#include <array>

#include <wx/dc.h>
#include <wx/dcbuffer.h>
#include <wx/graphics.h>

RunningTimeChart::RunningTimeChart(wxWindow *parent)
    : wxPanel(parent, wxID_ANY) {
  SetBackgroundStyle(wxBG_STYLE_PAINT);
  SetMinSize(FromDIP(wxSize(500, 260)));

  Bind(wxEVT_PAINT, &RunningTimeChart::OnPaint, this);
}

void RunningTimeChart::SetData(const std::vector<BenchmarkResult> &results) {
  results_ = results;
  Refresh();
}

void RunningTimeChart::OnPaint(wxPaintEvent &event) {
  wxAutoBufferedPaintDC dc(this);

  dc.SetBackground(wxBrush(wxColour(255, 255, 255)));
  dc.Clear();

  const wxSize size = GetClientSize();

  const int left_margin = FromDIP(65);
  const int right_margin = FromDIP(125);
  const int top_margin = FromDIP(25);
  const int bottom_margin = FromDIP(55);

  const int plot_width = size.GetWidth() - left_margin - right_margin;

  const int plot_height = size.GetHeight() - top_margin - bottom_margin;

  if (plot_width < 100 || plot_height < 100) {
    return;
  }

  if (results_.empty()) {
    dc.SetTextForeground(wxColour(120, 120, 120));
    dc.DrawText("Belum ada data benchmark", FromDIP(20), FromDIP(20));
    return;
  }

  const int plot_left = left_margin;
  const int plot_top = top_margin;
  const int plot_right = plot_left + plot_width;
  const int plot_bottom = plot_top + plot_height;

  double max_time = 0.0;

  for (const BenchmarkResult &result : results_) {
    max_time =
        std::max(max_time, std::max(result.iterative_us, result.recursive_us));
  }

  const double raw_step = std::max(max_time / 5.0, 1.0);

  const double magnitude = std::pow(10.0, std::floor(std::log10(raw_step)));

  const double normalized = raw_step / magnitude;

  const double nice_factor = normalized <= 1.0   ? 1.0
                             : normalized <= 2.0 ? 2.0
                             : normalized <= 5.0 ? 5.0
                                                 : 10.0;

  const double tick_step = nice_factor * magnitude;

  const double axis_max =
      std::max(tick_step, std::ceil(max_time / tick_step) * tick_step);

  const wxColour grid_color(225, 225, 225);
  const wxColour axis_color(150, 150, 150);
  const wxColour text_color(35, 35, 35);

  const wxColour iterative_color(65, 130, 190);
  const wxColour recursive_color(220, 85, 70);

  dc.SetTextForeground(text_color);

  const int tick_count = static_cast<int>(std::round(axis_max / tick_step));

  for (int i = 0; i <= tick_count; ++i) {
    const double value = i * tick_step;

    const int y =
        plot_bottom - static_cast<int>(value / axis_max * plot_height);

    dc.SetPen(wxPen(grid_color, 1));
    dc.DrawLine(plot_left, y, plot_right, y);

    const wxString label = wxString::Format("%.0f", value);

    const wxSize label_size = dc.GetTextExtent(label);

    dc.DrawText(label, plot_left - FromDIP(10) - label_size.x,
                y - label_size.y / 2);
  }

  const std::size_t label_step =
      std::max<std::size_t>(1, (results_.size() + 5) / 6);

  for (std::size_t i = 0; i < results_.size(); ++i) {
    if (i % label_step != 0 && i != results_.size() - 1) {
      continue;
    }

    const int x = results_.size() == 1
                      ? plot_left + plot_width / 2
                      : plot_left + static_cast<int>(i * plot_width /
                                                     (results_.size() - 1));

    dc.SetPen(wxPen(grid_color, 1));
    dc.DrawLine(x, plot_top, x, plot_bottom);

    const wxString label = wxString::Format("%d", results_[i].input_size);

    const wxSize label_size = dc.GetTextExtent(label);

    dc.DrawText(label, x - label_size.x / 2, plot_bottom + FromDIP(10));
  }

  dc.SetPen(wxPen(axis_color, 1));

  dc.DrawLine(plot_left, plot_top, plot_left, plot_bottom);

  dc.DrawLine(plot_left, plot_bottom, plot_right, plot_bottom);

  dc.DrawText("Input Size (N)", plot_left + plot_width / 2 - FromDIP(40),
              size.GetHeight() - FromDIP(28));

  dc.DrawRotatedText(wxString::FromUTF8("Waktu (\xC2\xB5s)"), FromDIP(8),
                     plot_top + plot_height / 2 + FromDIP(35), 90);

  const auto draw_series = [&](bool recursive, const wxColour &color) {
    dc.SetPen(wxPen(color, FromDIP(3)));
    dc.SetBrush(wxBrush(color));

    wxPoint previous;

    for (std::size_t i = 0; i < results_.size(); ++i) {
      const double value =
          recursive ? results_[i].recursive_us : results_[i].iterative_us;

      const int x = results_.size() == 1
                        ? plot_left + plot_width / 2
                        : plot_left + static_cast<int>(i * plot_width /
                                                       (results_.size() - 1));

      const int y =
          plot_bottom - static_cast<int>(value / axis_max * plot_height);

      const wxPoint current(x, y);

      if (i > 0) {
        dc.DrawLine(previous, current);
      }

      dc.DrawCircle(current, FromDIP(5));

      previous = current;
    }
  };

  draw_series(false, iterative_color);
  draw_series(true, recursive_color);

  const int legend_x = plot_right + FromDIP(20);
  const int legend_y = plot_top + FromDIP(10);
  const int marker_size = FromDIP(14);

  dc.SetPen(*wxTRANSPARENT_PEN);

  dc.SetBrush(wxBrush(iterative_color));

  dc.DrawRectangle(legend_x, legend_y, marker_size, marker_size);

  dc.DrawText("Iteratif", legend_x + marker_size + FromDIP(8),
              legend_y - FromDIP(2));

  dc.SetBrush(wxBrush(recursive_color));

  dc.DrawRectangle(legend_x, legend_y + FromDIP(32), marker_size, marker_size);

  dc.DrawText("Rekursif", legend_x + marker_size + FromDIP(8),
              legend_y + FromDIP(30));
}
