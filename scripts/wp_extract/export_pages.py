import os
import mysql.connector

# --- CONFIGURE THESE ---
DB_HOST = "127.0.0.1"
DB_PORT = 3307
DB_USER = "root"
DB_PASSWORD = "root"
DB_NAME = "wordpress"
EXPORT_DIR = "exported_pages"

# --- CREATE EXPORT DIRECTORY ---
os.makedirs(EXPORT_DIR, exist_ok=True)

# --- CONNECT TO DATABASE ---
conn = mysql.connector.connect(
    host=DB_HOST,
    port=DB_PORT,
    user=DB_USER,
    password=DB_PASSWORD,
    database=DB_NAME
)

cursor = conn.cursor(dictionary=True)

# --- QUERY PUBLISHED PAGES ---
cursor.execute("""
    SELECT ID, post_title, post_name, post_content
    FROM wp_posts
    WHERE post_type='page' AND post_status='publish'
""")

pages = cursor.fetchall()
print(f"Found {len(pages)} published pages.")

# --- EXPORT EACH PAGE AS HTML FILE ---
for page in pages:
    filename = f"{page['post_name']}.html"
    filepath = os.path.join(EXPORT_DIR, filename)
    
    # Wrap content in basic HTML structure
    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>{page['post_title']}</title>
</head>
<body>
{page['post_content']}
</body>
</html>"""
    
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(html_content)

print(f"Exported {len(pages)} pages to '{EXPORT_DIR}'.")

cursor.close()
conn.close()

