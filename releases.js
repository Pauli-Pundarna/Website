/*
 * ELF release data — the ONLY place version numbers live.
 *
 * To publish a new version:
 *   1. Copy the first entry below, paste it at the TOP of the list.
 *   2. Change version, channel, date, summary and notes.
 *   3. Update the downloads (file path, size, status) for that version.
 *
 * The newest release is always the first entry. Everything on the page
 * (hero, version strip, download buttons, install command, release notes,
 * build status, release detail popup) is generated from this list by script.js.
 *
 * Fields per release:
 *   version, channel, date (YYYY-MM-DD), summary
 *   notes:       list of changes. Each has type, title, text and optional
 *                "details" (bullet points shown in the release detail popup).
 *   knownIssues: optional list of strings shown in the popup.
 *   downloads:   per platform { file, size, status, requires }.
 *                A download without "file" shows as "Coming soon".
 *   commit:      short git hash (first 7 characters) of the app source the
 *                build was made from. Get it with: git log -1 --format=%h
 *   checksum:    SHA-256 fingerprint of the main installer, or null.
 *                Get it with: shasum -a 256 path/to/installer.dmg
 *
 * Note types: "New", "Fix", "Release", "Change" (any short word works).
 * Download status: "Released", "Testing", "Unreleased", or "Discontinued".
 */
window.ELF_RELEASES = [
    {
        version: "1.0.2",
        channel: "Public Alpha",
        date: "2026-12-09",
        commit: "88528d2", // TODO: hash of the commit Voice-Changer-phase1.dmg was built from
        summary: "Public build of ELF: a working macOS prototype with working audio playback.",
        notes: [
            {
                type: "New",
                title: "Switched language",
                text: "The application has been moved from Swift to Python.",
                details: [
                    "Python based macOS application.",
                    "Distributed as a DMG installer for public testing.",
                    "Introduced in version 1.0.2."
                ]
            },
            {
                type: "Removed",
                title: "Linux support discontinued",
                text: "The planned Linux (AppImage) build has been dropped. ELF focuses on macOS and Windows.",
                details: [
                    "No Linux downloads will be published.",
                    "Discontinued in version 1.0.2."
                ]
            }
        ],
        knownIssues: [
            "A few presets are similar to others."
        ],
        downloads: {
            macos:   { file: "ELF-Installer-DMG/Voice-Changer-phase1.dmg", size: "15.2 MB", status: "Testing", requires: "macOS 13 or later" },
            windows: { status: "Unreleased", requires: "Windows 10 or later" },
            linux:   { status: "Discontinued" }
        },
        checksum: "b83f689a3a020939362057ce8776e103f1f9da958c9ac7c5b828f60293d34916"
    },
    {
        version: "1.0.1",
        channel: "Public Alpha",
        date: "2026-12-07",
        commit: null, // TODO: hash of the commit Voice-Changer-phase1.dmg was built from
        summary: "First public build of ELF: a working macOS prototype with working audio playback.",
        notes: [
            {
                type: "New",
                title: "Switched language",
                text: "The application has been moved from Swift to Python.",
                details: [
                    "Python based macOS application.",
                    "Distributed as a DMG installer for public testing.",
                    "Introduced in version 1.0.2."
                ]
            },
            {
                type: "New",
                title: "Working macOS prototype",
                text: "First version of ELF that can be downloaded, installed and run on a Mac.",
                details: [
                    "Native macOS (Swift) application.",
                    "Distributed as a DMG installer for public testing.",
                    "Introduced in version 1.0.1."
                ]
            },
            {
                type: "New",
                title: "Working audio playback",
                text: "ELF can now play audio back through your selected output device.",
                details: [
                    "Audio playback works end to end in the prototype.",
                    "Introduced in version 1.0.1."
                ]
            }
        ],
        knownIssues: [
            "The app cannot access the devices microphone. Therefore audio playback is unavailable in current release."
        ],
        downloads: {
            macos:   { file: "ELF-Installer-DMG/Voice-Changer-phase1.dmg", size: "15.2 MB", status: "Testing", requires: "macOS 13 or later" },
            windows: { status: "Unreleased", requires: "Windows 10 or later" },
            linux:   { status: "Unreleased" }
        },
        checksum: "b83f689a3a020939362057ce8776e103f1f9da958c9ac7c5b828f60293d34916"
    },
    {
        version: "1.0.0",
        channel: "Early Alpha",
        date: "2026-08-25",
        summary: "Internal testing build.",
        notes: [
            { type: "Release", title: "Preset launcher", text: "Clean, Deep, Robot, Whisper, and Radio voice profiles." },
            { type: "Fix", title: "Audio setup checks", text: "Detects missing virtual device permissions before first use." },
            { type: "Release", title: "Linux package", text: "Early AppImage build for compatibility testing." }
        ],
        downloads: {}
    }
];
