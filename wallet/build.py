#!/usr/bin/env python3
"""Sign wallet/pass/ into vcard/joshuamckenna/joshuamckenna.pkpass (needs openssl)."""
import argparse, hashlib, json, pathlib, re, subprocess, tempfile, zipfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / "vcard/joshuamckenna/joshuamckenna.pkpass"


def openssl(*args):
    return subprocess.run(["openssl", *args], check=True, stdout=subprocess.PIPE, text=True).stdout


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--cert", required=True, help="Pass Type ID certificate (PEM)")
    ap.add_argument("--key", required=True, help="its private key (PEM)")
    ap.add_argument("--wwdr", required=True, help="Apple WWDR intermediate (PEM)")
    ap.add_argument("--out", type=pathlib.Path, default=OUT)
    a = ap.parse_args()

    # Apple puts the Pass Type ID in the subject's UID and the Team ID in its OU.
    subject = openssl("x509", "-in", a.cert, "-noout", "-subject", "-nameopt", "multiline")
    ids = dict(re.findall(r"^\s*(userId|organizationalUnitName)\s*=\s*(.+)$", subject, re.M))
    if len(ids) != 2:
        raise SystemExit(f"Not a Pass Type ID certificate:\n{subject}")

    files = {p.name: p.read_bytes() for p in (ROOT / "pass").glob("*.png")}
    data = json.loads((ROOT / "pass/pass.json").read_text(encoding="utf-8"))
    data["passTypeIdentifier"] = ids["userId"]
    data["teamIdentifier"] = ids["organizationalUnitName"]
    files["pass.json"] = json.dumps(data, indent=2).encode()
    files["manifest.json"] = json.dumps(
        {name: hashlib.sha1(blob).hexdigest() for name, blob in files.items()}).encode()

    with tempfile.TemporaryDirectory() as tmp:
        manifest = pathlib.Path(tmp, "manifest.json")
        signature = pathlib.Path(tmp, "signature")
        manifest.write_bytes(files["manifest.json"])
        openssl("smime", "-binary", "-sign", "-certfile", a.wwdr, "-signer", a.cert,
                "-inkey", a.key, "-in", str(manifest), "-out", str(signature), "-outform", "DER")
        files["signature"] = signature.read_bytes()

    with zipfile.ZipFile(a.out, "w", zipfile.ZIP_DEFLATED) as z:
        for name, blob in files.items():
            z.writestr(name, blob)
    print(f"Wrote {a.out}")


if __name__ == "__main__":
    main()
