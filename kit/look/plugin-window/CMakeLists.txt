# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# KitPedal, the look kit's demo pedal in a plugin window, built against your own iPlug2 (nothing of iPlug2 ships here).
#   cmake -S . -B build -DIPLUG2_DIR=/path/to/iPlug2 -DCMAKE_BUILD_TYPE=Release && cmake --build build
# build.sh does that. iPlug2 reads a plugin's resources from <project>/resources and puts resources/web/<path> into the
# bundle at the same path, so the project is put together in the build folder first: these sources, iPlug2's own
# template resources for a web-view plugin (from your copy, renamed KitPedal) and the web folder (stage-web.cmake).
cmake_minimum_required(VERSION 3.19)
project(KitPedal VERSION 1.0.0)

if(NOT DEFINED IPLUG2_DIR OR NOT EXISTS "${IPLUG2_DIR}/iPlug2.cmake")
  message(FATAL_ERROR "Set IPLUG2_DIR to your iPlug2 folder (the one holding iPlug2.cmake).")
endif()
set(LOOK_DIR "${CMAKE_CURRENT_SOURCE_DIR}/.." CACHE PATH "The look folder whose model the window shows")
set(KIT_FORMATS APP VST3 CACHE STRING "The formats to build: APP VST3, plus AU when asked")
set(ENGINE_SRC "${CMAKE_CURRENT_SOURCE_DIR}/../../engine/src" CACHE PATH "The engine kit's sources the pedal plays through")

include(${IPLUG2_DIR}/iPlug2.cmake)
find_package(iPlug2 REQUIRED)

set(STAGE "${CMAKE_BINARY_DIR}/KitPedal")
file(MAKE_DIRECTORY "${STAGE}/resources")
file(COPY KitPedal.h KitPedal.cpp KitPedalMac.mm config.h "${LOOK_DIR}/ViewConstants.h" DESTINATION "${STAGE}")
file(GLOB KIT_ENGINE_FILES LIST_DIRECTORIES false "${ENGINE_SRC}/*.h" "${ENGINE_SRC}/*.cpp")
if(NOT KIT_ENGINE_FILES)
  message(FATAL_ERROR "No engine in ${ENGINE_SRC}: the pedal plays through the engine kit (kit/engine).")
endif()
file(COPY ${KIT_ENGINE_FILES} DESTINATION "${STAGE}")

set(TEMPLATE "${IPLUG2_DIR}/Examples/IPlugWebUI/resources")
if(NOT EXISTS "${TEMPLATE}/resource.h")
  message(FATAL_ERROR "No ${TEMPLATE}: KitPedal takes its template resources from iPlug2's IPlugWebUI example.")
endif()
file(GLOB template_files LIST_DIRECTORIES false "${TEMPLATE}/*")
foreach(from ${template_files})
  get_filename_component(name "${from}" NAME)
  string(REPLACE "IPlugWebUI" "KitPedal" to "${STAGE}/resources/${name}")
  if(name MATCHES "\\.(plist|xib|storyboard|rc|rc_mac_dlg|rc_mac_menu|h|xml)$")
    file(READ "${from}" text)
    string(REPLACE "IPlugWebUI" "KitPedal" text "${text}")
    string(REPLACE "AcmeInc" "LookKit" text "${text}")
    string(REPLACE "Acme Inc" "LookKit" text "${text}")
    string(REPLACE "Copyright 2025" "Copyright 2026" text "${text}")
    string(REPLACE "hnve" "KtPd" text "${text}")
    file(WRITE "${to}" "${text}")
  else()
    configure_file("${from}" "${to}" COPYONLY)
  endif()
endforeach()

set(LOOK "${LOOK_DIR}")
set(OUT "${STAGE}/resources/web")
include(${CMAKE_CURRENT_SOURCE_DIR}/stage-web.cmake)
file(GLOB_RECURSE KIT_WEB LIST_DIRECTORIES false "${OUT}/*")

set(KIT_SOURCES KitPedal.cpp KitPedal.h config.h resources/resource.h KitEngine.cpp KitEngine.h)
if(APPLE)
  list(APPEND KIT_SOURCES KitPedalMac.mm)
endif()
file(WRITE "${STAGE}/CMakeLists.txt" [=[
iplug_add_plugin(KitPedal
  SOURCES ${KIT_SOURCES}
  WEB_RESOURCES ${KIT_WEB}
  UI WEBVIEW
  FORMATS ${KIT_FORMATS}
)
if(APPLE)
  foreach(target KitPedal-app KitPedal-vst3 KitPedal-au)
    if(TARGET ${target})
      target_link_libraries(${target} PRIVATE "-framework WebKit")
    endif()
  endforeach()
endif()
]=])
add_subdirectory("${STAGE}" "${CMAKE_BINARY_DIR}/KitPedal-build")
