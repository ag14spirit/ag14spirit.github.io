#!/usr/bin/env python3
"""Redraw the card's two QR codes. Contact details come from the .vcf.

    pip install segno
    python3 tools/make_qr.py
"""
import pathlib
import segno

CARD = pathlib.Path(__file__).resolve().parent.parent / "vcard/joshuamckenna"
URL = "https://mcfam.cc/vcard/joshuamckenna/"


def contact_payload():
    """A trimmed vCard: no photo or extra links, so the code stays easy to scan."""
    lines = (CARD / "joshuamckenna.vcf").read_text(encoding="utf-8").splitlines()
    fields = {}
    for line in lines:
        name, _, value = line.partition(":")
        fields.setdefault(name.split(";")[0], value)
    title = fields["TITLE"].split("\\,")[0]  # credentials are left off
    return "\r\n".join([
        "BEGIN:VCARD", "VERSION:3.0",
        f"N:{fields['N']}", f"FN:{fields['FN']}", f"ORG:{fields['ORG']}", f"TITLE:{title}",
        f"TEL;TYPE=CELL:{fields['TEL']}", f"EMAIL:{fields['EMAIL']}", f"URL:{URL}",
        "END:VCARD",
    ])


for name, content in (("qr-link", URL), ("qr-contact", contact_payload())):
    qr = segno.make(content, error="m", boost_error=False, micro=False)
    qr.save(CARD / f"{name}.svg", border=4, dark="#000", light="#fff")
    print(f"{name}.svg: {qr.symbol_size(border=0)[0]} modules")
