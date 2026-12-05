# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# The engine kit: kit_engine (the engine, plain C++17) and kit_engine_tests (its tests, with the allocation guard).
#   cmake -S . -B build && cmake --build build && ./build/kit_engine_tests
cmake_minimum_required(VERSION 3.20)
project(kit_engine CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)
if(NOT CMAKE_BUILD_TYPE AND NOT CMAKE_CONFIGURATION_TYPES)
  set(CMAKE_BUILD_TYPE Release)
endif()

# The engine. Later parts add their sources here; until then it is headers only.
file(GLOB KIT_ENGINE_SOURCES CONFIGURE_DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/src/*.cpp")
if(KIT_ENGINE_SOURCES)
  add_library(kit_engine STATIC ${KIT_ENGINE_SOURCES})
else()
  add_library(kit_engine INTERFACE)
endif()
target_include_directories(kit_engine INTERFACE "${CMAKE_CURRENT_SOURCE_DIR}/src")
if(KIT_ENGINE_SOURCES)
  target_include_directories(kit_engine PUBLIC "${CMAKE_CURRENT_SOURCE_DIR}/src")
  if(MSVC)
    target_compile_options(kit_engine PRIVATE /W4)
  else()
    target_compile_options(kit_engine PRIVATE -Wall -Wextra)
  endif()
endif()

find_package(Threads REQUIRED)
file(GLOB KIT_ENGINE_TESTS CONFIGURE_DEPENDS "${CMAKE_CURRENT_SOURCE_DIR}/tests/*.cpp")
add_executable(kit_engine_tests ${KIT_ENGINE_TESTS})
target_include_directories(kit_engine_tests PRIVATE "${CMAKE_CURRENT_SOURCE_DIR}/tests")
target_link_libraries(kit_engine_tests PRIVATE kit_engine Threads::Threads)
if(MSVC)
  target_compile_options(kit_engine_tests PRIVATE /W4)
else()
  target_compile_options(kit_engine_tests PRIVATE -Wall -Wextra)
endif()
