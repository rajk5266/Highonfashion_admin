

import CollectionExtensionService from "./service"
import { Module } from "@medusajs/framework/utils"

export const COLLECTION_EXTENSION_MODULE = "collection_extension"

export default Module(COLLECTION_EXTENSION_MODULE, {
  service: CollectionExtensionService,
})