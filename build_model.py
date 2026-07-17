# -*- coding: utf-8 -*-
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

wb = openpyxl.Workbook()
ws = wb.active
ws.title = "Model"

# ---- palette ----
DARK = "0A2E36"; MINT = "02C39A"; CARD = "EAF6F2"; INPUT = "FFF6D8"; MUTE = "5E7079"
white = Font(color="FFFFFF", bold=True)
hwhite = Font(color="FFFFFF", bold=True, size=11)
bold = Font(bold=True)
muted = Font(color=MUTE, italic=True, size=9)
fill_dark = PatternFill("solid", fgColor=DARK)
fill_mint = PatternFill("solid", fgColor=MINT)
fill_card = PatternFill("solid", fgColor=CARD)
fill_input = PatternFill("solid", fgColor=INPUT)
thin = Side(style="thin", color="D5E2DE")
border = Border(left=thin, right=thin, top=thin, bottom=thin)
TRY = u'#,##0\\ ₺'
PCT = '0%'

def cell(r, c, v=None, font=None, fill=None, fmt=None, align=None, bd=False):
    cc = ws.cell(row=r, column=c)
    if v is not None: cc.value = v
    if font: cc.font = font
    if fill: cc.fill = fill
    if fmt: cc.number_format = fmt
    if align: cc.alignment = Alignment(horizontal=align, vertical="center")
    if bd: cc.border = border
    return cc

# ---- title ----
ws.merge_cells("A1:H1")
cell(1, 1, "CASHLY  ·  Indicative Financial Model", Font(bold=True, size=16, color=DARK))
ws.merge_cells("A2:N2")
cell(2, 1, "Driver-based, illustrative — concept stage. Edit the yellow assumption cells; all else recalculates. Currency: TRY (₺).", muted)

# ---- assumptions ----
cell(4, 1, "ASSUMPTIONS (edit yellow)", white, fill_dark); ws.merge_cells("A4:B4")
ass = [
    ("New SMEs / month — Year 1", 3, '0'),
    ("New SMEs / month — Year 2", 24, '0'),
    ("New SMEs / month — Year 3", 78, '0'),
    ("Monthly churn", 0.03, PCT),
    ("Blended ARPA (₺ / customer / month)", 700, TRY),
    ("Accountant commission (% of revenue)", 0.25, PCT),
    ("Variable cost: infra + AI (₺ / cust / mo)", 60, TRY),
    ("Fixed infra (₺ / month)", 1500, TRY),
    ("Team opex — Year 1 (₺ / month)", 0, TRY),
    ("Team opex — Year 2 (₺ / month)", 100000, TRY),
    ("Team opex — Year 3 (₺ / month)", 180000, TRY),
]
r0 = 5
for i, (lab, val, fmt) in enumerate(ass):
    cell(r0+i, 1, lab, None, fill_card, None, "left", True)
    cell(r0+i, 2, val, bold, fill_input, fmt, "right", True)
# assumption cell refs
A_newY1, A_newY2, A_newY3, A_churn, A_arpa, A_comm, A_var, A_fix, A_op1, A_op2, A_op3 = \
    ["$B$%d" % (r0+i) for i in range(11)]

# ---- summary KPIs ----
cell(4, 4, "SUMMARY", white, fill_dark); ws.merge_cells("D4:G4")
# month columns: month m -> projection col index (m+1); we fill projection below first row refs
# projection table layout
PR = 19  # header row of projection
rows = {
    "Month": PR,
    "New customers": PR+1,
    "Churned": PR+2,
    "Active customers (end)": PR+3,
    "MRR (₺)": PR+4,
    "Revenue (₺/mo)": PR+5,
    "Accountant commission (₺)": PR+6,
    "Net revenue (₺)": PR+7,
    "Variable cost (₺)": PR+8,
    "Fixed + team opex (₺)": PR+9,
    "Gross profit (₺)": PR+10,
    "Operating result (₺)": PR+11,
    "Cumulative result (₺)": PR+12,
}
def mcol(m):  # month m (1..36) -> column letter
    return get_column_letter(1 + m)

# summary references (M12, M24, M36)
sumrows = [
    ("Active SMEs — end Y1 / Y2 / Y3", rows["Active customers (end)"], '0'),
    ("ARR — end Y1 / Y2 / Y3 (₺)", rows["MRR (₺)"], TRY),
    ("Operating result — Y3 month (₺)", rows["Operating result (₺)"], TRY),
]
cell(5, 4, "", None, None);
hdrs = ["Metric", "Y1", "Y2", "Y3"]
for j, h in enumerate(hdrs):
    cell(5, 4+j, h, hwhite if j>0 else white, fill_mint, None, "center", True)
for i, (lab, rr, fmt) in enumerate(sumrows):
    cell(6+i, 4, lab, None, fill_card, None, "left", True)
    for j, m in enumerate([12, 24, 36]):
        if lab.startswith("ARR"):
            v = "=%s%d*12" % (mcol(m), rr)
        else:
            v = "=%s%d" % (mcol(m), rr)
        cell(6+i, 5+j, v, bold, None, fmt, "right", True)

# ---- projection table ----
cell(PR-1, 1, "36-MONTH PROJECTION", white, fill_dark); ws.merge_cells("A%d:H%d" % (PR-1, PR-1))
# label column
for name, rr in rows.items():
    cell(rr, 1, name, bold if rr in (rows["Active customers (end)"], rows["MRR (₺)"], rows["Operating result (₺)"]) else None,
         fill_card, None, "left", True)
ws.column_dimensions["A"].width = 30

# month columns
for m in range(1, 37):
    c = 1 + m
    L = get_column_letter(c)
    ws.column_dimensions[L].width = 11
    yr = (m - 1)//12 + 1
    # header
    cell(PR, c, "M%d" % m, white, fill_dark, None, "center", True)
    # new customers (per-year monthly add)
    A_new = A_newY1 if yr == 1 else (A_newY2 if yr == 2 else A_newY3)
    cell(PR+1, c, "=%s" % A_new, None, None, '0', "right", True)
    # churned (on prior active)
    if m == 1:
        cell(PR+2, c, 0, None, None, '0', "right", True)
    else:
        P = get_column_letter(c-1)
        cell(PR+2, c, "=ROUND(%s%d*%s,0)" % (P, PR+3, A_churn), None, None, '0', "right", True)
    # active end
    if m == 1:
        cell(PR+3, c, "=%s%d-%s%d" % (L, PR+1, L, PR+2), bold, None, '0', "right", True)
    else:
        P = get_column_letter(c-1)
        cell(PR+3, c, "=%s%d+%s%d-%s%d" % (P, PR+3, L, PR+1, L, PR+2), bold, None, '0', "right", True)
    # MRR
    cell(PR+4, c, "=%s%d*%s" % (L, PR+3, A_arpa), bold, None, TRY, "right", True)
    # Revenue (monthly = MRR)
    cell(PR+5, c, "=%s%d" % (L, PR+4), None, None, TRY, "right", True)
    # commission
    cell(PR+6, c, "=%s%d*%s" % (L, PR+5, A_comm), None, None, TRY, "right", True)
    # net revenue
    cell(PR+7, c, "=%s%d-%s%d" % (L, PR+5, L, PR+6), None, None, TRY, "right", True)
    # variable cost
    cell(PR+8, c, "=%s%d*%s" % (L, PR+3, A_var), None, None, TRY, "right", True)
    # fixed + opex (by year)
    opex = A_op1 if yr == 1 else (A_op2 if yr == 2 else A_op3)
    cell(PR+9, c, "=%s+%s" % (A_fix, opex), None, None, TRY, "right", True)
    # gross profit
    cell(PR+10, c, "=%s%d-%s%d" % (L, PR+5, L, PR+8), None, None, TRY, "right", True)
    # operating result
    cell(PR+11, c, "=%s%d-%s%d-%s%d" % (L, PR+7, L, PR+8, L, PR+9), bold, None, TRY, "right", True)
    # cumulative
    if m == 1:
        cell(PR+12, c, "=%s%d" % (L, PR+11), None, None, TRY, "right", True)
    else:
        P = get_column_letter(c-1)
        cell(PR+12, c, "=%s%d+%s%d" % (P, PR+12, L, PR+11), None, None, TRY, "right", True)

ws.freeze_panes = "B%d" % (PR+1)

# footer note
fr = PR + 14
ws.merge_cells("A%d:N%d" % (fr, fr))
cell(fr, 1, "Notes: Figures are founder assumptions for screening, not guarantees. Capital-light model — no inventory/hardware/lending. "
      "Key proof point is accountant-channel LTV/CAC. Replace assumptions with actuals as the MVP ships.", muted)

wb.save("C:/kobi-cashflow/Cashly-Financial-Model.xlsx")
print("saved")
