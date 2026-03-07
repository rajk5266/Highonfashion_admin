import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

export async function GET(
    req: MedusaRequest,
    res: MedusaResponse
) {
    const { id } = req.params

    const service = req.scope.resolve("collection_extension")

    const extensions = await service.listCollectionExtensions({
        collection_id: id,
    })

    const extension = extensions.length > 0 ? extensions[0] : null

    res.json({ extension })
}