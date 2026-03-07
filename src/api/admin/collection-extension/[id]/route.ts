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

  const colorValue = (color ?? null) as CollectionColor | null
  const imageValue = image ?? null

  const existing = await service.listCollectionExtensions({
    collection_id: id,
  })

  let extension

  if (existing.length > 0) {

    const [updated] = await service.updateCollectionExtensions([
      {
        id: existing[0].id,
        color: colorValue,
        image: imageValue,
      }
    ])

    extension = updated

  } else {
    extension = await service.createCollectionExtensions({
      collection_id: id,
      color: colorValue,
      image: imageValue,
    })

  }

  res.json({ extension })
}