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
    
    clean_text = ""
    for char in report_text:
        if ord(char) > 127:
            if char in '“”"':
                clean_text += '"'
            elif char in "‘’'":
                clean_text += "'"
            else:
                clean_text += "-"
        else:
            clean_text += char
            
    report_text = clean_text

    heading_style = ParagraphStyle("""

c = re.sub(r'def _add_llm_report\(.*?heading_style = ParagraphStyle\(', new_func, c, flags=re.DOTALL)

with open('CTS_Brain_Tumor/pipeline/pdf_report.py', 'w', encoding='utf-8') as f:
    f.write(c)
