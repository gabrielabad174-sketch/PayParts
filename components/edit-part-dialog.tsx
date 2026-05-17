"use client"

import { useState, useEffect, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Upload, X, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { Part } from "@/types/database"

interface EditPartDialogProps {
  part: Part | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onPartUpdated: () => void
}

export function EditPartDialog({ part, open, onOpenChange, onPartUpdated }: EditPartDialogProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageChanged, setImageChanged] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    quantity: "",
  })

  useEffect(() => {
    if (part) {
      setForm({
        name: part.name,
        description: part.description || "",
        price: part.price.toString(),
        quantity: part.quantity.toString(),
      })
      setImagePreview(part.image_url || null)
      setImageFile(null)
      setImageChanged(false)
      setError(null)
    }
  }, [part, open])

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImageChanged(true)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
    setImageChanged(true)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!part?.id) return
    setLoading(true)
    setError(null)

    const supabase = createClient()

    try {
      let imageUrl: string | null = part.image_url ?? null

      // Upload new image if changed
      if (imageChanged) {
        if (imageFile) {
          const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          const { data, error: uploadError } = await supabase.storage
            .from("parts")
            .upload(`images/${fileName}`, imageFile)

          if (uploadError) {
            console.error("Image upload error:", uploadError)
            setError(`Image upload failed: ${uploadError.message}`)
            return
          }

          const { data: publicData } = supabase.storage
            .from("parts")
            .getPublicUrl(`images/${fileName}`)
          imageUrl = publicData.publicUrl
        } else {
          imageUrl = null
        }
      }

      const { data: updateData, error: updateError } = await supabase
        .from("parts")
        .update({
          name: form.name,
          description: form.description || null,
          price: parseFloat(form.price) || 0,
          quantity: parseInt(form.quantity, 10) || 0,
          image_url: imageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", part.id)
        .select()

      if (updateError) {
        console.error("Update error:", updateError, "updateData:", updateData)
        setError(
          updateError.message ||
            `Failed to update part${updateError.code ? ` (${updateError.code})` : ""}`,
        )
        return
      }

      onOpenChange(false)
      onPartUpdated()
    } catch (err) {
      const message = err instanceof Error ? err.message : "An unknown error occurred"
      console.error("Error:", err)
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!part?.id) return
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error: deleteError } = await supabase.from("parts").delete().eq("id", part.id)

    if (deleteError) {
      console.error("Delete error:", deleteError)
      setError(deleteError.message || "Failed to delete part")
    } else {
      onOpenChange(false)
      onPartUpdated()
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Part</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {/* Image Upload Section */}
          <div className="flex flex-col gap-2">
            <Label>Part Image</Label>
            <div className="flex gap-2">
              {imagePreview ? (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="h-24 w-24 rounded-lg object-cover border"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-2 -right-2 bg-destructive text-white rounded-full p-1 hover:bg-destructive/90"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="h-24 w-24 rounded-lg border-2 border-dashed border-muted-foreground/25 flex items-center justify-center cursor-pointer hover:border-muted-foreground/50 transition-colors"
                >
                  <Upload className="h-6 w-6 text-muted-foreground/50" />
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-name">Name</Label>
            <Input
              id="edit-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="edit-description">Description</Label>
            <Input
              id="edit-description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="flex gap-4">
            <div className="flex flex-col gap-2 flex-1">
              <Label htmlFor="edit-price">Price (₱)</Label>
              <Input
                id="edit-price"
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <Label htmlFor="edit-quantity">Quantity</Label>
              <Input
                id="edit-quantity"
                type="number"
                min="0"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Saving..." : "Save Changes"}
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete} disabled={loading}>
              Delete
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
