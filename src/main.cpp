#include "app.h"

#include <imgui.h>

static bool show_demo_window = true;
static bool enabled = true;

static int counter = 0;

static float volume = 0.5f;

static void draw_gui(App *app)
{
  ImGui::Begin("Control Panel");

  ImGui::Text("Welcome to Dear ImGui!");

  ImGui::Separator();

  ImGui::Text(
      "UI Scale: %.2f",
      app_get_ui_scale(app));

  ImGui::Checkbox("Enable Feature", &enabled);

  ImGui::SliderFloat(
      "Volume",
      &volume,
      0.0f,
      1.0f);

  if (ImGui::Button("Click Me"))
  {
    counter++;
  }

  ImGui::SameLine();

  ImGui::Text("Counter: %d", counter);

  ImGui::Checkbox(
      "Show Demo",
      &show_demo_window);

  if (ImGui::Button("Quit"))
  {
    app_quit(app);
  }

  ImGui::End();

  if (show_demo_window)
  {
    ImGui::ShowDemoWindow(&show_demo_window);
  }
}

int main(void)
{
  App app = {};

  if (!app_init(&app, "My GUI Application", 1280, 720))
  {
    app_shutdown(&app);
    return 1;
  }

  app_run(&app, draw_gui);

  app_shutdown(&app);

  return 0;
}