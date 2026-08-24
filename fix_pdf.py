import re
with open('CTS_Brain_Tumor/pipeline/pdf_report.py', 'r', encoding='utf-8') as f:
    c = f.read()

new_func = """def _add_llm_report(
    story,
    llm_report,
    body_style
):
    \"\"\"
    Render the Groq-generated report into the PDF.
    \"\"\"

    report_text = str(llm_report).strip()
    
    # Replace unicode hyphens with standard ASCII hyphen
    replacements = {
        chr(0x2010): "-", chr(0x2011): "-", chr(0x2012): "-", chr(0x2013): "-", chr(0x2014): "-", chr(0x00ad): "-",
        chr(0x2018): "'", chr(0x2019): "'", chr(0x201c): '"', chr(0x201d): '"', chr(0x25a0): "-", chr(0x25fc): "-"
    }
    for k, v in replacements.items():
        report_text = report_text.replace(k, v)

    heading_style = ParagraphStyle("""

c = re.sub(r'def _add_llm_report\(.*?heading_style = ParagraphStyle\(', new_func, c, flags=re.DOTALL)

with open('CTS_Brain_Tumor/pipeline/pdf_report.py', 'w', encoding='utf-8') as f:
    f.write(c)
