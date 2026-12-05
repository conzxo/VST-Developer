# SPDX-License-Identifier: MIT
# Copyright (c) 2026 conz
# Puts the plugin window's web folder together: the plugin page, the viewer, ViewConstants.h, look.json with the model
# and controls it names, and the two light maps the viewer loads (the look's setup's). Nothing else of the look folder goes in.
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
file(READ "${LOOK}/look.json" look)

# The light: pedal-top (no "light") is studio/'s two maps; any other setup is its file, the index the viewer reads
# names from, and its two maps from studio/out/<setup>/, made on demand by make_studio.py --setup.
string(JSON light ERROR_VARIABLE no_light GET "${look}" light)
if(no_light OR light STREQUAL "pedal-top")
  file(COPY "${LOOK}/studio/studio_fill.hdr" "${LOOK}/studio/studio_reflect.hdr" DESTINATION "${OUT}/studio")
else()
  set(maps "${LOOK}/studio/out/${light}")
  if(NOT EXISTS "${maps}/studio_fill.hdr" OR NOT EXISTS "${maps}/studio_reflect.hdr")
    message(FATAL_ERROR "This look's light, ${light}, isn't made yet. Run: "
      "python3 -I kit/look/studio/make_studio.py --setup ${light}")
  endif()
  file(COPY "${maps}/studio_fill.hdr" "${maps}/studio_reflect.hdr" DESTINATION "${OUT}/studio/out/${light}")
  file(COPY "${LOOK}/studio/setups/${light}.json" "${LOOK}/studio/setups/index.json"
       DESTINATION "${OUT}/studio/setups")
endif()

foreach(key model controls)
  string(JSON part ERROR_VARIABLE missing GET "${look}" ${key})
  if(NOT missing)
    get_filename_component(dir "${part}" DIRECTORY)
    file(COPY "${LOOK}/${part}" DESTINATION "${OUT}/${dir}")
  endif()
endforeach()
