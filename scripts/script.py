import os
from google import genai

client = genai.Client()
contenido_archivos = ""
excluir = {"node_modules", "venv", ".venv", "env", ".git", "__pycache__"}
claves = ["login", "dashboard"]

for raiz, dirs, archivos in os.walk("."):
    dirs[:] = [d for d in dirs if d not in excluir]
    for archivo in archivos:
        ruta = os.path.join(raiz, archivo)
        if archivo.endswith(('.py', '.html', '.css', '.js')) and any(c in ruta.lower() for c in claves):
            try:
                with open(ruta, 'r', encoding='utf-8') as f:
                    contenido_archivos += f"\n--- Archivo: {ruta} ---\n{f.read()}\n"
            except Exception:
                pass

stream = client.interactions.create(
    agent="antigravity-preview-05-2026",
    input=f"Analiza y reorganiza el código para el login y dashboards:\n\n{contenido_archivos}",
    stream=True
)

for event in stream:
    print(event)
