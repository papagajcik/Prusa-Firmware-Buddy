# PapouPrint OS 0.3.0-dev — release readiness

NOT a stable or hardware-validated release. Do not flash a production printer. The original 0.2.0 source and green CI remain available.

## Implemented
- 21 home PNGs, original focus and disabled icons semantics, expanded 112x108 touch targets for icon and label, encoder navigation unchanged.
- Native Info shortcuts to existing messages, PrusaLink and user interface screens; original statistics, safety dialogs, print actions and settings retained.
- Read-only Companion with manual history, cost, inventory, reminders, theme, owner and backups. No print commands.
- Build with upstream EMPTY bootloader mode (existing xBuddy loader, no update). CI checks generated BOOTLOADER_UPDATE=0, absence of bootloader update object, BBF MK4 family header and checksum, and rejects bootloader TLV types 5–8, 11–12 and unknown types. This does not exclude stock ESP/MMU resource updates and does not guarantee flash recovery.
- Baseline and modified builds receive the same checks, including original upstream emulator smoke tests. New results pending.

## Required before 1.0.0
1. Confirm all CI checks on the exact commit. Examine binary size, resource layout, logs and changes against baseline.
2. Run visual emulator tests: boot, menus, focus, touch targets, disabled states, USB, and error visibility. Automated smoke tests are not full emulator or hardware coverage.
3. Finish and validate remaining native UI screens/settings, automatic job history and real PrusaLink integration. Companion stores manual data locally; does not manage printer settings.
4. Qualified independent review and supervised testing on a separate development MK4S. Confirm recovery with official firmware and preserve configuration backups. Do not bypass signature checks or change physical protection without understanding irreversible consequences.
5. Record hardware test results and review before publishing 1.0.0. No production binary is published by this workflow.

Official recovery: https://help.prusa3d.com/article/how-to-downgrade-firmware-core-one-mk4-s-mk3-9-s-mk3-5-s-xl_725930
Official custom firmware guidance: https://help.prusa3d.com/article/flashing-custom-firmware-core-one-l-core-one-mk4-s-mk3-9-s-mk3-5-s_814967

Returning to official firmware is not guaranteed in case of physical damage, boot failure, or flash corruption. A broken Appendix seal cannot be restored by reinstalling software.
