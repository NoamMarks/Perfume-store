"""Server-side PDF generation for admin invoices.

ReportLab is used in pure-Python mode (no Cairo / system deps), so this
runs the same on Windows, macOS, and Linux without extra packaging.
"""

from __future__ import annotations

from io import BytesIO
from xml.sax.saxutils import escape as xml_escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.models.order import Order

# Brand palette (matches the storefront / Resend email)
GOLD = colors.HexColor("#c9a96e")
INK = colors.HexColor("#1a1a1a")
MUTED = colors.HexColor("#7a7a7a")
RULE = colors.HexColor("#e5e5e5")
ALT_ROW = colors.HexColor("#fafafa")


def build_invoice_pdf(order: Order) -> bytes:
    """Render the invoice to a PDF and return the raw bytes."""

    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=LETTER,
        leftMargin=0.75 * inch,
        rightMargin=0.75 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.6 * inch,
        title=f"Invoice #{order.id} — Deluxe Sense",
        author="Deluxe Sense",
    )

    story: list = []
    styles = getSampleStyleSheet()

    # ---------- Brand header ----------
    story.append(
        Paragraph(
            "DELUXE SENSE",
            ParagraphStyle(
                "Brand",
                parent=styles["Heading1"],
                fontName="Helvetica-Bold",
                fontSize=18,
                leading=22,
                textColor=GOLD,
            ),
        )
    )
    story.append(
        Paragraph(
            "Luxury Niche Fragrances",
            ParagraphStyle(
                "Tagline",
                parent=styles["Normal"],
                fontSize=9,
                textColor=MUTED,
            ),
        )
    )
    story.append(Spacer(1, 28))

    # ---------- Invoice title + meta ----------
    story.append(
        Paragraph(
            "INVOICE",
            ParagraphStyle(
                "InvoiceTitle",
                parent=styles["Heading2"],
                fontName="Helvetica-Bold",
                fontSize=13,
                leading=16,
                textColor=INK,
                spaceAfter=10,
            ),
        )
    )

    meta_rows = [
        ["Order Number:", f"#{order.id}"],
        ["Date:", order.created_at.strftime("%B %d, %Y")],
        ["Status:", order.status.replace("_", " ").title()],
    ]
    meta_tbl = Table(meta_rows, colWidths=[1.4 * inch, 5.0 * inch])
    meta_tbl.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("FONTSIZE", (0, 0), (-1, -1), 10),
                ("TEXTCOLOR", (0, 0), (0, -1), MUTED),
                ("TEXTCOLOR", (1, 0), (1, -1), INK),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
            ]
        )
    )
    story.append(meta_tbl)
    story.append(Spacer(1, 24))

    # ---------- Items table ----------
    item_para_style = ParagraphStyle(
        "Item",
        fontName="Helvetica",
        fontSize=10,
        leading=13,
        textColor=INK,
    )

    rows: list[list] = [["Item", "Qty", "Unit Price", "Line Total"]]
    for item in order.items:
        product = item.product
        # ReportLab's Paragraph parses XML-like markup, so escape user data.
        name_safe = xml_escape(product.name)
        meta_safe = xml_escape(f"{product.brand} · {product.concentration}")
        line_total = item.price_at_time_of_purchase * item.quantity

        rows.append(
            [
                Paragraph(
                    f"<b>{name_safe}</b><br/>"
                    f"<font color='#7a7a7a' size='8'>{meta_safe}</font>",
                    item_para_style,
                ),
                str(item.quantity),
                f"${item.price_at_time_of_purchase:,.2f}",
                f"${line_total:,.2f}",
            ]
        )

    items_tbl = Table(
        rows,
        colWidths=[3.5 * inch, 0.7 * inch, 1.1 * inch, 1.1 * inch],
        repeatRows=1,
    )
    items_tbl.setStyle(
        TableStyle(
            [
                # Header row
                ("BACKGROUND", (0, 0), (-1, 0), INK),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, 0), 9),
                ("ALIGN", (0, 0), (0, 0), "LEFT"),
                ("ALIGN", (1, 0), (-1, 0), "RIGHT"),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
                ("TOPPADDING", (0, 0), (-1, 0), 8),
                # Body
                ("VALIGN", (0, 1), (-1, -1), "TOP"),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, ALT_ROW]),
                ("FONTNAME", (1, 1), (-1, -1), "Helvetica"),
                ("FONTSIZE", (1, 1), (-1, -1), 10),
                ("TEXTCOLOR", (1, 1), (-1, -1), INK),
                ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
                ("BOTTOMPADDING", (0, 1), (-1, -1), 10),
                ("TOPPADDING", (0, 1), (-1, -1), 10),
                ("LINEBELOW", (0, 1), (-1, -1), 0.4, RULE),
            ]
        )
    )
    story.append(items_tbl)
    story.append(Spacer(1, 18))

    # ---------- Total ----------
    total_tbl = Table(
        [["TOTAL", f"${order.total_amount:,.2f}"]],
        colWidths=[5.3 * inch, 1.1 * inch],
    )
    total_tbl.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (0, -1), 11),
                ("FONTSIZE", (1, 0), (1, -1), 13),
                ("TEXTCOLOR", (0, 0), (0, -1), INK),
                ("TEXTCOLOR", (1, 0), (1, -1), GOLD),
                ("ALIGN", (0, 0), (-1, -1), "RIGHT"),
                ("LINEABOVE", (0, 0), (-1, 0), 1.4, INK),
                ("TOPPADDING", (0, 0), (-1, -1), 12),
            ]
        )
    )
    story.append(total_tbl)
    story.append(Spacer(1, 40))

    # ---------- Footer ----------
    story.append(
        Paragraph(
            "Thank you for your purchase. Deluxe Sense — Every scent tells a story.",
            ParagraphStyle(
                "Footer",
                parent=styles["Normal"],
                fontSize=9,
                textColor=MUTED,
                alignment=1,  # centered
            ),
        )
    )

    doc.build(story)
    return buf.getvalue()
