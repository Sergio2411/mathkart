import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    """Canvas para numeración de páginas en dos pasadas (Página X de Y)."""
    def __init__(self, *args, **kwargs):
        super(NumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super(NumberedCanvas, self).showPage()
        super(NumberedCanvas, self).save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        
        # Header (except on page 1)
        if self._pageNumber > 1:
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(colors.HexColor("#64748b"))
            self.drawString(54, 750, "MATHKART — Manual de Instrucciones para el Docente")
            self.setStrokeColor(colors.HexColor("#e2e8f0"))
            self.setLineWidth(0.5)
            self.line(54, 742, 558, 742)
        
        # Footer (all pages)
        self.setFont("Helvetica", 8)
        self.setFillColor(colors.HexColor("#64748b"))
        self.setStrokeColor(colors.HexColor("#e2e8f0"))
        self.setLineWidth(0.5)
        self.line(54, 45, 558, 45)
        
        self.drawString(54, 32, "MathKart Plataforma Educativa Gamificada — https://quizzpreparatoriaciencias.web.app")
        page_str = f"Página {self._pageNumber} de {page_count}"
        self.drawRightString(558, 32, page_str)
        self.restoreState()

def build_pdf(filename="Guia_Docente_MathKart.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()
    
    # Custom styles
    primary = colors.HexColor("#4338ca")
    secondary = colors.HexColor("#6d28d9")
    dark = colors.HexColor("#0f172a")
    text_color = colors.HexColor("#334155")
    bg_card = colors.HexColor("#f8fafc")
    border_color = colors.HexColor("#cbd5e1")
    emerald = colors.HexColor("#059669")

    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=primary,
        alignment=0,
        spaceAfter=4
    )
    
    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#64748b"),
        spaceAfter=15
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=19,
        textColor=colors.HexColor("#1e1b4b"),
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=15,
        textColor=secondary,
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=text_color,
        spaceAfter=6
    )

    bold_body = ParagraphStyle(
        'BoldBody_Custom',
        parent=body_style,
        fontName='Helvetica-Bold',
        textColor=dark
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=text_color,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    code_style = ParagraphStyle(
        'Code_Custom',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=8.5,
        leading=11.5,
        textColor=colors.HexColor("#312e81"),
        backColor=colors.HexColor("#eef2ff"),
        borderPadding=6,
        spaceBefore=4,
        spaceAfter=6
    )

    tip_style = ParagraphStyle(
        'Tip_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1e293b")
    )

    story = []

    # ==========================================
    # ENCABEZADO PRINCIPAL
    # ==========================================
    story.append(Paragraph("Manual de Instrucciones para el Docente", title_style))
    story.append(Paragraph("Guía Completa: Registro, Creación de Exámenes y Conducción de Partidas en MathKart", subtitle_style))
    
    # Barra de Resumen / Info Rápida
    summary_data = [
        [
            Paragraph("<b>Plataforma Web:</b> https://quizzpreparatoriaciencias.web.app", body_style),
            Paragraph("<b>Rol:</b> Docente / Profesor", body_style)
        ],
        [
            Paragraph("<b>Requisitos:</b> Navegador Web (Chrome, Edge, Safari, Firefox)", body_style),
            Paragraph("<b>Dispositivos de Alumnos:</b> Celular, Tablet o Laptop", body_style)
        ]
    ]
    t_summary = Table(summary_data, colWidths=[280, 224])
    t_summary.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f1f5f9")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#e2e8f0")),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 8),
        ('RIGHTPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(t_summary)
    story.append(Spacer(1, 14))

    # ==========================================
    # SECCIÓN 1: REGISTRO E INICIO DE SESIÓN
    # ==========================================
    story.append(Paragraph("1. Registro y Acceso del Profesor", h1_style))
    story.append(Paragraph(
        "El acceso de los docentes está protegido mediante <b>Claves de Acceso institucionales</b>. Siga estos pasos para ingresar por primera vez o reanudar sus sesiones:",
        body_style
    ))

    pasos_registro = [
        ("Paso 1.1: Ingreso al Portal", "Abra su navegador e ingrese a <b>https://quizzpreparatoriaciencias.web.app</b>. En la pantalla inicial, haga clic en el botón o pestaña <b>«Soy Docente»</b>."),
        ("Paso 1.2: Clave de Acceso", "Ingrese su <b>Clave de Acceso</b> (código de 8 dígitos en formato <code>XXXX-XXXX</code> provisto por la institución o administrador) y presione <b>«Continuar»</b>."),
        ("Paso 1.3: Registro (Primera vez)", "Si su clave es nueva, el sistema mostrará <i>«Clave válida — Crea tu cuenta docente»</i>. Ingrese su <b>Nombre o Apodo</b> (ej. <i>Prof. Carlos</i>) y defina su <b>Contraseña</b> personal. Luego presione <b>«Completar Registro»</b>."),
        ("Paso 1.4: Inicio de Sesión habitual", "En visitas posteriores, ingrese su Clave de Acceso y su Contraseña ya establecida, o presione <b>«Ingresar con Google»</b> para acceder directamente."),
    ]
    for p_title, p_desc in pasos_registro:
        story.append(Paragraph(f"• <b>{p_title}:</b> {p_desc}", bullet_style))

    # Cuadro de Nota
    note_data = [[
        Paragraph("<b>💡 Importante:</b> Guarde bien su contraseña. Su clave de acceso identifica a su perfil y le da propiedad sobre todos los exámenes, grupos y salas que usted cree.", tip_style)
    ]]
    t_note = Table(note_data, colWidths=[504])
    t_note.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#eff6ff")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#93c5fd")),
        ('TOPPADDING', (0,0), (-1,-1), 6),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
        ('RIGHTPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(Spacer(1, 4))
    story.append(t_note)
    story.append(Spacer(1, 12))

    # ==========================================
    # SECCIÓN 2: CREACIÓN DE EXÁMENES
    # ==========================================
    story.append(Paragraph("2. Creación de Exámenes y Preguntas", h1_style))
    story.append(Paragraph(
        "Desde su panel principal (<b>Dashboard</b>) puede diseñar nuevos exámenes en pocos segundos usando el formato rápido con soporte de fórmulas matemáticas LaTeX:",
        body_style
    ))

    pasos_examen = [
        ("2.1 Abrir el Creador", "En la pestaña <b>Exámenes</b> del Dashboard, presione el botón <b>«+ Crear Examen»</b> ubicado en la esquina superior derecha."),
        ("2.2 Metadatos del Examen", "Ingrese el <b>Título del Examen</b> (ej. <i>Geometría: Triángulos y Ángulos</i>), seleccione el <b>Curso</b> (ej. <i>Matemática</i>) y el <b>Nivel escolar</b> (ej. <i>3ro Secundaria</i>)."),
        ("2.3 Redactar Preguntas en Formato Rápido", "Escriba o pegue sus preguntas en la caja de texto. Cada línea representa una pregunta separada por el símbolo de barra vertical (<code>|</code>):"),
    ]
    for p_title, p_desc in pasos_examen:
        story.append(Paragraph(f"• <b>{p_title}:</b> {p_desc}", bullet_style))

    story.append(Paragraph("<b>Estructura de cada línea:</b><br/><code>Enunciado | Opción 1 | Opción 2 | Opción 3 | Opción 4 | Número de la Correcta (1-4)</code>", code_style))

    story.append(Paragraph("<b>Ejemplo práctico con fórmulas matemáticas ($):</b>", body_style))
    story.append(Paragraph(
        "<code>Resolver: $x^2 - 5x + 6 = 0$ | $x=2, x=3$ | $x=-2, x=-3$ | $x=1, x=6$ | $x=0, x=5$ | 1<br/>"
        "Área de un triángulo de base $b$ y altura $h$ | $\\frac{b \\cdot h}{2}$ | $b \\cdot h$ | $2bh$ | $\\pi r^2$ | 1</code>",
        code_style
    ))

    pasos_examen_2 = [
        ("2.4 Procesar y Validar", "Haga clic en <b>«Generar Preguntas»</b>. El sistema procesará el texto y mostrará las tarjetas interactivas de cada pregunta con sus fórmulas matemáticas renderizadas."),
        ("2.5 Edición Visual", "Si desea corregir algún texto o cambiar la respuesta correcta, puede hacer clic en <b>Editar</b> en cualquier tarjeta o ajustar el texto en la caja superior."),
        ("2.6 Guardar", "Haga clic en <b>«Guardar Examen»</b> al final de la página. Su examen quedará listo para ser jugado inmediatamente en cualquier sala."),
    ]
    for p_title, p_desc in pasos_examen_2:
        story.append(Paragraph(f"• <b>{p_title}:</b> {p_desc}", bullet_style))

    story.append(Spacer(1, 10))

    # ==========================================
    # SECCIÓN 3: MODOS DE JUEGO Y CREAR PARTIDA
    # ==========================================
    story.append(Paragraph("3. Iniciar una Partida (Crear Sala)", h1_style))
    story.append(Paragraph(
        "Para iniciar una partida en el aula o de forma virtual, localice el examen en su lista y presione el botón <b>Iniciar Juego (▶)</b>. Podrá configurar los siguientes modos:",
        body_style
    ))

    # Tabla de Modos de Juego
    modos_data = [
        [
            Paragraph("<b>Modo</b>", bold_body),
            Paragraph("<b>Dinámica</b>", bold_body),
            Paragraph("<b>Ideal para</b>", bold_body)
        ],
        [
            Paragraph("<b>🐉 JEFE (Dragón)</b>", bold_body),
            Paragraph("Batalla cooperativa. Los estudiantes atacan al dragón con cada respuesta correcta a su propio ritmo. Sus rachas generan orbes mágicos y auras de poder.", body_style),
            Paragraph("Fomentar trabajo en equipo, motivación alta y dinamismo en clase.", body_style)
        ],
        [
            Paragraph("<b>⚡ JEFE AL RITMO</b>", bold_body),
            Paragraph("Batalla cooperativa sincronizada. Toda la clase responde la misma pregunta al mismo tiempo bajo el control del profesor.", body_style),
            Paragraph("Explicar ejercicios paso a paso y debatir soluciones juntos.", body_style)
        ],
        [
            Paragraph("<b>🏎️ CARRERA LIBRE</b>", bold_body),
            Paragraph("Competencia individual. Cada estudiante conduce un kart en una pista espacial y avanza hacia la meta con cada acierto.", body_style),
            Paragraph("Pruebas de velocidad, evaluaciones formativas y repaso.", body_style)
        ],
        [
            Paragraph("<b>🎵 AL RITMO</b>", bold_body),
            Paragraph("Competencia sincronizada individual. El profesor revela la pregunta, da tiempo y muestra la solución con ranking en vivo.", body_style),
            Paragraph("Clases magistrales y quizzes estilo concurso televisivo.", body_style)
        ],
        [
            Paragraph("<b>📝 DICTADO</b>", bold_body),
            Paragraph("Modo para preguntas abiertas o dictadas en pizarra. Se califica el puntaje y precisión del estudiante.", body_style),
            Paragraph("Evaluación diagnóstica y ejercicios de desarrollo.", body_style)
        ]
    ]
    t_modos = Table(modos_data, colWidths=[100, 254, 150])
    t_modos.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#4338ca")),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BACKGROUND', (0,1), (-1,1), colors.HexColor("#faf5ff")),
        ('BACKGROUND', (0,2), (-1,2), colors.HexColor("#ffffff")),
        ('BACKGROUND', (0,3), (-1,3), colors.HexColor("#f8fafc")),
        ('BACKGROUND', (0,4), (-1,4), colors.HexColor("#ffffff")),
        ('BACKGROUND', (0,5), (-1,5), colors.HexColor("#f8fafc")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('LEFTPADDING', (0,0), (-1,-1), 6),
        ('RIGHTPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(t_modos)
    story.append(Spacer(1, 12))

    # ==========================================
    # SECCIÓN 4: CÓMO SE UNEN Y JUEGAN LOS ESTUDIANTES
    # ==========================================
    story.append(Paragraph("4. La Sala de Espera y Conexión de Estudiantes", h1_style))
    story.append(Paragraph(
        "Al presionar <b>«Iniciar Sala»</b>, el profesor ingresa a la <b>Sala de Espera (Lobby)</b>. Esta pantalla debe proyectarse en el aula o compartirse por pantalla:",
        body_style
    ))

    pasos_lobby = [
        ("Código PIN y QR:", "En la parte superior se muestra el <b>PIN de 6 dígitos</b> y un <b>Código QR gigante</b>."),
        ("Cómo ingresa el alumno:", "El alumno ingresa a <b>https://quizzpreparatoriaciencias.web.app</b> desde su celular o laptop (o escanea el QR con la cámara de su celular)."),
        ("Identificación:", "Selecciona <b>«Soy Estudiante»</b>, escribe el PIN y su <b>Nombre / Apodo</b> (o lo escoge de la lista si asignó un Grupo)."),
        ("Personalización de Avatar:", "El alumno puede personalizar su personaje (ojos, boca, cuernos, sombreros, colores) y presiona <b>«¡Unirme al juego!»</b>."),
        ("Inicio de la Partida:", "Cuando el profesor ve que todos sus alumnos aparecen en pantalla, presiona el botón <b>«Iniciar Juego»</b> (o activa el temporizador regresivo de inicio automático)."),
    ]
    for p_title, p_desc in pasos_lobby:
        story.append(Paragraph(f"• <b>{p_title}</b> {p_desc}", bullet_style))

    story.append(Spacer(1, 12))

    # ==========================================
    # SECCIÓN 5: RESULTADOS, RANKINGS Y BUZÓN
    # ==========================================
    story.append(Paragraph("5. Resultados Finales, Orden por Intentos y Buzón de Opiniones", h1_style))
    story.append(Paragraph(
        "Al concluir la partida (al vencer al Dragón o cruzar la meta), se despliega automáticamente el podio y la pantalla de resultados finales:",
        body_style
    ))

    pasos_resultados = [
        ("🏆 Podio y Clasificación General:", "Se destacan los 3 primeros puestos con medallas (🥇, 🥈, 🥉) y se listan todos los alumnos con sus métricas de Daño, Intentos, Tiempo y puntos RPG ganados."),
        ("🎯 Ordenar por Menor Cantidad de Intentos:", "Haciendo clic en la cabecera <b>«Intentos ↑»</b>, el profesor y los estudiantes pueden ordenar la tabla de <b>menor a mayor número de intentos</b> para premiar y visibilizar a quienes resolvieron las preguntas con la mayor precisión. Si vuelve a hacer clic, regresa al orden por <b>Daño ↓</b>."),
        ("💬 Buzón de Opiniones de Estudiantes:", "En la pantalla de resultados del estudiante se habilitó una pestaña llamada <b>«Opinión»</b>. Los alumnos pueden escribir sugerencias divididas en categorías guiadas: <i>¿Qué te gustaría que haya?</i>, <i>¿Qué se puede mejorar?</i>, <i>¿Qué quitarías del juego?</i> y una calificación divertida con emojis (🤩, 😃, 😐, 🙁, 🥱)."),
        ("👨‍🏫 Lectura de Comentarios en Vivo para el Profesor:", "En el podio del profesor aparece el botón <b>«Opiniones de Estudiantes»</b> con un contador en tiempo real. Al hacer clic se abre una ventana modal donde puede leer al instante todas las sugerencias recibidas de sus alumnos."),
    ]
    for p_title, p_desc in pasos_resultados:
        story.append(Paragraph(f"• <b>{p_title}</b> {p_desc}", bullet_style))

    story.append(Spacer(1, 14))

    # Cuadro de Éxito / Cierre
    closure_data = [[
        Paragraph(
            "<b>🎉 ¡Listo para competir y aprender!</b> Con MathKart, sus clases de matemáticas y ciencias se convierten en una aventura donde los estudiantes repasan conceptos con alta motivación y feedback inmediato.",
            ParagraphStyle('Closure', parent=tip_style, fontName='Helvetica-Bold', textColor=colors.HexColor("#065f46"))
        )
    ]]
    t_closure = Table(closure_data, colWidths=[504])
    t_closure.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ecfdf5")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#6ee7b7")),
        ('TOPPADDING', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(t_closure)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Documento generado exitosamente: {os.path.abspath(filename)}")

if __name__ == "__main__":
    build_pdf()

