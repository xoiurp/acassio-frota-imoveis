/**
 * Normalizações de exibição pública (itens 8 e 9 da lista do Gustavo).
 *
 * Os dados vêm do Firestore/admin e nem sempre chegam limpos: a localização
 * pode repetir o bairro como nome da região ("Trindade, Florianópolis,
 * Trindade") e os diferenciais podem vir como uma única string com itens
 * separados por ";" (colar de PDF). Estas funções corrigem a exibição sem
 * tocar no dado gravado — nunca reescrevem preços, códigos ou o Firestore.
 */

/**
 * Junta partes de localização ("bairro, cidade, região") removendo vazios e
 * repetições exatas (comparação sem acento de caixa): "Trindade,
 * Florianópolis, Trindade" vira "Trindade, Florianópolis".
 */
export function formatLocation(parts: Array<string | null | undefined>): string {
  const seen = new Set<string>()
  const out: string[] = []
  for (const part of parts) {
    const trimmed = part?.trim()
    if (!trimmed) continue
    const key = trimmed.toLocaleLowerCase('pt-BR')
    if (seen.has(key)) continue
    seen.add(key)
    out.push(trimmed)
  }
  return out.join(', ')
}

/**
 * Normaliza diferenciais vindos do Firestore/admin para uma lista limpa.
 * Aceita tanto o formato certo (string[]) quanto o legado (um item único
 * com vários diferenciais separados por ";" ou ","), além de string solta.
 * Divide, apara, descarta vazios e remove repetições.
 */
export function normalizeAmenities(items: unknown): string[] {
  if (typeof items === 'string') items = [items]
  if (!Array.isArray(items)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of items) {
    if (typeof raw !== 'string') continue
    for (const piece of raw.split(/[,;]+/)) {
      const item = piece.trim()
      if (!item) continue
      const key = item.toLocaleLowerCase('pt-BR')
      if (seen.has(key)) continue
      seen.add(key)
      out.push(item)
    }
  }
  return out
}
