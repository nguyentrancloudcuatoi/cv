import base64
import json
import subprocess
import tempfile
from pathlib import Path

from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Mm, Pt, RGBColor
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "cv"
AVATAR_WEBP = ROOT / "public" / "assets" / "avatar.webp"
EDGE_PATH = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")


def load_cv_data() -> dict:
    cmd = [
        "node",
        "-e",
        (
            "import('./src/data/cvData.js').then(m => "
            "console.log(JSON.stringify({"
            "profile: m.profile,"
            "experiences: m.experiences,"
            "projects: m.projects,"
            "awards: m.awards,"
            "skillGroups: m.skillGroups"
            "})))"
        ),
    ]
    res = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(res.stdout)


def make_circular_avatar(src_path: Path, dst_path: Path, size: int = 360) -> None:
    img = Image.open(src_path).convert("RGBA")
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = max(0, min(h - side, int((h - side) * 0.14)))
    cropped = img.crop((left, top, left + side, top + side)).resize((size, size), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (size, size), (15, 23, 42, 0))
    ring_mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(ring_mask).ellipse((0, 0, size - 1, size - 1), fill=255)
    ring_layer = Image.new("RGBA", (size, size), (45, 212, 191, 255))
    canvas.paste(ring_layer, (0, 0), ring_mask)

    pad = 8
    inner_size = size - pad * 2
    inner_mask = Image.new("L", (inner_size, inner_size), 0)
    ImageDraw.Draw(inner_mask).ellipse((0, 0, inner_size - 1, inner_size - 1), fill=255)
    inner_img = cropped.resize((inner_size, inner_size), Image.Resampling.LANCZOS)
    canvas.paste(inner_img, (pad, pad), inner_mask)
    canvas.save(dst_path, format="PNG")


def set_cell_shading(cell, hex_color: str) -> None:
    shading = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{hex_color}"/>')
    cell._tc.get_or_add_tcPr().append(shading)


def set_cell_margins(cell, top=80, bottom=80, left=120, right=120) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement("w:tcMar")
    for side, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tcMar.append(node)
    tcPr.append(tcMar)


def set_row_cant_split(row) -> None:
    trPr = row._tr.get_or_add_trPr()
    trPr.append(OxmlElement("w:cantSplit"))


def set_row_min_height(row, height_mm: float) -> None:
    trPr = row._tr.get_or_add_trPr()
    trHeight = OxmlElement("w:trHeight")
    # 1 mm = ~56.6929 twips
    trHeight.set(qn("w:val"), str(int(height_mm * 56.6929)))
    trHeight.set(qn("w:hRule"), "atLeast")
    trPr.append(trHeight)


def remove_table_borders(table) -> None:
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        '<w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        '<w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        "</w:tblBorders>"
    )
    tblPr.append(borders)


def add_bottom_border(paragraph, color_hex: str = "CBD5E1", sz: str = "6") -> None:
    pPr = paragraph._p.get_or_add_pPr()
    pBdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'<w:bottom w:val="single" w:sz="{sz}" w:space="2" w:color="{color_hex}"/>'
        "</w:pBdr>"
    )
    pPr.append(pBdr)


def set_cell_border_left(cell, color_hex: str = "0F766E", sz: str = "16") -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        '<w:top w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        f'<w:left w:val="single" w:sz="{sz}" w:space="0" w:color="{color_hex}"/>'
        '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        '<w:right w:val="single" w:sz="4" w:space="0" w:color="E2E8F0"/>'
        "</w:tcBorders>"
    )
    tcPr.append(tcBorders)


def set_table_all_borders(cell, color_hex: str = "E2E8F0", sz: str = "4") -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    tcBorders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'<w:top w:val="single" w:sz="{sz}" w:space="0" w:color="{color_hex}"/>'
        f'<w:left w:val="single" w:sz="{sz}" w:space="0" w:color="{color_hex}"/>'
        f'<w:bottom w:val="single" w:sz="{sz}" w:space="0" w:color="{color_hex}"/>'
        f'<w:right w:val="single" w:sz="{sz}" w:space="0" w:color="{color_hex}"/>'
        "</w:tcBorders>"
    )
    tcPr.append(tcBorders)


def add_run(p, text: str, size: float = 8.5, bold: bool = False, italic: bool = False,
            color: RGBColor = RGBColor(0x0F, 0x17, 0x2A), font_name: str = "Segoe UI"):
    r = p.add_run(text)
    r.font.name = font_name
    r.font.size = Pt(size)
    r.bold = bold
    r.italic = italic
    r.font.color.rgb = color
    return r


def generate_docx(data: dict, lang: str, avatar_png: Path, out_path: Path) -> None:
    is_vi = lang == "vi"
    profile = data["profile"]
    experiences = data["experiences"]
    projects = data["projects"]
    awards = data["awards"]
    skill_groups = data["skillGroups"]

    doc = Document()
    section = doc.sections[0]
    section.page_width = Mm(210)
    section.page_height = Mm(297)
    section.top_margin = Mm(5)
    section.bottom_margin = Mm(5)
    section.left_margin = Mm(5)
    section.right_margin = Mm(5)

    normal_style = doc.styles["Normal"]
    normal_style.font.name = "Segoe UI"
    normal_style.font.size = Pt(8.5)

    # Outer 2-column CV layout table (Left 66mm + Right 134mm = 200mm inside 5mm margins)
    outer = doc.add_table(rows=1, cols=2)
    outer.alignment = WD_TABLE_ALIGNMENT.CENTER
    outer.autofit = False
    remove_table_borders(outer)
    set_row_min_height(outer.rows[0], 274)

    left_cell = outer.cell(0, 0)
    right_cell = outer.cell(0, 1)
    left_cell.width = Mm(66)
    right_cell.width = Mm(134)
    left_cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    right_cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP

    set_cell_shading(left_cell, "0F172A")
    set_cell_shading(right_cell, "FFFFFF")
    set_cell_margins(left_cell, top=140, bottom=120, left=145, right=140)
    set_cell_margins(right_cell, top=130, bottom=110, left=180, right=120)

    C_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
    C_SLATE_200 = RGBColor(0xCB, 0xD5, 0xE1)
    C_TEAL_LIGHT = RGBColor(0x2D, 0xD4, 0xBF)
    C_DARK = RGBColor(0x0F, 0x17, 0x2A)
    C_BODY = RGBColor(0x33, 0x41, 0x55)
    C_MUTED = RGBColor(0x64, 0x74, 0x8B)
    C_TEAL = RGBColor(0x0F, 0x76, 0x6E)
    C_BLUE = RGBColor(0x1D, 0x4E, 0xD8)

    # ---------------- LEFT SIDEBAR ----------------
    p_img = left_cell.paragraphs[0]
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(0)
    p_img.paragraph_format.space_after = Pt(4)
    p_img.add_run().add_picture(str(avatar_png), width=Mm(24))

    p_name = left_cell.add_paragraph()
    p_name.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_name.paragraph_format.space_before = Pt(0)
    p_name.paragraph_format.space_after = Pt(1.5)
    add_run(p_name, profile["name"], size=13.5, bold=True, color=C_WHITE)

    p_role = left_cell.add_paragraph()
    p_role.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_role.paragraph_format.space_before = Pt(0)
    p_role.paragraph_format.space_after = Pt(1.5)
    add_run(p_role, profile["roleTitleVi"] if is_vi else profile["roleTitleEn"], size=8.4, bold=True, color=C_TEAL_LIGHT)

    p_sub = left_cell.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(6)
    add_run(p_sub, profile["subRoleVi"] if is_vi else profile["subRoleEn"], size=7.6, color=C_SLATE_200)
    add_bottom_border(p_sub, color_hex="334155", sz="4")

    def add_sidebar_heading(title: str):
        p = left_cell.add_paragraph()
        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.keep_with_next = True
        add_run(p, title, size=8.2, bold=True, color=C_TEAL_LIGHT)
        add_bottom_border(p, color_hex="334155", sz="4")

    add_sidebar_heading("THÔNG TIN CÁ NHÂN" if is_vi else "PERSONAL INFO")
    contacts = [
        ("Email", profile["email"]),
        ("Zalo/Tel", profile["phoneDisplay"]),
        ("GitHub", profile["githubHandle"]),
        ("LinkedIn", profile["linkedinHandle"]),
        ("Facebook", profile["facebookHandle"]),
        ("DOB" if not is_vi else "Ngày sinh", profile["dob"]),
        ("MSSV", f"{profile['studentId']} · {profile['className']}"),
        ("Địa chỉ" if is_vi else "Address", profile["addressVi"] if is_vi else profile["addressEn"]),
    ]
    for label, val in contacts:
        p = left_cell.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.line_spacing = 1.1
        add_run(p, f"{label}: ", size=7.8, bold=True, color=C_TEAL_LIGHT)
        add_run(p, val, size=7.8, color=C_WHITE)

    add_sidebar_heading("HỌC VẤN" if is_vi else "EDUCATION")
    p_edu1 = left_cell.add_paragraph()
    p_edu1.paragraph_format.space_before = Pt(0)
    p_edu1.paragraph_format.space_after = Pt(1)
    add_run(p_edu1, profile["universityVi"] if is_vi else profile["universityEn"], size=8.5, bold=True, color=C_WHITE)

    p_edu2 = left_cell.add_paragraph()
    p_edu2.paragraph_format.space_before = Pt(0)
    p_edu2.paragraph_format.space_after = Pt(1)
    add_run(p_edu2, profile["partnerVi"] if is_vi else profile["partnerEn"], size=7.8, color=C_TEAL_LIGHT)

    p_edu3 = left_cell.add_paragraph()
    p_edu3.paragraph_format.space_before = Pt(0)
    p_edu3.paragraph_format.space_after = Pt(1)
    add_run(p_edu3, profile["majorVi"] if is_vi else profile["majorEn"], size=7.8, color=C_SLATE_200)

    p_gpa = left_cell.add_paragraph()
    p_gpa.paragraph_format.space_before = Pt(1.5)
    p_gpa.paragraph_format.space_after = Pt(2)
    add_run(p_gpa, ("GPA hiện tại: " if is_vi else "Current GPA: "), size=7.9, color=C_SLATE_200)
    add_run(p_gpa, f"{profile['gpa']} / 10", size=8.4, bold=True, color=C_TEAL_LIGHT)

    add_sidebar_heading("KỸ NĂNG & CHỨNG CHỈ" if is_vi else "SKILLS & CERTS")
    for sg in skill_groups:
        p_st = left_cell.add_paragraph()
        p_st.paragraph_format.space_before = Pt(1.5)
        p_st.paragraph_format.space_after = Pt(1)
        p_st.paragraph_format.keep_with_next = True
        add_run(p_st, sg["titleVi"] if is_vi else sg["titleEn"], size=8.0, bold=True, color=C_WHITE)

        items = sg["itemsVi"] if is_vi else sg["itemsEn"]
        p_si = left_cell.add_paragraph()
        p_si.paragraph_format.space_before = Pt(0)
        p_si.paragraph_format.space_after = Pt(2.5)
        p_si.paragraph_format.line_spacing = 1.12
        add_run(p_si, " · ".join(items), size=7.5, color=C_SLATE_200)

    add_sidebar_heading("SỞ THÍCH" if is_vi else "INTERESTS")
    p_int = left_cell.add_paragraph()
    p_int.paragraph_format.space_before = Pt(0)
    p_int.paragraph_format.space_after = Pt(0)
    add_run(
        p_int,
        "Web & App Dev · Đá bóng · Yêu mèo" if is_vi else "Web & App Dev · Football · Cats",
        size=7.8,
        color=C_SLATE_200,
    )

    # ---------------- RIGHT MAIN SHEET ----------------
    def add_main_heading(title: str, first: bool = False):
        p = right_cell.paragraphs[0] if first else right_cell.add_paragraph()
        p.paragraph_format.space_before = Pt(0 if first else 5)
        p.paragraph_format.space_after = Pt(2.5)
        p.paragraph_format.keep_with_next = True
        add_run(p, title, size=9.6, bold=True, color=C_TEAL)
        add_bottom_border(p, color_hex="CBD5E1", sz="6")

    # 1. Objective
    add_main_heading("MỤC TIÊU NGHỀ NGHIỆP" if is_vi else "CAREER OBJECTIVE", first=True)
    p_obj = right_cell.add_paragraph()
    p_obj.paragraph_format.space_before = Pt(0)
    p_obj.paragraph_format.space_after = Pt(2)
    p_obj.paragraph_format.line_spacing = 1.12
    add_run(p_obj, profile["objectiveVi"] if is_vi else profile["objectiveEn"], size=8.0, color=C_BODY)

    # 2. Experience
    add_main_heading("KINH NGHIỆM & HOẠT ĐỘNG" if is_vi else "EXPERIENCE & ACTIVITIES")
    for exp in experiences:
        p_eh = right_cell.add_paragraph()
        p_eh.paragraph_format.space_before = Pt(1.5)
        p_eh.paragraph_format.space_after = Pt(0.5)
        p_eh.paragraph_format.keep_with_next = True
        role = exp["roleVi"] if is_vi else exp["roleEn"]
        badge = exp["badgeVi"] if is_vi else exp["badgeEn"]
        period = exp["periodVi"] if is_vi else exp["periodEn"]
        add_run(p_eh, role, size=8.5, bold=True, color=C_DARK)
        add_run(p_eh, f"  [{badge}]", size=7.4, bold=True, color=C_TEAL)

        p_eo = right_cell.add_paragraph()
        p_eo.paragraph_format.space_before = Pt(0)
        p_eo.paragraph_format.space_after = Pt(1)
        p_eo.paragraph_format.keep_with_next = True
        org = exp["orgVi"] if is_vi else exp["orgEn"]
        add_run(p_eo, org, size=7.8, bold=True, color=C_BODY)
        add_run(p_eo, f"   |   {period}", size=7.4, color=C_MUTED, font_name="Consolas")

        bullets = exp["bulletsVi"] if is_vi else exp["bulletsEn"]
        for b in bullets:
            p_b = right_cell.add_paragraph()
            p_b.paragraph_format.left_indent = Mm(3)
            p_b.paragraph_format.first_line_indent = Mm(-2)
            p_b.paragraph_format.space_before = Pt(0)
            p_b.paragraph_format.space_after = Pt(0.8)
            p_b.paragraph_format.line_spacing = 1.08
            add_run(p_b, "• ", size=7.8, bold=True, color=C_TEAL)
            add_run(p_b, b, size=7.8, color=C_BODY)

    # 3. Projects
    add_main_heading("DỰ ÁN TIÊU BIỂU" if is_vi else "FEATURED PROJECTS")
    proj_tbl = right_cell.add_table(rows=2, cols=2)
    proj_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    proj_tbl.autofit = False
    for row in proj_tbl.rows:
        set_row_cant_split(row)
    for idx, proj in enumerate(projects):
        r_idx, c_idx = divmod(idx, 2)
        cell = proj_tbl.cell(r_idx, c_idx)
        cell.width = Mm(62.5)
        set_cell_shading(cell, "F8FAFC")
        set_table_all_borders(cell, color_hex="E2E8F0", sz="4")
        set_cell_margins(cell, top=42, bottom=42, left=75, right=75)

        p1 = cell.paragraphs[0]
        p1.paragraph_format.space_before = Pt(0)
        p1.paragraph_format.space_after = Pt(0.8)
        cat = proj["categoryVi"] if is_vi else proj["categoryEn"]
        add_run(p1, cat, size=7.0, bold=True, color=C_TEAL if proj["isPrivate"] else C_BLUE, font_name="Consolas")

        p2 = cell.add_paragraph()
        p2.paragraph_format.space_before = Pt(0)
        p2.paragraph_format.space_after = Pt(0.8)
        add_run(p2, proj["title"], size=8.2, bold=True, color=C_DARK)

        p3 = cell.add_paragraph()
        p3.paragraph_format.space_before = Pt(0)
        p3.paragraph_format.space_after = Pt(1)
        p3.paragraph_format.line_spacing = 1.08
        add_run(p3, proj["descVi"] if is_vi else proj["descEn"], size=7.3, color=C_BODY)

        p4 = cell.add_paragraph()
        p4.paragraph_format.space_before = Pt(0)
        p4.paragraph_format.space_after = Pt(0)
        tags_str = " · ".join(proj["tags"])
        if proj.get("url"):
            tags_str += f"  |  {proj['url'].replace('https://github.com/', 'gh/')}"
        add_run(p4, tags_str, size=6.9, bold=True, color=C_MUTED, font_name="Consolas")

    p_pnote = right_cell.add_paragraph()
    p_pnote.paragraph_format.space_before = Pt(2)
    p_pnote.paragraph_format.space_after = Pt(1)
    add_run(
        p_pnote,
        (
            "+45 repository Private & Public khác trên GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."
            if is_vi
            else "+45 more Private & Public repositories on GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."
        ),
        size=7.0,
        italic=True,
        color=C_MUTED,
    )

    # 4. Awards (compact single-column table rows with cantSplit)
    add_main_heading("GIẢI THƯỞNG & THÀNH TÍCH" if is_vi else "HONORS & AWARDS")
    aw_tbl = right_cell.add_table(rows=len(awards), cols=1)
    aw_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    aw_tbl.autofit = False
    for idx, aw in enumerate(awards):
        row = aw_tbl.rows[idx]
        set_row_cant_split(row)
        acell = row.cells[0]
        acell.width = Mm(125)
        set_cell_shading(acell, "F8FAFC")
        set_cell_border_left(acell, color_hex="0F766E", sz="14")
        set_cell_margins(acell, top=30, bottom=30, left=80, right=70)

        p_aw1 = acell.paragraphs[0]
        p_aw1.paragraph_format.space_before = Pt(0)
        p_aw1.paragraph_format.space_after = Pt(0.5)
        add_run(p_aw1, f"{aw['titleVi'] if is_vi else aw['titleEn']}", size=7.9, bold=True, color=C_DARK)
        add_run(p_aw1, f"  ({aw['year']})", size=7.2, bold=True, color=C_TEAL, font_name="Consolas")

        p_aw2 = acell.add_paragraph()
        p_aw2.paragraph_format.space_before = Pt(0)
        p_aw2.paragraph_format.space_after = Pt(0)
        add_run(p_aw2, aw["subVi"] if is_vi else aw["subEn"], size=7.2, color=C_BODY)

    # Shrink mandatory trailing paragraph after table so Word stays on 1 single A4 page
    if doc.paragraphs:
        tail = doc.paragraphs[-1]
        tail.paragraph_format.space_before = Pt(0)
        tail.paragraph_format.space_after = Pt(0)
        tail.paragraph_format.line_spacing = Pt(1)
        r_tail = tail.add_run("")
        r_tail.font.size = Pt(1)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out_path))


def build_pdf_html(data: dict, lang: str, avatar_data_uri: str) -> str:
    is_vi = lang == "vi"
    p = data["profile"]
    experiences = data["experiences"]
    projects = data["projects"]
    awards = data["awards"]
    skill_groups = data["skillGroups"]

    def esc(s: str) -> str:
        return (
            str(s)
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
        )

    skills_html = []
    for sg in skill_groups:
        items = sg["itemsVi"] if is_vi else sg["itemsEn"]
        tags = "".join(f"<span>{esc(it)}</span>" for it in items)
        skills_html.append(
            f'<div class="sb-skill-group">'
            f'<h3>{esc(sg["titleVi"] if is_vi else sg["titleEn"])}</h3>'
            f'<div class="sb-tags">{tags}</div>'
            f"</div>"
        )

    exp_html = []
    for exp in experiences:
        bullets = "".join(f"<li>{esc(b)}</li>" for b in (exp["bulletsVi"] if is_vi else exp["bulletsEn"]))
        active_cls = " is-active" if exp.get("active") else ""
        exp_html.append(
            f'<article class="exp-item">'
            f'<div class="exp-dot"></div>'
            f'<div class="exp-head">'
            f'  <div>'
            f'    <div class="exp-title-row">'
            f'      <h3>{esc(exp["roleVi"] if is_vi else exp["roleEn"])}</h3>'
            f'      <span class="badge{active_cls}">{esc(exp["badgeVi"] if is_vi else exp["badgeEn"])}</span>'
            f"    </div>"
            f'    <p class="exp-org">{esc(exp["orgVi"] if is_vi else exp["orgEn"])}</p>'
            f"  </div>"
            f'  <span class="period mono">{esc(exp["periodVi"] if is_vi else exp["periodEn"])}</span>'
            f"</div>"
            f'<ul class="bullets">{bullets}</ul>'
            f"</article>"
        )

    proj_html = []
    for pr in projects:
        tags = "".join(f'<span class="mono">{esc(t)}</span>' for t in pr["tags"])
        cat_cls = " is-private" if pr.get("isPrivate") else ""
        link_html = (
            f'<a class="proj-url mono" href="{esc(pr["url"])}">GitHub ↗</a>'
            if pr.get("url")
            else '<span class="proj-lock mono">Private</span>'
        )
        proj_html.append(
            f'<article class="proj-card">'
            f'  <div class="proj-top">'
            f'    <span class="proj-cat mono{cat_cls}">{esc(pr["categoryVi"] if is_vi else pr["categoryEn"])}</span>'
            f"    {link_html}"
            f"  </div>"
            f'  <h3>{esc(pr["title"])}</h3>'
            f'  <p>{esc(pr["descVi"] if is_vi else pr["descEn"])}</p>'
            f'  <div class="proj-tags">{tags}</div>'
            f"</article>"
        )

    award_html = []
    for aw in awards:
        award_html.append(
            f'<article class="award-item">'
            f'  <div class="award-top">'
            f'    <div class="award-info">'
            f'      <h3>{esc(aw["titleVi"] if is_vi else aw["titleEn"])}</h3>'
            f'      <p>{esc(aw["subVi"] if is_vi else aw["subEn"])}</p>'
            f"    </div>"
            f'    <span class="award-year mono">{esc(aw["year"])}</span>'
            f"  </div>"
            f"</article>"
        )

    proj_note = (
        "+45 repository Private & Public khác trên GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."
        if is_vi
        else "+45 more Private & Public repositories on GitHub (thanhdoan, PCCC, vatlytrilieu2, momo, TheCardApp, Eduresearch, LandingpageMOU, Quanlychitieu…)."
    )

    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8" />
<style>
  @page {{
    size: A4;
    margin: 0;
  }}
  * {{ box-sizing: border-box; }}
  html, body {{
    margin: 0;
    padding: 0;
    width: 210mm;
    height: 297mm;
    overflow: hidden;
    font-family: "Segoe UI", "Be Vietnam Pro", Arial, sans-serif;
    color: #0f172a;
    background: #ffffff;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .mono {{ font-family: "JetBrains Mono", Consolas, monospace; }}
  a {{ color: inherit; text-decoration: none; }}
  .sheet {{
    display: grid;
    grid-template-columns: 65mm 145mm;
    height: 297mm;
    width: 210mm;
  }}
  .sidebar {{
    background: linear-gradient(180deg, #0f172a 0%, #162238 100%);
    color: #f8fafc;
    padding: 6mm 5mm;
    display: flex;
    flex-direction: column;
    gap: 3.4mm;
  }}
  .sb-profile {{
    text-align: center;
    padding-bottom: 2.6mm;
    border-bottom: 1px solid rgba(148, 163, 184, 0.25);
  }}
  .sb-avatar {{
    width: 24mm;
    height: 24mm;
    border-radius: 50%;
    margin: 0 auto 2mm;
    display: block;
  }}
  .sb-name {{
    margin: 0 0 0.8mm;
    font-size: 13.8pt;
    font-weight: 800;
    color: #ffffff;
    letter-spacing: -0.01em;
  }}
  .sb-role {{
    margin: 0 0 0.8mm;
    font-size: 8.2pt;
    font-weight: 600;
    color: #2dd4bf;
  }}
  .sb-subrole {{
    margin: 0;
    font-size: 7.4pt;
    color: #cbd5e1;
  }}
  .sb-sec h2 {{
    margin: 0 0 1.6mm;
    font-size: 7.7pt;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #2dd4bf;
    padding-bottom: 0.8mm;
    border-bottom: 1px solid rgba(148, 163, 184, 0.24);
  }}
  .sb-list {{
    display: flex;
    flex-direction: column;
    gap: 1.2mm;
    font-size: 7.5pt;
    color: #e2e8f0;
    line-height: 1.28;
  }}
  .sb-list strong {{ color: #2dd4bf; font-weight: 600; }}
  .sb-edu strong {{ display: block; font-size: 8.1pt; color: #ffffff; }}
  .sb-edu p {{ margin: 0.4mm 0 0; font-size: 7.4pt; color: #cbd5e1; line-height: 1.26; }}
  .sb-edu .partner {{ color: #2dd4bf; font-weight: 600; }}
  .sb-gpa {{
    margin-top: 1.4mm;
    padding-top: 1.2mm;
    border-top: 1px dashed rgba(148, 163, 184, 0.25);
    display: flex;
    justify-content: space-between;
    font-size: 7.5pt;
    color: #cbd5e1;
  }}
  .sb-gpa strong {{ color: #2dd4bf; font-size: 8.3pt; }}
  .sb-skill-group {{ margin-bottom: 1.9mm; }}
  .sb-skill-group:last-child {{ margin-bottom: 0; }}
  .sb-skill-group h3 {{ margin: 0 0 1mm; font-size: 7.7pt; color: #ffffff; font-weight: 600; }}
  .sb-tags {{ display: flex; flex-wrap: wrap; gap: 0.9mm; }}
  .sb-tags span {{
    font-size: 6.9pt;
    padding: 0.45mm 1.5mm;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.08);
    border: 0.5px solid rgba(148, 163, 184, 0.26);
    color: #f8fafc;
  }}

  .main {{
    padding: 5.5mm 6.5mm 5mm;
    display: flex;
    flex-direction: column;
    gap: 2.8mm;
  }}
  .sec-head {{
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 0.9mm;
    margin-bottom: 1.5mm;
    border-bottom: 1.4px solid #cbd5e1;
  }}
  .sec-head h2 {{
    margin: 0;
    font-size: 9.2pt;
    font-weight: 800;
    letter-spacing: 0.04em;
    color: #0f766e;
  }}
  .sec-link {{ font-size: 7.3pt; color: #0f766e; font-weight: 600; }}
  .objective {{
    margin: 0;
    font-size: 7.8pt;
    line-height: 1.38;
    color: #334155;
  }}
  .timeline {{
    position: relative;
    padding-left: 3.2mm;
    border-left: 1.4px solid #cbd5e1;
    display: flex;
    flex-direction: column;
    gap: 1.9mm;
  }}
  .exp-item {{ position: relative; }}
  .exp-dot {{
    position: absolute;
    left: -4.4mm;
    top: 1.1mm;
    width: 2mm;
    height: 2mm;
    border-radius: 50%;
    background: #ffffff;
    border: 1.4px solid #0f766e;
  }}
  .exp-head {{
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 2mm;
  }}
  .exp-title-row {{ display: flex; flex-wrap: wrap; align-items: center; gap: 1.4mm; }}
  .exp-title-row h3 {{ margin: 0; font-size: 8.4pt; font-weight: 700; color: #0f172a; }}
  .badge {{
    font-size: 6.6pt;
    padding: 0.2mm 1.4mm;
    border-radius: 99px;
    background: #f1f5f9;
    border: 0.5px solid #cbd5e1;
    color: #475569;
    font-weight: 600;
  }}
  .badge.is-active {{ background: #f0fdfa; border-color: #99f6e4; color: #0f766e; }}
  .exp-org {{ margin: 0.3mm 0 0.5mm; font-size: 7.6pt; font-weight: 600; color: #334155; }}
  .period {{ font-size: 7.1pt; color: #64748b; white-space: nowrap; font-weight: 600; }}
  .bullets {{ margin: 0; padding-left: 3.4mm; font-size: 7.5pt; color: #334155; line-height: 1.3; }}
  .bullets li {{ margin-bottom: 0.35mm; }}

  .proj-grid {{
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2mm;
  }}
  .proj-card {{
    background: #f8fafc;
    border: 0.6px solid #cbd5e1;
    border-radius: 4px;
    padding: 1.7mm 2.2mm;
    display: flex;
    flex-direction: column;
    gap: 0.8mm;
  }}
  .proj-top {{ display: flex; justify-content: space-between; align-items: center; }}
  .proj-cat {{
    font-size: 6.5pt;
    font-weight: 700;
    color: #1d4ed8;
    background: #eff6ff;
    padding: 0.2mm 1.2mm;
    border-radius: 3px;
  }}
  .proj-cat.is-private {{ color: #0f766e; background: #f0fdfa; }}
  .proj-url {{ font-size: 6.8pt; color: #0f766e; font-weight: 600; }}
  .proj-lock {{ font-size: 6.6pt; color: #64748b; }}
  .proj-card h3 {{ margin: 0; font-size: 8.1pt; font-weight: 700; color: #0f172a; }}
  .proj-card p {{ margin: 0; font-size: 7.2pt; color: #334155; line-height: 1.28; flex: 1; }}
  .proj-tags {{ display: flex; flex-wrap: wrap; gap: 0.9mm; }}
  .proj-tags span {{
    font-size: 6.5pt;
    padding: 0.2mm 1.2mm;
    border-radius: 3px;
    background: #ffffff;
    border: 0.5px solid #cbd5e1;
    color: #334155;
  }}
  .proj-note {{ margin: 1.1mm 0 0; font-size: 7pt; color: #64748b; }}

  .awards-list {{ display: flex; flex-direction: column; gap: 1.2mm; }}
  .award-item {{
    background: #f8fafc;
    border: 0.6px solid #cbd5e1;
    border-left: 2px solid #0f766e;
    border-radius: 4px;
    padding: 1.1mm 2.1mm;
  }}
  .award-top {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 2mm; }}
  .award-info h3 {{ margin: 0; font-size: 7.8pt; font-weight: 700; color: #0f172a; }}
  .award-info p {{ margin: 0.25mm 0 0; font-size: 7.1pt; color: #475569; }}
  .award-year {{ font-size: 7pt; font-weight: 700; color: #0f766e; white-space: nowrap; }}
</style>
</head>
<body>
<div class="sheet">
  <aside class="sidebar">
    <div class="sb-profile">
      <img class="sb-avatar" src="{avatar_data_uri}" alt="{esc(p['name'])}" />
      <h1 class="sb-name">{esc(p['name'])}</h1>
      <p class="sb-role">{esc(p['roleTitleVi'] if is_vi else p['roleTitleEn'])}</p>
      <p class="sb-subrole">{esc(p['subRoleVi'] if is_vi else p['subRoleEn'])}</p>
    </div>

    <div class="sb-sec">
      <h2>{"THÔNG TIN CÁ NHÂN" if is_vi else "PERSONAL INFO"}</h2>
      <div class="sb-list">
        <div><strong>Email:</strong> <a href="mailto:{esc(p['email'])}">{esc(p['email'])}</a></div>
        <div><strong>Zalo/Tel:</strong> <a href="tel:{esc(p['phone'])}">{esc(p['phoneDisplay'])}</a></div>
        <div><strong>GitHub:</strong> <a href="{esc(p['githubUrl'])}">{esc(p['githubHandle'])}</a></div>
        <div><strong>LinkedIn:</strong> <a href="{esc(p['linkedinUrl'])}">{esc(p['linkedinHandle'])}</a></div>
        <div><strong>Facebook:</strong> <a href="{esc(p['facebookUrl'])}">{esc(p['facebookHandle'])}</a></div>
        <div><strong>{"Ngày sinh" if is_vi else "DOB"}:</strong> {esc(p['dob'])}</div>
        <div><strong>MSSV:</strong> <span class="mono">{esc(p['studentId'])} · {esc(p['className'])}</span></div>
        <div><strong>{"Địa chỉ" if is_vi else "Address"}:</strong> {esc(p['addressVi'] if is_vi else p['addressEn'])}</div>
      </div>
    </div>

    <div class="sb-sec">
      <h2>{"HỌC VẤN" if is_vi else "EDUCATION"}</h2>
      <div class="sb-edu">
        <strong>{esc(p['universityVi'] if is_vi else p['universityEn'])}</strong>
        <p class="partner">{esc(p['partnerVi'] if is_vi else p['partnerEn'])}</p>
        <p>{esc(p['majorVi'] if is_vi else p['majorEn'])}</p>
        <div class="sb-gpa">
          <span>{"GPA hiện tại" if is_vi else "Current GPA"}</span>
          <strong class="mono">{esc(p['gpa'])} / 10</strong>
        </div>
      </div>
    </div>

    <div class="sb-sec">
      <h2>{"KỸ NĂNG & CHỨNG CHỈ" if is_vi else "SKILLS & CERTS"}</h2>
      {"".join(skills_html)}
    </div>

    <div class="sb-sec">
      <h2>{"SỞ THÍCH" if is_vi else "INTERESTS"}</h2>
      <div class="sb-tags">
        <span>Web &amp; App Dev</span>
        <span>{"⚽ Đá bóng" if is_vi else "⚽ Football"}</span>
        <span>{"🐱 Yêu mèo" if is_vi else "🐱 Cats"}</span>
      </div>
    </div>
  </aside>

  <main class="main">
    <section>
      <div class="sec-head">
        <h2>{"MỤC TIÊU NGHỀ NGHIỆP" if is_vi else "CAREER OBJECTIVE"}</h2>
      </div>
      <p class="objective">{esc(p['objectiveVi'] if is_vi else p['objectiveEn'])}</p>
    </section>

    <section>
      <div class="sec-head">
        <h2>{"KINH NGHIỆM & HOẠT ĐỘNG" if is_vi else "EXPERIENCE & ACTIVITIES"}</h2>
      </div>
      <div class="timeline">
        {"".join(exp_html)}
      </div>
    </section>

    <section>
      <div class="sec-head">
        <h2>{"DỰ ÁN TIÊU BIỂU" if is_vi else "FEATURED PROJECTS"}</h2>
        <a class="sec-link mono" href="{esc(p['githubUrl'])}">{esc(p['githubHandle'])} ↗</a>
      </div>
      <div class="proj-grid">
        {"".join(proj_html)}
      </div>
      <p class="proj-note">{esc(proj_note)}</p>
    </section>

    <section>
      <div class="sec-head">
        <h2>{"GIẢI THƯỞNG & THÀNH TÍCH" if is_vi else "HONORS & AWARDS"}</h2>
      </div>
      <div class="awards-list">
        {"".join(award_html)}
      </div>
    </section>
  </main>
</div>
</body>
</html>
"""


def generate_pdfs(data: dict, avatar_png: Path) -> None:
    avatar_b64 = base64.b64encode(avatar_png.read_bytes()).decode("ascii")
    avatar_uri = f"data:image/png;base64,{avatar_b64}"

    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=str(EDGE_PATH))
        try:
            for lang, filename in [("vi", "Tran-Dai-Nguyen-CV-VI.pdf"), ("en", "Tran-Dai-Nguyen-CV-EN.pdf")]:
                html = build_pdf_html(data, lang, avatar_uri)
                page = browser.new_page()
                page.set_content(html, wait_until="load")
                page.pdf(
                    path=str(OUT_DIR / filename),
                    format="A4",
                    print_background=True,
                    margin={"top": "0mm", "right": "0mm", "bottom": "0mm", "left": "0mm"},
                )
                page.close()
        finally:
            browser.close()


def main():
    data = load_cv_data()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        avatar_png = Path(tmp) / "avatar-circle.png"
        make_circular_avatar(AVATAR_WEBP, avatar_png)

        generate_docx(data, "vi", avatar_png, OUT_DIR / "Tran-Dai-Nguyen-CV-VI.docx")
        generate_docx(data, "en", avatar_png, OUT_DIR / "Tran-Dai-Nguyen-CV-EN.docx")
        generate_pdfs(data, avatar_png)

    print("Generated files in:", OUT_DIR)
    for f in sorted(OUT_DIR.iterdir()):
        print(" -", f.name, f.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
