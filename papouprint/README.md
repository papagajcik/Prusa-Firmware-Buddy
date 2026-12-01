# PapouPrint OS 0.1.0-alpha — MK4S development

**EXPERIMENTAL SOURCE ONLY — DO NOT FLASH.** This is an unofficial fork, not a Prusa release. The upstream `version.txt` reports 8.0.2; the baseline is commit `b1043d68be188ad27ea72a14e160140e30e589f0` (not a verified official release tag).

## Native changes
- MK4-family home title and purple title accent.
- Original menu actions, footer, dialogs, printing engine and safety code retained.
- MK4S uses the upstream `mk4` build preset. No bootloader modifications or signature bypasses.

## Build on a development computer
Install Python 3 and requests, then from repository root:
```sh
python3 utils/build.py --preset mk4 --build-type release --bootloader yes
python3 utils/build_tests.py --run
```
Build output is under build/products. Do not copy any output to the printer. CI compilation is not hardware validation.

## Acceptance gates (all pending)
1. Compile unmodified baseline and modified branch with identical tools.
2. Run upstream unit tests and audit diff against baseline.
3. Review flash/RAM usage and UI rendering, encoder, touch, USB, disabled states, dialogs and emergency/error visibility.
4. Qualified supervised hardware testing on a separate development printer, with original protections and known recovery procedure. No unsupervised printing during development.
5. Explicit approval before any hardware release.

## Feature backlog
| Feature | Status |
| --- | --- |
| Native home branding | Source implemented; not compiled |
| Full layout, icons, startup screen | Pending |
| User/printer name, light/dark theme, favorites | Pending native implementation |
| Print history, cost, filament inventory, maintenance | Companion prototype only; pending real data and validation |
| Web administration, notifications, Home Assistant, fleet, backup | Companion prototype/planned integration; pending real device validation |

Network integration should use read-only PrusaLink initially. Do not store API credentials in Git, publish firmware binaries or modify temperature, motion, bootloader, watchdog or error handling as part of this UI work.

Upstream license terms remain in effect, including GPLv3 for source code and separate graphics/font terms in LICENSE.md.
