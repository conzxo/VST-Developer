# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# Puts the plugin window's web folder together: the plugin page, the viewer, ViewConstants.h, look.json with the model
# and controls it names, and the two studio maps the viewer loads. Nothing else of the look folder goes in.
#   cmake -DLOOK=<look folder> -DOUT=<web folder> -P stage-web.cmake
# CMakeLists.txt includes it the same way, with LOOK and OUT set.

foreach(var LOOK OUT)
  if(NOT DEFINED ${var})
    message(FATAL_ERROR "stage-web.cmake needs -D${var}=<folder>")
  endif()
endforeach()

file(REMOVE_RECURSE "${OUT}")
file(MAKE_DIRECTORY "${OUT}")
file(COPY "${CMAKE_CURRENT_LIST_DIR}/web/index.html" DESTINATION "${OUT}")
file(COPY "${LOOK}/viewer" DESTINATION "${OUT}"
     PATTERN ".DS_Store" EXCLUDE PATTERN "__pycache__" EXCLUDE)
file(COPY "${LOOK}/ViewConstants.h" "${LOOK}/look.json" DESTINATION "${OUT}")
file(COPY "${LOOK}/studio/studio_fill.hdr" "${LOOK}/studio/studio_reflect.hdr" DESTINATION "${OUT}/studio")

file(READ "${LOOK}/look.json" look)
foreach(key model controls)
  string(JSON part ERROR_VARIABLE missing GET "${look}" ${key})
  if(NOT missing)
    get_filename_component(dir "${part}" DIRECTORY)
    file(COPY "${LOOK}/${part}" DESTINATION "${OUT}/${dir}")
  endif()
endforeach()
