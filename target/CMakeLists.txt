add_library(target STATIC
  src/create_tree.cpp
  src/create_node.cpp
  src/insert_node.cpp
  src/preorder_rekursif.cpp
  src/inorder_rekursif.cpp
  src/postorder_rekursif.cpp
  src/print_reversed_edge.cpp
  src/preorder_iteratif.cpp
  src/inorder_iteratif.cpp
  src/postorder_iteratif.cpp
)

target_include_directories(target
  PUBLIC
    $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
    $<INSTALL_INTERFACE:include>
  PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}/include
)