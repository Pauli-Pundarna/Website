# Website

Hemsida för gymnasiearbetet

---

## Note to self: publishing a new release

All version info lives in **`releases.js`**. Never edit version numbers, dates, sizes or download links in `index.html`, because `script.js` fills them in from `releases.js`.

### Checklist

1. **Commit the app code first.** In the app repo (`ELF Voice Changer macOS`), make sure `git status` is clean, so the build matches a real commit.
2. **Build the installer** and name it `ELF-<version>-<channel>-<platform>.<ext>`, e.g. `ELF-1.0.2-alpha-macOS.dmg`.
   - Watch out for double extensions (`.dmg.dmg`). Turn on Finder → Settings → Advanced → "Show all filename extensions".
3. **Put it in `ELF-Installer-DMG/`.** `.gitignore` only lets `.dmg` files through from that folder.
4. **Collect the numbers:**

   ```bash
   # In the app repo: short commit hash
   git log -1 --format=%h

   # In the Website repo: checksum (SHA-256 fingerprint of the file)
   shasum -a 256 ELF-Installer-DMG/ELF-<version>-alpha-macOS.dmg

   # File size
   ls -lh ELF-Installer-DMG/
   ```

5. **Add a new entry at the TOP of `releases.js`.** Copy the previous entry, then update:
   - `version`, `channel`, `date` (format `YYYY-MM-DD`), `summary`
   - `commit`: the hash from step 4
   - `checksum`: the full SHA-256 from step 4
   - `notes`: one item per change (`type`, `title`, `text`, plus `details` bullet points)
   - `knownIssues`, if there are any
   - `downloads`: `file` path, `size`, `status` (`Released` / `Testing` / `Unreleased`), `requires`
6. **Check the site locally.** Open `index.html` and check that:
   - the hero, version strip and Build hash show the new version
   - the download button gets the new file, and the downloaded file opens
   - clicking a release note opens the detail window with the correct commit, checksum and downloads
7. **Commit and push the website.**

### Rules to keep it professional

- **Rebuilt the DMG? Recompute the checksum.** Any rebuild changes it, even from the same code. A checksum that doesn't match makes the release look tampered with.
- **The commit hash must match the code the build came from.** Don't build from uncommitted changes.
- **Versioning:** `MAJOR.MINOR.PATCH`
  - PATCH (1.0.**1**): bug fixes
  - MINOR (1.**1**.0): new features
  - MAJOR (**2**.0.0): big or breaking changes
- **Never change an old release entry** except to fix typos. Old notes are history.
- **Write release notes for users.** Say what changed and why it matters, in plain language. Put the technical detail in `details`.
- **Keep the sizes real.** Take them from the actual file, never guess.
- **Don't link an installer that doesn't exist yet.** Leave out `file`, and the button shows "Coming soon".
- **Unsigned app:** until the app is signed and notarized by Apple, keep the "right-click → Open" known issue on every macOS release.
