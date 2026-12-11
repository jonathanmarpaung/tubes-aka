cmake_minimum_required(VERSION 3.24)

project(Tubes VERSION 1.0.0 LANGUAGES C CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

if(WIN32)
    enable_language(RC)
endif()

set(CMAKE_TLS_VERIFY OFF)

add_subdirectory(core)

set(WXWIDGETS_DIR
  "${CMAKE_CURRENT_SOURCE_DIR}/third_party/wxWidgets"
)

if(NOT EXISTS "${WXWIDGETS_DIR}/CMakeLists.txt")
  find_package(Git REQUIRED)

  execute_process(
    COMMAND
      "${GIT_EXECUTABLE}"
      submodule update --init --recursive -- third_party/wxWidgets

    WORKING_DIRECTORY "${CMAKE_CURRENT_SOURCE_DIR}"

    RESULT_VARIABLE GIT_RESULT
  )

  if(NOT GIT_RESULT EQUAL 0)
    message(FATAL_ERROR
      "Failed to fetch wxWidgets submodule."
    )
  endif()
endif()

if(NOT EXISTS "${WXWIDGETS_DIR}/CMakeLists.txt")
  message(FATAL_ERROR
    "wxWidgets source directory is missing."
  )
endif()

set(wxBUILD_SHARED ON CACHE BOOL "" FORCE)
set(wxBUILD_MONOLITHIC OFF CACHE BOOL "" FORCE)
set(wxBUILD_SAMPLES OFF CACHE STRING "" FORCE)
set(wxBUILD_TESTS OFF CACHE STRING "" FORCE)
set(wxBUILD_DEMOS OFF CACHE BOOL "" FORCE)

add_subdirectory(
  "${WXWIDGETS_DIR}"
  "${CMAKE_BINARY_DIR}/wxWidgets"
  EXCLUDE_FROM_ALL
)

add_executable(tubes
  src/main.cpp
  src/main_frame.cpp
  src/running_time_chart.cpp
  src/population_dataset.cpp
  src/csv_loader.cpp
  src/population_grid_table.cpp
  src/population_sort.cpp
)

target_link_libraries(tubes PRIVATE core)

if(WIN32)
  target_sources(tubes PRIVATE
    src/app.rc
  )

  target_include_directories(tubes PRIVATE
    "${WXWIDGETS_DIR}/include"
  )

  if(MSVC)
    target_link_options(tubes PRIVATE
      "/MANIFEST:NO"
    )
  endif()
endif()

target_link_libraries(tubes PRIVATE
  wx::core
  wx::base
)

set_target_properties(tubes PROPERTIES
  RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/bin/$<CONFIG>"
)

if(WIN32)
  add_custom_command(TARGET tubes POST_BUILD
    COMMAND
      "${CMAKE_COMMAND}" -E copy
      $<TARGET_RUNTIME_DLLS:tubes>
      "$<TARGET_FILE_DIR:tubes>"

    COMMAND_EXPAND_LISTS
  )
endif()
