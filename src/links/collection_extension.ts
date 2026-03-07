import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import CollectionExtensionModule from "../modules/collection_extension" 

export default defineLink(
  ProductModule.linkable.productCollection,
  CollectionExtensionModule.linkable.collectionExtension
)