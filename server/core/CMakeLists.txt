add_library(tubes_core STATIC
    src/message.cpp
)

target_include_directories(tubes_core
    PUBLIC
        "${CMAKE_CURRENT_SOURCE_DIR}/include"
)

target_compile_features(tubes_core
    PUBLIC
        cxx_std_23
)