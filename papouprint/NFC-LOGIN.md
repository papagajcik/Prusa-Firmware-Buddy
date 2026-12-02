# NFC operator sign-in — proposed architecture, not implemented
MK4S uses ST25DV64K as an RF tag, not a passive-card reader. Existing src/common/nfc.cpp handles Wi-Fi NDEF provisioning. Keep that path intact.
- Phone reads a printer-specific HTTPS URL from a dedicated NDEF record, then authenticates on a trusted service.
- Service issues a short-lived, single-use, printer-bound challenge; require explicit local confirmation before pairing an operator session.
- Use authenticated transport and server-side expiry/replay protection. Never treat a tag UID or static NFC text as a password.
- Operator attribution is informational initially. Do not gate emergency stop, thermal protection, calibration, or recovery. Never interrupt a running job on logout.
- Offline and unregistered devices remain usable with unattributed jobs.
- Companion is currently localhost-only and read-only; mobile auth requires a separate authenticated service and printer-side integration.
- Emulator may not model NFC or touch hardware; verify on real MK4S before release.
