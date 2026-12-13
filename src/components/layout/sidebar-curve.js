import estilos from "./sidebar.module.css";

// Los dos recortes cóncavos que conectan el elemento activo con el borde del
// sidebar. Se renderizan solo en escritorio (el drawer móvil no los usa).
export function CurvasActivas() {
  return (
    <>
      <span className={`${estilos.curva} ${estilos.curvaSuperior}`} aria-hidden="true" />
      <span className={`${estilos.curva} ${estilos.curvaInferior}`} aria-hidden="true" />
    </>
  );
}
