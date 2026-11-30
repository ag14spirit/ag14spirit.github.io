// Share + QR behavior for the digital business card.
const url = new URL(".", location.href).href; // canonical card URL, no hash/query
const dialog = document.getElementById("share-dialog");
const qr = document.getElementById("qr");
const status = document.getElementById("copy-status");

function openDialog() {
  if (!qr.firstChild && window.QRCode) {
    qr.innerHTML = new QRCode({ content: url, container: "svg-viewbox", join: true, ecl: "M", padding: 0 }).svg();
  }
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
