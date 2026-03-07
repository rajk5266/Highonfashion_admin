
import { MedusaService } from "@medusajs/framework/utils"
import CollectionExtension from "./models/collection_extension"

class CollectionExtensionService extends MedusaService({
  CollectionExtension,
}) {}

export default CollectionExtensionService