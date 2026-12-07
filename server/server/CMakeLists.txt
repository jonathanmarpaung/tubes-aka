add_executable(tubes_server
    src/main.cpp
)

target_link_libraries(tubes_server
    PRIVATE
        tubes_core
        oatpp
)

target_compile_features(tubes_server
    PRIVATE
        cxx_std_23
)

set_target_properties(tubes_server PROPERTIES
    OUTPUT_NAME "tubes-server"
    RUNTIME_OUTPUT_DIRECTORY "${PROJECT_SOURCE_DIR}/build"
)

foreach(config IN ITEMS DEBUG RELEASE RELWITHDEBINFO MINSIZEREL)
    set_target_properties(tubes_server PROPERTIES
        "RUNTIME_OUTPUT_DIRECTORY_${config}" "${PROJECT_SOURCE_DIR}/build"
    )
endforeach()