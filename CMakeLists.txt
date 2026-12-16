cmake_minimum_required(VERSION 3.16)
project(tubes VERSION 1.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

if(NOT EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/3rdparty/cpp-httplib/CMakeLists.txt" OR
   NOT EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/3rdparty/json/CMakeLists.txt")
    find_package(Git QUIET)
    if(GIT_FOUND AND EXISTS "${CMAKE_CURRENT_SOURCE_DIR}/.git")
        message(STATUS "Submodules not found. Initializing and updating...")
        execute_process(
            COMMAND ${GIT_EXECUTABLE} submodule update --init --recursive
            WORKING_DIRECTORY ${CMAKE_CURRENT_SOURCE_DIR}
            RESULT_VARIABLE GIT_SUBMOD_RESULT
        )
        if(NOT GIT_SUBMOD_RESULT EQUAL "0")
            message(FATAL_ERROR "git submodule update --init --recursive failed with ${GIT_SUBMOD_RESULT}, please checkout submodules manually.")
        endif()
    else()
        message(FATAL_ERROR "Submodules are missing and Git was not found. Please download 3rdparty dependencies manually.")
    endif()
endif()


set(JSON_Install OFF CACHE INTERNAL "")

add_subdirectory(3rdparty/cpp-httplib)
add_subdirectory(3rdparty/json)

add_executable(tubes
    src/utility.cpp
    src/callback.cpp
    src/BST.cpp
    src/main.cpp)

target_include_directories(tubes PRIVATE include)

target_link_libraries(tubes PRIVATE httplib::httplib)
target_link_libraries(tubes PRIVATE nlohmann_json::nlohmann_json)

if(WIN32)
  target_compile_definitions(tubes PRIVATE
    _WIN32_WINNT=0x0A00
    WINVER=0x0A00
    WIN32_LEAN_AND_MEAN
  )
endif()