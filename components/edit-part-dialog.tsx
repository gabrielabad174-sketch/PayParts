"use client"

import { useState, useEffect } from "react"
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
import type { Part } from "@/types/database"

interface EditPartDialogProps {
  part: Part | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onPartUpdated: () => void
}

export function EditPartDialog({ part, open, onOpenChange, onPartUpdated }: EditPartDialogProps) {
  const [loading, setLoading] = useState(false)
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
    }
  }, [part])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!part) return
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase
      .from("parts")
      .update({
        name: form.name,
        description: form.description || null,
        price: parseFloat(form.price) || 0,
        quantity: parseInt(form.quantity) || 0,
        updated_at: new Date().toISOString(),
      })
      .eq("id", part.id)

    if (!error) {
      onOpenChange(false)
      onPartUpdated()
    }

    setLoading(false)
  }

  const handleDelete = async () => {
    if (!part) return
    setLoading(true)

    const supabase = createClient()
    const { error } = await supabase.from("parts").delete().eq("id", part.id)

    if (!error) {
      onOpenChange(false)
      onPartUpdated()
    }

    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Part</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
