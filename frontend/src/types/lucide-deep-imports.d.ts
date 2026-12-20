// lucide-react no publica tipos para sus imports profundos por icono
// (lucide-react/dist/esm/icons/*), que usamos para tree-shaking en
// constants/icons.ts. Esta declaración ambiental da a cada uno el tipo
// LucideIcon de la raíz del paquete sin cambiar los imports en runtime.
declare module "lucide-react/dist/esm/icons/*" {
  const Icon: import("lucide-react").LucideIcon;
  export default Icon;
}
