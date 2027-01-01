import base64, re, struct
from io import BytesIO
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader

html = Path("android/app/src/main/assets/index.html").read_text(encoding="utf-8")
images = re.findall(r'<img[^>]+src="data:image/png;base64,([^"]+)"', html)
if len(images) != 3:
    raise SystemExit(f"Expected 3 invitation pages, found {len(images)}")
out = Path("dist")
out.mkdir(exist_ok=True)
pdf = out / "Shaadi-Card-Invitation.pdf"
w, h = A4
c = canvas.Canvas(str(pdf), pagesize=A4, pageCompression=1)
for encoded in images:
    raw = base64.b64decode(encoded)
    iw, ih = struct.unpack(">II", raw[16:24])
    scale = min(w / iw, h / ih)
    dw, dh = iw * scale, ih * scale
    c.setFillColorRGB(1, 0.973, 0.925)
    c.rect(0, 0, w, h, fill=1, stroke=0)
    c.drawImage(ImageReader(BytesIO(raw)), (w-dw)/2, (h-dh)/2,
                width=dw, height=dh, preserveAspectRatio=True, mask="auto")
    c.showPage()
c.save()
print(pdf)
