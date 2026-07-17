'use client'

import { Render } from '@measured/puck'
import { lancamentoRenderConfig } from '@/lib/lancamento/puck-config'
import type { PuckData } from '@/lib/lancamento/types'

/** Render público da landing (só os blocos, sem bundle do editor). */
export function LancamentoLanding({ data }: { data: PuckData }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return <Render config={lancamentoRenderConfig as any} data={data as any} />
}
