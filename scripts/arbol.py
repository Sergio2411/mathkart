import os
excluir = {"node_modules", "venv", ".venv", "env", ".git", "__pycache__"}
for raiz, dirs, archivos in os.walk("."):
    dirs[:] = [d for d in dirs if d not in excluir]
    nivel = raiz.replace(".", "").count(os.sep)
    indent = " " * 4 * nivel
    print(f"{indent}{os.path.basename(raiz)}/")
    subindent = " " * 4 * (nivel + 1)
    for archivo in archivos:
        print(f"{subindent}{archivo}")
