# Apple Wallet pass

Source for the business card pass. `build.py` signs it into
`vcard/joshuamckenna/joshuamckenna.pkpass`.

Needs a paid Apple Developer Program membership. **Keep keys and certificates
outside this repo; it is public.**

## One-time setup

```sh
mkdir -p ~/.wallet-certs && cd ~/.wallet-certs

# 1. Make a private key and certificate request
openssl req -new -newkey rsa:2048 -nodes -keyout pass.key -out pass.csr -subj "/CN=Wallet Pass"
chmod 600 pass.key
```

2. At <https://developer.apple.com/account/resources/identifiers> add a **Pass Type ID**
   (e.g. `pass.cc.mcfam.card`).
3. Create a **Pass Type ID Certificate** for it, upload `pass.csr`, download `pass.cer`.
4. Download the **WWDR G4** intermediate from <https://www.apple.com/certificateauthority/>.
5. Convert both to PEM:

```sh
openssl x509 -inform DER -in pass.cer -out pass.pem
openssl x509 -inform DER -in AppleWWDRCAG4.cer -out wwdr.pem
```

## Build

From the repo root:

```sh
C=~/.wallet-certs
python3 wallet/build.py --cert $C/pass.pem --key $C/pass.key --wwdr $C/wwdr.pem
```

AirDrop or email the `.pkpass` to your iPhone to test it, then commit it and add a
link to it on the card page.
