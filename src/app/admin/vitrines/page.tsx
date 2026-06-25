import { AdminDataTable } from '@/components/admin/AdminDataTable'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { SHOWCASES_SEED } from '@/lib/data/mock/showcases.seed'
import type { Showcase } from '@/types/showcase'

export default function AdminShowcasesPage() {
  const showcases = SHOWCASES_SEED

  return (
    <>
      <AdminPageHeader
        eyebrow="/ Editorial"
        title="Vitrines"
        description="Vitrines controlam blocos do site público, como destaques da home, regiões e listas editoriais."
      />
      <AdminDataTable<Showcase>
        rows={showcases}
        getRowKey={(showcase) => showcase.id}
        columns={[
          { header: 'Título', render: (showcase) => showcase.title },
          { header: 'Slug', render: (showcase) => showcase.slug },
          { header: 'Modo', render: (showcase) => showcase.type },
          { header: 'Posição', render: (showcase) => showcase.placement },
          { header: 'Itens', render: (showcase) => showcase.itemIds.length || 'dinâmico' },
          { header: 'Status', render: (showcase) => showcase.status },
        ]}
      />
    </>
  )
}
