
#include "app.h"

#include <math.h>

#include <SDL3/SDL_opengl.h>

#include <imgui_impl_sdl3.h>
#include <imgui_impl_opengl3.h>

#define APP_TARGET_FPS 60

void app_init_state(App *app)
{
  app->window = NULL;
  app->gl_context = NULL;

  app->ui_scale = 1.0f;

  app->running = false;

  app->sdl_initialized = false;
  app->imgui_context_created = false;
  app->imgui_sdl3_initialized = false;
  app->imgui_opengl3_initialized = false;
}

static bool app_init_opengl_attributes(void)
{
#if defined(__APPLE__)
  const int gl_major = 3;
  const int gl_minor = 2;

  if (!SDL_GL_SetAttribute(
          SDL_GL_CONTEXT_FLAGS,
          SDL_GL_CONTEXT_FORWARD_COMPATIBLE_FLAG))
  {
    return false;
  }

  const int gl_profile = SDL_GL_CONTEXT_PROFILE_CORE;
  const char *glsl_version = "#version 150";

#else
  const int gl_major = 3;
  const int gl_minor = 0;

  const int gl_profile = SDL_GL_CONTEXT_PROFILE_CORE;
  const char *glsl_version = "#version 130";
#endif

  if (!SDL_GL_SetAttribute(
          SDL_GL_CONTEXT_PROFILE_MASK,
          gl_profile))
  {
    return false;
  }

  if (!SDL_GL_SetAttribute(
          SDL_GL_CONTEXT_MAJOR_VERSION,
          gl_major))
  {
    return false;
  }

  if (!SDL_GL_SetAttribute(
          SDL_GL_CONTEXT_MINOR_VERSION,
          gl_minor))
  {
    return false;
  }

  if (!SDL_GL_SetAttribute(SDL_GL_DOUBLEBUFFER, 1))
  {
    return false;
  }

  if (!SDL_GL_SetAttribute(SDL_GL_DEPTH_SIZE, 24))
  {
    return false;
  }

  if (!SDL_GL_SetAttribute(SDL_GL_STENCIL_SIZE, 8))
  {
    return false;
  }

  return true;
}

static bool app_create_window(
    App *app,
    const char *title,
    int width,
    int height)
{
  if (!app_init_opengl_attributes())
  {
    SDL_Log("OpenGL attributes: %s", SDL_GetError());
    return false;
  }

  float scale = 1.0f;

  SDL_DisplayID display_id = SDL_GetPrimaryDisplay();

  if (display_id != 0)
  {
    float display_scale =
        SDL_GetDisplayContentScale(display_id);

    if (display_scale > 0.0f)
    {
      scale = display_scale;
    }
  }

  int window_width = (int)lroundf(width * scale);
  int window_height = (int)lroundf(height * scale);

  SDL_WindowFlags flags =
      SDL_WINDOW_OPENGL |
      SDL_WINDOW_RESIZABLE |
      SDL_WINDOW_HIGH_PIXEL_DENSITY |
      SDL_WINDOW_HIDDEN;

  app->window = SDL_CreateWindow(
      title,
      window_width,
      window_height,
      flags);

  if (app->window == NULL)
  {
    SDL_Log("SDL_CreateWindow: %s", SDL_GetError());
    return false;
  }

  app->gl_context = SDL_GL_CreateContext(app->window);

  if (app->gl_context == NULL)
  {
    SDL_Log("SDL_GL_CreateContext: %s", SDL_GetError());
    return false;
  }

  if (!SDL_GL_MakeCurrent(app->window, app->gl_context))
  {
    SDL_Log("SDL_GL_MakeCurrent: %s", SDL_GetError());
    return false;
  }

  if (!SDL_GL_SetSwapInterval(1))
  {
    SDL_Log("VSync unavailable: %s", SDL_GetError());
  }

  SDL_SetWindowPosition(
      app->window,
      SDL_WINDOWPOS_CENTERED,
      SDL_WINDOWPOS_CENTERED);

  return true;
}

static bool app_init_imgui(App *app)
{
  IMGUI_CHECKVERSION();

  ImGui::CreateContext();

  app->imgui_context_created = true;

  ImGui::GetIO().ConfigFlags |=
      ImGuiConfigFlags_NavEnableKeyboard;

  ImGui::StyleColorsDark();

  // Base style customization.
  ImGui::GetStyle().WindowRounding = 6.0f;
  ImGui::GetStyle().FrameRounding = 4.0f;
  ImGui::GetStyle().GrabRounding = 4.0f;

  app->base_style = ImGui::GetStyle();

  if (!ImGui_ImplSDL3_InitForOpenGL(
          app->window,
          app->gl_context))
  {
    SDL_Log("ImGui SDL3 initialization failed");
    return false;
  }

  app->imgui_sdl3_initialized = true;

#if defined(__APPLE__)
  const char *glsl_version = "#version 150";
#else
  const char *glsl_version = "#version 130";
#endif

  if (!ImGui_ImplOpenGL3_Init(glsl_version))
  {
    SDL_Log("ImGui OpenGL3 initialization failed");
    return false;
  }

  app->imgui_opengl3_initialized = true;

  return true;
}

static void app_update_ui_scale(App *app)
{
  float display_scale =
      SDL_GetWindowDisplayScale(app->window);

  float pixel_density =
      SDL_GetWindowPixelDensity(app->window);

  if (display_scale <= 0.0f || pixel_density <= 0.0f)
  {
    return;
  }

  float scale = display_scale / pixel_density;

  if (fabsf(scale - app->ui_scale) < 0.001f)
  {
    return;
  }

  ImGui::GetStyle() = app->base_style;

  ImGui::GetStyle().ScaleAllSizes(scale);
  ImGui::GetStyle().FontScaleDpi = scale;

  app->ui_scale = scale;
}

bool app_init(
    App *app,
    const char *title,
    int width,
    int height)
{
  if (app == NULL || title == NULL)
  {
    return false;
  }

  app_init_state(app);

  if (!SDL_Init(SDL_INIT_VIDEO))
  {
    SDL_Log("SDL_Init: %s", SDL_GetError());
    return false;
  }

  app->sdl_initialized = true;

  if (!app_create_window(app, title, width, height))
  {
    return false;
  }

  if (!app_init_imgui(app))
  {
    return false;
  }

  app->running = true;

  app_update_ui_scale(app);

  SDL_ShowWindow(app->window);

  return true;
}

void app_run(App *app, void (*draw_gui)(App *app))
{
  if (app == NULL || !app->running || draw_gui == NULL)
  {
    return;
  }

  const Uint64 frame_duration_ns =
      SDL_NS_PER_SECOND / APP_TARGET_FPS;

  while (app->running)
  {
    const Uint64 frame_start_ns = SDL_GetTicksNS();

    SDL_Event event;

    while (SDL_PollEvent(&event))
    {
      ImGui_ImplSDL3_ProcessEvent(&event);

      if (event.type == SDL_EVENT_QUIT)
      {
        app_quit(app);
      }

      if (event.type == SDL_EVENT_WINDOW_CLOSE_REQUESTED &&
          event.window.windowID == SDL_GetWindowID(app->window))
      {
        app_quit(app);
      }
    }

    if (!app->running)
    {
      break;
    }

    app_update_ui_scale(app);

    if (SDL_GetWindowFlags(app->window) & SDL_WINDOW_MINIMIZED)
    {
      SDL_Delay(10);
      continue;
    }

    ImGui_ImplOpenGL3_NewFrame();
    ImGui_ImplSDL3_NewFrame();

    ImGui::NewFrame();

    draw_gui(app);

    ImGui::Render();

    int framebuffer_width = 0;
    int framebuffer_height = 0;

    if (SDL_GetWindowSizeInPixels(
            app->window,
            &framebuffer_width,
            &framebuffer_height))
    {
      if (framebuffer_width > 0 && framebuffer_height > 0)
      {
        glViewport(
            0,
            0,
            framebuffer_width,
            framebuffer_height);

        glClearColor(0.10f, 0.10f, 0.12f, 1.0f);

        glClear(GL_COLOR_BUFFER_BIT);

        ImGui_ImplOpenGL3_RenderDrawData(
            ImGui::GetDrawData());

        SDL_GL_SwapWindow(app->window);
      }
    }

    const Uint64 frame_end_ns = SDL_GetTicksNS();

    const Uint64 elapsed_ns =
        frame_end_ns - frame_start_ns;

    if (elapsed_ns < frame_duration_ns)
    {
      const Uint64 remaining_ns =
          frame_duration_ns - elapsed_ns;

      SDL_DelayPrecise(remaining_ns);
    }
  }
}

void app_quit(App *app)
{
  if (app != NULL)
  {
    app->running = false;
  }
}

float app_get_ui_scale(App *app)
{
  if (app == NULL)
  {
    return 1.0f;
  }

  return app->ui_scale;
}

void app_shutdown(App *app)
{
  if (app == NULL)
  {
    return;
  }

  app->running = false;

  if (app->gl_context != NULL && app->window != NULL)
  {
    SDL_GL_MakeCurrent(app->window, app->gl_context);
  }

  if (app->imgui_opengl3_initialized)
  {
    ImGui_ImplOpenGL3_Shutdown();
    app->imgui_opengl3_initialized = false;
  }

  if (app->imgui_sdl3_initialized)
  {
    ImGui_ImplSDL3_Shutdown();
    app->imgui_sdl3_initialized = false;
  }

  if (app->imgui_context_created)
  {
    ImGui::DestroyContext();
    app->imgui_context_created = false;
  }

  if (app->gl_context != NULL)
  {
    SDL_GL_DestroyContext(app->gl_context);
    app->gl_context = NULL;
  }

  if (app->window != NULL)
  {
    SDL_DestroyWindow(app->window);
    app->window = NULL;
  }

  if (app->sdl_initialized)
  {
    SDL_Quit();
    app->sdl_initialized = false;
  }
}
