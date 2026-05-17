"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingCart, Minus, Plus, X } from "lucide-react"
import type { Part } from "@/types/database"

interface CartItem {
  part: Part
  quantity: number
}

interface SellPartsProps {
  parts: Part[]
  onSaleComplete: () => void
}

export function SellParts({ parts, onSaleComplete }: SellPartsProps) {
  const [cart, setCart] = useState<CartItem[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)

  const filteredParts = parts.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
  )

  const addToCart = (part: Part) => {
    const existing = cart.find((item) => item.part.id === part.id)
    if (existing) {
      if (existing.quantity < part.quantity) {
        setCart(
          cart.map((item) =>
            item.part.id === part.id ? { ...item, quantity: item.quantity + 1 } : item
          )
        )
      }
    } else {
      if (part.quantity > 0) {
        setCart([...cart, { part, quantity: 1 }])
      }
    }
  }

  const updateCartQuantity = (partId: string, delta: number) => {
    setCart(
      cart
        .map((item) => {
          if (item.part.id === partId) {
            const newQty = item.quantity + delta
            if (newQty <= 0) return null
            if (newQty > item.part.quantity) return item
            return { ...item, quantity: newQty }
          }
          return item
        })
        .filter(Boolean) as CartItem[]
    )
  }

  const removeFromCart = (partId: string) => {
    setCart(cart.filter((item) => item.part.id !== partId))
  }

  const total = cart.reduce((sum, item) => sum + item.part.price * item.quantity, 0)

  const completeSale = async () => {
    if (cart.length === 0) return
    setLoading(true)

    const supabase = createClient()

    for (const item of cart) {
      await supabase.from("sales").insert({
        part_id: item.part.id,
        quantity: item.quantity,
        unit_price: item.part.price,
        total_price: item.part.price * item.quantity,
      })

      await supabase
        .from("parts")
        .update({ quantity: item.part.quantity - item.quantity })
        .eq("id", item.part.id)
    }

    setCart([])
    setLoading(false)
    onSaleComplete()
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Sell Parts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Input
              placeholder="Search parts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mb-4"
            />
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Image</TableHead>
                    <TableHead>Part</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Stock</TableHead>
                    <TableHead className="w-24"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredParts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                        No parts found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredParts.map((part) => (
                      <TableRow key={part.id}>
                        <TableCell>
                          <img
                            src={part.image_url ?? "/placeholder.svg"}
                            alt={part.name}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{part.name}</div>
                            {part.description && (
                              <div className="text-sm text-muted-foreground">{part.description}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">₱{part.price.toFixed(2)}</TableCell>
                        <TableCell className="text-right">
                          <span className={part.quantity === 0 ? "text-destructive" : ""}>
                            {part.quantity}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            onClick={() => addToCart(part)}
                            disabled={part.quantity === 0}
                          >
                            Add
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <Card>
          <CardHeader>
            <CardTitle>Cart</CardTitle>
          </CardHeader>
          <CardContent>
            {cart.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">Cart is empty</p>
            ) : (
              <div className="flex flex-col gap-4">
                {cart.map((item) => (
                  <div key={item.part.id} className="flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{item.part.name}</div>
                      <div className="text-sm text-muted-foreground">
                        ₱{item.part.price.toFixed(2)} each
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => updateCartQuantity(item.part.id, -1)}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center">{item.quantity}</span>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => updateCartQuantity(item.part.id, 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        onClick={() => removeFromCart(item.part.id)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
                <div className="border-t pt-4 mt-2">
                  <div className="flex justify-between text-lg font-semibold mb-4">
                    <span>Total</span>
                    <span>₱{total.toFixed(2)}</span>
                  </div>
                  <Button className="w-full" onClick={completeSale} disabled={loading}>
                    {loading ? "Processing..." : "Complete Sale"}
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
