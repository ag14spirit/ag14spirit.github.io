// Share, QR, video and offline behavior for the digital business card.
const url = new URL(".", location.href).href; // canonical card URL, no hash/query
const dialog = document.getElementById("share-dialog");
const qr = document.getElementById("qr");
const qrNote = document.getElementById("qr-note");
const status = document.getElementById("copy-status");

function openDialog() {
  status.textContent = "";
  dialog.showModal();
}

document.getElementById("show-qr").addEventListener("click", openDialog);

document.getElementById("share").addEventListener("click", async () => {
  const data = { title: document.title, text: "Joshua McKenna's digital business card", url };
  if (navigator.canShare?.(data)) {
    try { await navigator.share(data); return; }
    catch (err) { if (err.name === "AbortError") return; }
  }
  openDialog();
});

document.getElementById("copy-url").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(url);
    status.textContent = "Link copied.";
  } catch {
    status.textContent = url;
  }
});

// Light-dismiss fallback where <dialog closedby> is unsupported (Safari).
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (e) => { pressedOutside = outside(e); });
  dialog.addEventListener("pointerup", (e) => { if (pressedOutside && outside(e)) dialog.close(); });
}

// Two pre-drawn codes: a link to this card, or the contact itself (works with no data).
const codes = {
  link: ["./qr-link.svg", "QR code linking to this card", "Opens my card. The scanning phone needs a connection."],
  contact: ["./qr-contact.svg", "QR code containing my contact details", "Adds my contact. No connection needed."],
};
document.querySelector(".qr-switch").addEventListener("change", (e) => {
  [qr.src, qr.alt, qrNote.textContent] = codes[e.target.value];
});

// Load the YouTube player only when asked for. Without JS the link opens YouTube.
document.getElementById("video").addEventListener("click", (e) => {
  if (!navigator.onLine) return;
  e.preventDefault();
  const frame = document.createElement("iframe");
  frame.src = "https://www.youtube-nocookie.com/embed/xm2sn9W1GN8?autoplay=1";
  frame.title = "Austin's story, from Stories of Grace";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  const box = document.createElement("div");
  box.className = "embed";
  box.append(frame);
  e.currentTarget.replaceWith(box);
});

// iOS Safari only applies :active styles when a touch listener exists.
document.addEventListener("touchstart", () => {}, { passive: true });

navigator.serviceWorker?.register("./sw.js");
