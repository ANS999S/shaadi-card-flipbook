import base64, re
from io import BytesIO
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.lib.colors import HexColor

html = Path("android/app/src/main/assets/index.html").read_text(encoding="utf-8")
match = re.search(r'<section class="page"[^>]*>\\s*<img[^>]+src="data:image/png;base64,([^"]+)"', html)
if not match:
    raise SystemExit("Could not find the embedded front-cover artwork")
raw = base64.b64decode(match.group(1))
out = Path("dist")
out.mkdir(exist_ok=True)
pdf = out / "Shaadi-Card-Invitation.pdf"
w, h = A4
c = canvas.Canvas(str(pdf), pagesize=A4, pageCompression=1)

# Page 1: preserve the exact cover artwork embedded in the app.
img = ImageReader(BytesIO(raw))
iw, ih = img.getSize()
scale = min(w / iw, h / ih)
dw, dh = iw * scale, ih * scale
c.setFillColor(HexColor("#fff8ec"))
c.rect(0, 0, w, h, fill=1, stroke=0)
c.drawImage(img, (w-dw)/2, (h-dh)/2, width=dw, height=dh, preserveAspectRatio=True, mask="auto")
c.showPage()

def frame(title, subtitle):
    c.setFillColor(HexColor("#fff8ec")); c.rect(0, 0, w, h, fill=1, stroke=0)
    c.setStrokeColor(HexColor("#c49a55")); c.setLineWidth(1)
    c.rect(30, 30, w-60, h-60, fill=0, stroke=1)
    c.setFillColor(HexColor("#a77b3e")); c.setFont("Helvetica-Bold", 9)
    c.drawCentredString(w/2, h-85, "A SPECIAL INVITATION")
    c.setFillColor(HexColor("#6d263a")); c.setFont("Times-Roman", 27)
    c.drawCentredString(w/2, h-135, title)
    c.setFillColor(HexColor("#8b766b")); c.setFont("Times-Italic", 12)
    c.drawCentredString(w/2, h-160, subtitle)

# Page 2: editable name fields in the app; blank lines in print PDF.
frame("Together With Our Families", "We joyfully invite you to celebrate")
c.setFillColor(HexColor("#a77b3e")); c.setFont("Helvetica-Bold", 10)
c.drawCentredString(w/2, h-245, "BRIDE / WIFE")
c.setStrokeColor(HexColor("#c6a36c")); c.line(90, h-275, w-90, h-275)
c.setFillColor(HexColor("#bd9453")); c.setFont("Times-Italic", 25); c.drawCentredString(w/2, h-330, "&")
c.setFillColor(HexColor("#a77b3e")); c.setFont("Helvetica-Bold", 10)
c.drawCentredString(w/2, h-390, "GROOM / HUSBAND")
c.setStrokeColor(HexColor("#c6a36c")); c.line(90, h-420, w-90, h-420)
c.showPage()

# Page 3: event details.
frame("The Celebration", "Please join us on our special day")
labels = [("DATE", h-255), ("TIME", h-335), ("VENUE", h-415), ("ADDRESS", h-495)]
for label, y in labels:
    c.setFillColor(HexColor("#a77b3e")); c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(w/2, y, label)
    c.setStrokeColor(HexColor("#d5bd91")); c.line(85, y-28, w-85, y-28)
c.showPage()
c.save()
print(pdf)
