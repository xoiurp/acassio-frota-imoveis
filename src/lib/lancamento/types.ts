/** Formato de dados do Puck (compartilhado app ↔ worker). */
export type PuckData = {
  content: { type: string; props: Record<string, unknown> }[]
  root: { props?: Record<string, unknown> }
}
