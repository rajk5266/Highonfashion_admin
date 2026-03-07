import { MedusaRequest, MedusaResponse } from "@medusajs/framework"
import { COLLECTION_EXTENSION_MODULE } from "../../../../modules/collection_extension"

export const GET = async (req: MedusaRequest, res: MedusaResponse) => {
  const service = req.scope.resolve(COLLECTION_EXTENSION_MODULE)

  const { id } = req.params

  const extensions = await service.listCollectionExtensions({
    collection_id: id,
  })

  res.json({ extension: extensions[0] || null })
}

type CollectionColor = "purple" | "green" | "gold" | "brown" | "black" | "white" | "pink" | "red" | "blue" | "orange"

export const POST = async (req: MedusaRequest, res: MedusaResponse) => {
  const service = req.scope.resolve(COLLECTION_EXTENSION_MODULE)

  const { id } = req.params
  const { color, image } = req.body as { color?: string; image?: string }

  // Cast color to the enum type (validated values come from the dropdown in the widget)
  const colorValue = (color || null) as CollectionColor | null
  const imageValue = image || null

  // Try to find existing record for this collection
  const existing = await service.listCollectionExtensions({
    collection_id: id,
  })

  let extension
  if (existing.length > 0) {
    // Update: selector first, then data
    extension = await service.updateCollectionExtensions(
      { id: existing[0].id },
      { color: colorValue, image: imageValue }
    )
  } else {
    // Create new record
    extension = await service.createCollectionExtensions({
      collection_id: id,
      color: colorValue,
      image: imageValue,
    })
  }

  res.json({ extension })
}