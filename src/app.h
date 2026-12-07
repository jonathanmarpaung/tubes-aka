#ifndef APP_H
#define APP_H

#include <SDL3/SDL.h>
#include <imgui.h>

struct App
{
  SDL_Window *window;
  SDL_GLContext gl_context;

  ImGuiStyle base_style;

  float ui_scale;

  bool running;

  bool sdl_initialized;
  bool imgui_context_created;
  bool imgui_sdl3_initialized;
  bool imgui_opengl3_initialized;
};

void app_init_state(App *app);

bool app_init(App *app, const char *title, int width, int height);

void app_run(App *app, void (*draw_gui)(App *app));

void app_quit(App *app);

void app_shutdown(App *app);

float app_get_ui_scale(App *app);

#endif
