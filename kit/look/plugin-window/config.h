// SPDX-License-Identifier: MIT
// Copyright (c) 2026 conz
// iPlug2's settings for KitPedal, the look kit's demo pedal. Rename it, its IDs and its maker for a plugin of your own:
// the four-letter IDs must be unique to you, and PLUG_WIDTH / PLUG_HEIGHT stay ViewConstants.h's kWindowW / kWindowH.
#define PLUG_NAME "KitPedal"
#define PLUG_MFR "LookKit"
#define PLUG_VERSION_HEX 0x00010000
#define PLUG_VERSION_STR "1.0.0"
#define PLUG_UNIQUE_ID 'KtPd'
#define PLUG_MFR_ID 'LkKt'
#define PLUG_URL_STR ""
#define PLUG_EMAIL_STR ""
#define PLUG_COPYRIGHT_STR "Copyright 2026 LookKit"
#define PLUG_CLASS_NAME KitPedal

#define BUNDLE_NAME "KitPedal"
#define BUNDLE_MFR "LookKit"
#define BUNDLE_DOMAIN "com"

#define SHARED_RESOURCES_SUBPATH "KitPedal"

#define PLUG_CHANNEL_IO "2-2"

#define PLUG_LATENCY 0
#define PLUG_TYPE 0
#define PLUG_DOES_MIDI_IN 0
#define PLUG_DOES_MIDI_OUT 0
#define PLUG_DOES_MPE 0
#define PLUG_DOES_STATE_CHUNKS 0
#define PLUG_HAS_UI 1
#define PLUG_WIDTH 560
#define PLUG_HEIGHT 640
#define PLUG_FPS 60
#define PLUG_SHARED_RESOURCES 0
#define PLUG_HOST_RESIZE 0

#define AUV2_ENTRY KitPedal_Entry
#define AUV2_ENTRY_STR "KitPedal_Entry"
#define AUV2_FACTORY KitPedal_Factory
#define AUV2_VIEW_CLASS KitPedal_View
#define AUV2_VIEW_CLASS_STR "KitPedal_View"

#define AAX_TYPE_IDS 'KPD1'
#define AAX_TYPE_IDS_AUDIOSUITE 'KPA1'
#define AAX_PLUG_MFR_STR "LookKit"
#define AAX_PLUG_NAME_STR "KitPedal\nKPED"
#define AAX_PLUG_CATEGORY_STR "Effect"
#define AAX_DOES_AUDIOSUITE 0

#define VST3_SUBCATEGORY "Fx|Distortion"

#define APP_NUM_CHANNELS 2
#define APP_N_VECTOR_WAIT 0
#define APP_MULT 1
#define APP_COPY_AUV3 0
#define APP_SIGNAL_VECTOR_SIZE 64
