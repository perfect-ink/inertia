import { useUpdateFolder } from '@/api/folders'
import type { Folder } from '@/types'
import IconPickerDialog from './IconPickerDialog'

// Choose a product's icon: a line icon, an emoji or an uploaded image, or
// clear it for the default.
export default function ProjectIconDialog({ project, onClose }: { project: Folder | null; onClose: () => void }) {
  const updateFolder = useUpdateFolder()
  return (
    <IconPickerDialog
      item={project}
      noun="product"
      onSave={(changes, callbacks) => project && updateFolder.mutate({ id: project.id, ...changes }, callbacks)}
      onClose={onClose}
    />
  )
}
