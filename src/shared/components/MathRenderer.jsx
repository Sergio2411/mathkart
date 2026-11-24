import { useEffect, useRef, memo } from "react";

// El componente interno está memoizado para que React no sobrescriba su DOM
// a menos que el contenido de texto cambie explícitamente.
const MathContent = memo(({ content }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    // Solo invocar MathJax si el texto realmente tiene sintaxis matemática
    const hasMath =
      typeof content === "string" &&
      (content.includes("$") ||
        content.includes("\\(") ||
        content.includes("\\[") ||
        content.includes("\\frac") ||
        content.includes("\\sqrt"));

    if (hasMath && window.MathJax && containerRef.current) {
      const timeoutId = setTimeout(() => {
        if (containerRef.current) {
          window.MathJax.typesetClear([containerRef.current]);
          window.MathJax.typesetPromise([containerRef.current]).catch((err) =>
            console.error(err),
          );
        }
      }, 30);
      return () => clearTimeout(timeoutId);
    }
  }, [content]);

  return (
    <span
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: content || "" }}
    />
  );
});

const MathRenderer = memo(function MathRenderer({
  content,
  className,
  as: Tag = "div",
}) {
  return (
    <Tag className={className}>
      <MathContent content={content} />
    </Tag>
  );
});

export default MathRenderer;
