"""Prepare public Android package digests, then attach the owner's offline signature.
No release signing key or credentials are needed by the build service.
"""
import base64
import hashlib
import json
from pathlib import Path
import struct
import sys
from zipfile import ZipFile

def u32(v):
    return struct.pack('<I', v)

def sha(b):
    return hashlib.sha256(b).digest()

apk = Path(sys.argv[1]).read_bytes()
with ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None and 'classes.dex' in z.namelist()
    assert 'AndroidManifest.xml' in z.namelist() and 'assets/Grandstander-Black.ttf' in z.namelist()
    assert 'assets/wordmark.webp' not in z.namelist() and 'assets/Jingleberry.otf' not in z.namelist()
eocd = apk.rindex(b'PK\x05\x06')
cd = struct.unpack_from('<I', apk, eocd+16)[0]
assert apk[cd:cd+4] == b'PK\x01\x02'
assert apk[cd-16:cd] != b'APK Sig Block 42'
assert eocd+22+struct.unpack_from('<H',apk,eocd+20)[0]==len(apk)
assert cd+struct.unpack_from('<I',apk,eocd+12)[0]==eocd
parts = [apk[:cd], apk[cd:eocd], apk[eocd:]]
chunks = [part[offset:offset+1048576] for part in parts for offset in range(0,len(part),1048576)]
digest = sha(b'\x5a'+u32(len(chunks))+b''.join(sha(b'\xa5'+u32(len(chunk))+chunk) for chunk in chunks))
manifest = dict(unsigned=sha(apk).hex(), digest=digest.hex(), size=len(apk))
print('COUNTER_PACKAGE '+json.dumps(manifest))
if len(sys.argv)==4:
    signature=json.loads(Path(sys.argv[2]).read_text())
    assert signature['package']==manifest
    block=base64.b64decode(signature['block'],validate=True)
    assert block.endswith(b'APK Sig Block 42')
    assert len(block)==struct.unpack_from('<Q',block)[0]+8
    signed = apk[:cd]+block+apk[cd:eocd+16]+u32(cd+len(block))+apk[eocd+20:]
    Path(sys.argv[3]).write_bytes(signed)
