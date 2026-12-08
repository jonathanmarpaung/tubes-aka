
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

  const int plot_left = left_margin;
  const int plot_top = top_margin;
  const int plot_right = plot_left + plot_width;
  const int plot_bottom = plot_top + plot_height;

  constexpr std::array<int, 5> input_sizes = {100, 500, 1000, 2500, 5000};

  constexpr std::array<int, 5> iterative_times = {12, 48, 92, 224, 442};

  constexpr std::array<int, 5> recursive_times = {16, 65, 124, 298, 575};

  constexpr int max_time = 600;

  const wxColour grid_color(225, 225, 225);
  const wxColour axis_color(150, 150, 150);
  const wxColour text_color(35, 35, 35);

  const wxColour iterative_color(65, 130, 190);
  const wxColour recursive_color(220, 85, 70);

  dc.SetTextForeground(text_color);

  for (int tick = 0; tick <= max_time; tick += 100) {
    const int y = plot_bottom - tick * plot_height / max_time;

    dc.SetPen(wxPen(grid_color, 1));
    dc.DrawLine(plot_left, y, plot_right, y);

    const wxString label = wxString::Format("%d", tick);

    const wxSize label_size = dc.GetTextExtent(label);

    dc.DrawText(label, plot_left - FromDIP(10) - label_size.x,
                y - label_size.y / 2);
  }

  for (std::size_t i = 0; i < input_sizes.size(); ++i) {
    const int x = plot_left + static_cast<int>(i) * plot_width /
                                  static_cast<int>(input_sizes.size() - 1);

    dc.SetPen(wxPen(grid_color, 1));
    dc.DrawLine(x, plot_top, x, plot_bottom);

    const wxString label = wxString::Format("%d", input_sizes[i]);

    const wxSize label_size = dc.GetTextExtent(label);

    dc.DrawText(label, x - label_size.x / 2, plot_bottom + FromDIP(10));
  }

  dc.SetPen(wxPen(axis_color, 1));
  dc.DrawLine(plot_left, plot_top, plot_left, plot_bottom);
  dc.DrawLine(plot_left, plot_bottom, plot_right, plot_bottom);

  dc.DrawText("Input Size (N)", plot_left + plot_width / 2 - FromDIP(40),
              size.GetHeight() - FromDIP(28));

  dc.DrawRotatedText("Waktu (\xB5s)", FromDIP(8),
                     plot_top + plot_height / 2 + FromDIP(35), 90);

  const auto draw_series = [&](const std::array<int, 5> &values,
                               const wxColour &color) {
    dc.SetPen(wxPen(color, FromDIP(3)));
    dc.SetBrush(wxBrush(color));

    wxPoint previous;

    for (std::size_t i = 0; i < values.size(); ++i) {
      const int x = plot_left + static_cast<int>(i) * plot_width /
                                    static_cast<int>(values.size() - 1);

      const int y = plot_bottom - values[i] * plot_height / max_time;

      const wxPoint current(x, y);

      if (i > 0) {
        dc.DrawLine(previous, current);
      }

      dc.DrawCircle(current, FromDIP(5));

      previous = current;
    }
  };

  draw_series(iterative_times, iterative_color);
  draw_series(recursive_times, recursive_color);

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
