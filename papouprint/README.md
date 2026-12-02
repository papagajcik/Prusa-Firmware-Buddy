# PapouPrint OS 0.3.0-dev — MK4S development

Unofficial experimental source. **Not a hardware-validated release. Do not flash.**

Upstream source version: 8.0.2, baseline commit b1043d68be188ad27ea72a14e160140e30e589f0 (not verified as an official release tag).

## Development
Home branding, 21 PNGs, enlarged touch targets, startup progress styling, read-only print statistics, shortcuts to existing UI menus. Original safety logic and printer actions are retained. The companion web application is separate and read-only; see companion/README.md.

## Validation
Use the GitHub Actions workflow on papouprint/0.3.0-dev. It uses Python 3.12 and upstream dependencies, builds the MK4 family with EMPTY bootloader mode, checks that the xBuddy bootloader-update code and BBF payload are absent, runs unit tests and attempts upstream simulator smoke tests with a separate no-bootloader build.

Do not use the historical --bootloader yes build instructions for this project: that mode enables upstream bootloader updating. No hardware-flashable artifact is published by this workflow.

See RELEASE-GATES.md for outstanding checks, official recovery references and limitations. A successful build, signature/checksum inspection or emulator run does not establish hardware safety. The Appendix is irreversible. No changes to the bootloader, heating, motor control, or safety protections are intended.

Upstream license terms remain in effect, including GPLv3 for source code and separate graphics/font terms in LICENSE.md.
