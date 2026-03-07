import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { Container, Heading, Input, Button, Select, Label, Text } from "@medusajs/ui"
import { DetailWidgetProps, AdminCollection } from "@medusajs/framework/types"
import { useState, useEffect } from "react"

const COLOR_OPTIONS = [
  "purple", "green", "gold", "brown", "black",
  "white", "pink", "red", "blue", "orange",
] as const

type CollectionColor = typeof COLOR_OPTIONS[number]

const CollectionWidget = ({ data }: DetailWidgetProps<AdminCollection>) => {
  const [color, setColor] = useState<CollectionColor | "">("")
  const [image, setImage] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Load existing extension data on mount
  useEffect(() => {
    fetch(`/admin/collection-extension/${data.id}`)
      .then((res) => res.json())
      .then(({ extension }) => {
        if (extension) {
          setColor(extension.color || "")
          setImage(extension.image || "")
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [data.id])

  const saveExtension = async () => {
  setSaving(true)
  setSaved(false)

  try {
    const res = await fetch(`/admin/collection-extension/${data.id}`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        color: color || null,
        image: image || null,
      }),
    })

    const responseData = await res.json()

    setSaved(true)
  } catch (err) {
    console.error("Failed to save collection extension", err)
  } finally {
    setSaving(false)
  }
}
  // const saveExtension = async () => {
  //   setSaving(true)
  //   setSaved(false)
  //   try {
  //     await fetch(`/admin/collection-extension/${data.id}`, {
  //       method: "POST",
  //       credentials: "include",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         color: color || null,
  //         image: image || null,
  //       }),
  //     })
  //     setSaved(true)
  //   } catch (err) {
  //     console.error("Failed to save collection extension", err)
  //   } finally {
  //     setSaving(false)
  //   }
  // }

  return (
    <Container className="flex flex-col gap-y-4 p-6">
      <Heading level="h2">Collection Settings</Heading>

      {loading ? (
        <Text>Loading...</Text>
      ) : (
        <>
          <div className="flex flex-col gap-y-1">
            <Label>Color Theme</Label>
            <Select value={color} onValueChange={(val) => setColor(val as CollectionColor)}>
              <Select.Trigger>
                <Select.Value placeholder="Select a color" />
              </Select.Trigger>
              <Select.Content>
                {COLOR_OPTIONS.map((c) => (
                  <Select.Item key={c} value={c}>
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
          </div>

          <div className="flex flex-col gap-y-1">
            <Label>Collection Image URL</Label>
            <Input
              placeholder="https://example.com/image.jpg"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-x-3">
            <Button onClick={saveExtension} isLoading={saving}>
              Save
            </Button>
            {saved && <Text className="text-green-500 text-sm">Saved successfully!</Text>}
          </div>
        </>
      )}
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "product_collection.details.before",
})

export default CollectionWidget