import estilos from "./sidebar.module.css";

// Recortes cóncavos del indicador compartido por los paneles de escritorio.
// El drawer móvil utiliza enlaces en cápsula completa.
export function CurvasActivas() {
  return <span className={estilos.curvasActivas} aria-hidden="true" />;
}
