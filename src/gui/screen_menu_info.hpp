/// @file
#pragma once

#include <basic_screen_menu.hpp>
#include "MItem_menus.hpp"
#include <screen_menu_statistics.hpp>
#include <option/signature_oak.h>

using ScreenMenuInfo__ = BasicScreenMenu<
    MI_STATISTICS,
#if PRINTER_TYPE == 1 && PRINTER_VERSION == 4 && !SIGNATURE_OAK()
    // Direct access to existing, upstream screens; no extra hardware commands.
    MI_MESSAGES,
    MI_PRUSALINK,
    MI_USER_INTERFACE,
#endif
    MI_NETWORK_STATUS,
    MI_SENSOR_INFO,
    MI_VERSION_INFO,
    MI_HELP_FW_UPDATE>;

class ScreenMenuInfo final : public ScreenMenuInfo__ {
public:
    ScreenMenuInfo();
};
