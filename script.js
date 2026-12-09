const toast = document.querySelector("#toast");
const command = document.querySelector("#install-command");

const releases = window.ELF_RELEASES || [];
const latest = releases[0];

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function formatDate(isoDate) {
    return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-US", {
        month: "short", day: "numeric", year: "numeric"
    });
}

function installCommandFor(fileName) {
    if (fileName.endsWith(".dmg")) return `open ${fileName}`;
    if (fileName.endsWith(".exe")) return `start ${fileName}`;
    return `chmod +x ${fileName} && ./${fileName}`;
}

function statusClass(status) {
    if (status === "Released") return "ok";
    if (status === "Testing") return "gray";
    if (status === "Discontinued") return "discontinued-status";
    return "warn";
}

function setText(selector, text) {
    document.querySelectorAll(selector).forEach((el) => { el.textContent = text; });
}

function renderHero() {
    const name = `${latest.version} ${latest.channel}`;
    setText("[data-release='eyebrow']", `Testing phase: ELF ${name}`);
    setText("[data-release='version']", name);
    setText("[data-release='date']", formatDate(latest.date));
    setText("[data-release='commit']", latest.commit || "");
    document.querySelector("[data-release='commit-wrap']").hidden = !latest.commit;
}

function renderDownloads() {
    document.querySelectorAll("[data-platform]").forEach((card) => {
        const download = latest.downloads[card.dataset.platform] || {};
        const button = card.querySelector("[data-download]");
        const sizeTag = card.querySelector("[data-size]");

        const discontinued = download.status === "Discontinued";
        card.classList.toggle("discontinued", discontinued);

        sizeTag.textContent = download.size || "";
        sizeTag.hidden = !download.size;

        if (download.file) {
            const fileName = download.file.split("/").pop();
            button.href = download.file;
            button.setAttribute("download", fileName);
            button.dataset.download = fileName;
            button.removeAttribute("aria-disabled");
            button.classList.remove("disabled");
        } else {
            button.removeAttribute("href");
            button.setAttribute("aria-disabled", "true");
            button.classList.add("disabled");
            button.textContent = discontinued ? "Discontinued" : "Coming soon";
        }

        const status = card.dataset.platform;
        setText(`[data-status='${status}']`, download.status || "Unreleased");
        document.querySelectorAll(`[data-status='${status}']`).forEach((el) => {
            el.className = statusClass(download.status);
        });
    });

    const macFile = latest.downloads.macos && latest.downloads.macos.file;
    if (macFile) command.textContent = installCommandFor(macFile.split("/").pop());

    const checksum = document.querySelector("[data-status='checksum']");
    checksum.textContent = latest.checksum ? "Published" : "Unpublished";
    checksum.className = latest.checksum ? "ok" : "warn";
}

function renderReleaseNotes() {
    setText("[data-release='title']", `ELF ${latest.version} ${latest.channel}`);
    setText("[data-release='summary']", latest.summary);

    const list = document.querySelector("#release-list");
    list.innerHTML = "";
    releases.forEach((release) => {
        release.notes.forEach((note, noteIndex) => {
            const item = document.createElement("li");
            item.innerHTML = `
                <button class="release-item" type="button">
                    <span class="release-badge"></span>
                    <span class="release-item-text"><strong></strong><span></span></span>
                    <span class="release-item-version"><span class="version-label"></span><code class="mono-chip"></code></span>
                </button>`;
            const button = item.querySelector("button");
            button.querySelector(".release-badge").textContent = note.type;
            button.querySelector("strong").textContent = note.title;
            button.querySelector(".release-item-text span").textContent = note.text;
            button.querySelector(".version-label").textContent = `v${release.version} ›`;
            const commitChip = button.querySelector(".release-item-version .mono-chip");
            commitChip.textContent = release.commit || "";
            commitChip.hidden = !release.commit;
            button.setAttribute("aria-label", `${note.title}, version ${release.version}. Show release details`);
            button.addEventListener("click", () => openReleaseDialog(release, noteIndex));
            list.appendChild(item);
        });
    });
}

const PLATFORM_NAMES = { macos: "macOS", windows: "Windows", linux: "Linux" };
const dialog = document.querySelector("#release-dialog");

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function openReleaseDialog(release, highlightIndex) {
    const isLatest = release === latest;
    document.querySelector("#release-dialog-channel").textContent =
        `${release.channel}${isLatest ? " · Latest release" : ""}`;
    document.querySelector("#release-dialog-title").textContent = `ELF ${release.version}`;
    document.querySelector("#release-dialog-summary").textContent = release.summary || "";

    const downloads = release.downloads || {};
    const platforms = Object.keys(downloads).filter((key) => downloads[key].file);
    const facts = [
        ["Version", release.version],
        ["Channel", release.channel],
        ["Release date", formatDate(release.date)],
        ["Commit", release.commit || "—", true],
        ["Platforms", platforms.length ? platforms.map((p) => PLATFORM_NAMES[p] || p).join(", ") : "None published"],
        ["Changes", String(release.notes.length)]
    ];
    const factList = document.querySelector("#release-dialog-facts");
    factList.innerHTML = "";
    facts.forEach(([label, value, mono]) => {
        const row = el("div");
        const dd = el("dd");
        dd.appendChild(mono && release.commit ? el("code", "mono-chip", value) : document.createTextNode(value));
        row.append(el("dt", "", label), dd);
        factList.appendChild(row);
    });

    document.querySelector("#release-dialog-checksum-wrap").hidden = !release.checksum;
    document.querySelector("#release-dialog-checksum").textContent = release.checksum || "";
    const mainFile = downloads.macos && downloads.macos.file;
    document.querySelector("#release-dialog-checksum-file").textContent =
        mainFile ? `· ${mainFile.split("/").pop()}` : "";

    const changes = document.querySelector("#release-dialog-changes");
    changes.innerHTML = "";
    release.notes.forEach((note, index) => {
        const item = el("li", index === highlightIndex ? "highlight" : "");
        const head = el("div", "change-head");
        head.append(el("span", "release-badge", note.type), el("strong", "", note.title), el("span", "change-version", release.version));
        item.append(head, el("p", "", note.text));
        if (note.details && note.details.length) {
            const bullets = el("ul");
            note.details.forEach((detail) => bullets.appendChild(el("li", "", detail)));
            item.appendChild(bullets);
        }
        changes.appendChild(item);
    });

    const issues = release.knownIssues || [];
    document.querySelector("#release-dialog-issues-wrap").hidden = issues.length === 0;
    const issueList = document.querySelector("#release-dialog-issues");
    issueList.innerHTML = "";
    issues.forEach((issue) => issueList.appendChild(el("li", "", issue)));

    const tbody = document.querySelector("#release-dialog-downloads");
    tbody.innerHTML = "";
    const keys = Object.keys(downloads);
    if (!keys.length) {
        const row = el("tr");
        const cell = el("td", "muted", "No downloads are archived for this version.");
        cell.colSpan = 5;
        row.appendChild(cell);
        tbody.appendChild(row);
    }
    keys.forEach((key) => {
        const download = downloads[key];
        const row = el("tr");
        const fileCell = el("td");
        if (download.file) {
            const link = el("a", "", download.file.split("/").pop());
            link.href = download.file;
            link.setAttribute("download", "");
            fileCell.appendChild(link);
        } else {
            fileCell.append(el("span", "muted", "Not available"));
        }
        row.append(
            el("td", "", PLATFORM_NAMES[key] || key),
            fileCell,
            el("td", "", download.size || "—"),
            el("td", "", download.requires || "—"),
            el("td", statusClass(download.status), download.status || "Unreleased")
        );
        tbody.appendChild(row);
    });

    dialog.showModal();
    const highlighted = changes.querySelector(".highlight");
    if (highlighted) highlighted.scrollIntoView({ block: "nearest" });
}

document.querySelector("#copy-checksum").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(document.querySelector("#release-dialog-checksum").textContent);
        showToast("Checksum copied.");
    } catch {
        showToast("Copy unavailable in this preview.");
    }
});

dialog.querySelector("[data-close-dialog]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
});

if (latest) {
    renderHero();
    renderDownloads();
    renderReleaseNotes();
}

document.querySelectorAll("[data-download]").forEach((button) => {
    button.addEventListener("click", (event) => {
        if (!button.hasAttribute("href")) {
            event.preventDefault();
            showToast(button.closest(".discontinued")
                ? "This platform has been discontinued."
                : "This platform isn't available yet.");
            return;
        }
        const fileName = button.dataset.download;
        command.textContent = installCommandFor(fileName);
        showToast(`Downloading ${fileName}…`);
    });
});

document.querySelector("#copy-command").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(command.textContent);
        showToast("Install command copied.");
    } catch {
        showToast("Copy unavailable in this preview.");
    }
});
