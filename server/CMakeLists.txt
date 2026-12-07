
cmake_minimum_required(VERSION 3.20)

project(TubesAkaServer VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

set(CMAKE_CXX_STANDARD 23)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

find_package(Git REQUIRED)

execute_process(
    COMMAND
        "${GIT_EXECUTABLE}"
        -C "${CMAKE_CURRENT_SOURCE_DIR}"
        rev-parse --show-toplevel

    OUTPUT_VARIABLE GIT_ROOT
    OUTPUT_STRIP_TRAILING_WHITESPACE
    RESULT_VARIABLE GIT_ROOT_RESULT
)

if(NOT GIT_ROOT_RESULT EQUAL 0)
    message(FATAL_ERROR "Unable to locate Git repository root")
endif()

set(OATPP_SOURCE_DIR
    "${CMAKE_CURRENT_SOURCE_DIR}/vendor/oatpp"
)

file(RELATIVE_PATH OATPP_SUBMODULE_PATH
    "${GIT_ROOT}"
    "${OATPP_SOURCE_DIR}"
)

if(NOT EXISTS "${OATPP_SOURCE_DIR}/CMakeLists.txt")
    execute_process(
        COMMAND
            "${GIT_EXECUTABLE}"
            -C "${GIT_ROOT}"
            submodule update --init --recursive -- "${OATPP_SUBMODULE_PATH}"

        RESULT_VARIABLE OATPP_RESULT
        ERROR_VARIABLE OATPP_ERROR
    )

    if(NOT OATPP_RESULT EQUAL 0)
        message(FATAL_ERROR
            "Failed to initialize oatpp:\n${OATPP_ERROR}"
        )
    endif()
endif()

if(NOT EXISTS "${OATPP_SOURCE_DIR}/CMakeLists.txt")
    message(FATAL_ERROR "Oatpp source directory is missing")
endif()

set(BUILD_SHARED_LIBS OFF CACHE BOOL "" FORCE)
set(OATPP_INSTALL OFF CACHE BOOL "" FORCE)
set(OATPP_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(OATPP_LINK_TEST_LIBRARY OFF CACHE BOOL "" FORCE)

add_subdirectory(
    "${OATPP_SOURCE_DIR}"
    "${CMAKE_CURRENT_BINARY_DIR}/_deps/oatpp"
    EXCLUDE_FROM_ALL
)

add_subdirectory(core)
add_subdirectory(server)
