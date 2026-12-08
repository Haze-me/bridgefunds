# Draws the educational illustrations in public/images.
def svg(name, bg1, bg2, body, w=1200, h=700):
    open(__import__("pathlib").Path(__file__).resolve().parents[1] / "public" / "images" / f"{name}.svg", "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice">'
        f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{bg1}"/><stop offset="1" stop-color="{bg2}"/></linearGradient></defs>'
        f'<rect width="{w}" height="{h}" fill="url(#g)"/>{body}</svg>')

def rect(x, y, w, h, fill, r=8):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"/>'

def circle(x, y, r, fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'

def person(x, y, shirt, skin="#c68c68"):
    return circle(x, y, 38, skin) + f'<path d="M{x-72} {y+170}c0-160 144-160 144 0z" fill="{shirt}"/>'

def laptop(x, y):
    lines = "".join(rect(x+35, y+35+i*34, [210, 300, 160, 260, 190][i], 14, ["#60a5fa", "#e2e8f0", "#fbbf24", "#e2e8f0", "#34d399"][i]) for i in range(5))
    return rect(x, y, 420, 240, "#0f172a", 14) + lines + rect(x-40, y+240, 500, 22, "#cbd5e1")

books = "".join(rect(820-i*12, 540-i*48, 240+i*8, 42, c) for i, c in enumerate(["#ef4444", "#3b82f6", "#f59e0b", "#10b981"]))
cap = '<path d="M850 210l150-60 150 60-150 60z" fill="#111827"/><path d="M930 250v60c40 35 100 35 140 0v-60l-70 28z" fill="#1f2937"/>'
board = rect(600, 90, 500, 300, "#14532d", 12) + "".join(rect(640, 140+i*55, w, 14, "#ecfccb") for i, w in enumerate([320, 410, 250, 360]))

svg("classroom", "#1e3a8a", "#0f172a", board + person(540, 420, "#f59e0b") + person(760, 500, "#38bdf8", "#8d5a3b") + person(960, 500, "#f472b6", "#e0ac86") + rect(0, 650, 1200, 50, "#78350f", 0))
svg("coding", "#312e81", "#111827", laptop(640, 250) + person(520, 420, "#10b981", "#8d5a3b") + rect(0, 590, 1200, 110, "#7c2d12", 0))
svg("graduation", "#0e7490", "#164e63", cap + books + person(660, 400, "#111827"))
svg("study", "#dbeafe", "#93c5fd", laptop(390, 220) + person(240, 330, "#2563eb") + person(960, 330, "#db2777", "#8d5a3b") + rect(0, 520, 1200, 180, "#b45309", 0))
svg("books", "#fef3c7", "#fdba74", books + cap + laptop(220, 300))
svg("tutor", "#e2e8f0", "#cbd5e1", person(400, 270, "#1e293b", "#8d5a3b") + rect(250, 440, 300, 360, "#1e293b", 60), 800, 800)
phone = rect(90, 20, 320, 660, "#0f172a", 46) + rect(108, 60, 284, 580, "#fff", 20) + "".join(rect(130, 100+i*100, 240, 76, c, 14) for i, c in enumerate(["#2563eb", "#e2e8f0", "#fde68a", "#e2e8f0", "#a7f3d0"]))
svg("phone", "#f3f6f6", "#f3f6f6", phone, 500, 700)
