import { model } from "@medusajs/framework/utils"

const CollectionExtension = model.define("collection_extension", {
  id: model.id().primaryKey(),

  collection_id: model.text().unique(),

  image: model.text().nullable(),

  // tp: model.enum(["general", "special"]).nullable(),

  color: model.enum([
    "purple",
    "green",
    "gold",
    "brown",
    "black",
    "white",
    "pink",
    "red",
    "blue",
    "orange"
  ]).nullable(),
})

export default CollectionExtension