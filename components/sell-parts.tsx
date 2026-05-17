"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  const [amountPaid, setAmountPaid] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "card">("cash")
  const [paymentError, setPaymentError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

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
  const paidAmount = parseFloat(amountPaid) || 0
  const change = Math.max(paidAmount - total, 0)
  const isPaidEnough = paidAmount >= total && cart.length > 0

  const completeSale = async () => {
    if (cart.length === 0) return
    if (paidAmount < total) {
      setPaymentError("Amount paid must be equal to or greater than the total.")
      return
    }

    setLoading(true)
    setPaymentError(null)
    setSuccessMessage(null)

    const supabase = createClient()

    try {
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
      setAmountPaid("")
      setPaymentMethod("cash")
      setSuccessMessage(
        `Sale complete! Received ₱${paidAmount.toFixed(2)} and returned ₱${change.toFixed(2)}.`,
      )
      onSaleComplete()
    } catch (error) {
      console.error("Sale error:", error)
      setPaymentError("Unable to complete sale. Please try again.")
    } finally {
      setLoading(false)
    }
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

                <div className="grid gap-4 mt-4">
                  <div className="grid gap-2">
                    <Label>Payment Method</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant={paymentMethod === "cash" ? "secondary" : "outline"}
                        onClick={() => setPaymentMethod("cash")}
                      >
                        Cash
                      </Button>
                      <Button
                        size="sm"
                        variant={paymentMethod === "card" ? "secondary" : "outline"}
                        onClick={() => setPaymentMethod("card")}
                      >
                        Card
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="amount-paid">Amount Paid</Label>
                    <Input
                      id="amount-paid"
                      type="number"
                      step="0.01"
                      min="0"
                      value={amountPaid}
                      onChange={(e) => setAmountPaid(e.target.value)}
                      placeholder={`Enter amount for ₱${total.toFixed(2)}`}
                    />
                  </div>

                  <div className="rounded-lg border border-border bg-muted/5 p-4">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Total</span>
                      <span className="font-semibold">₱{total.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground mt-1">
                      <span>{paymentMethod === "cash" ? "Change due" : "Charge"}</span>
                      <span className="font-semibold">₱{change.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground mt-1">
                      <span>Payment method</span>
                      <span className="font-semibold capitalize">{paymentMethod}</span>
                    </div>
                  </div>
                </div>

                {paymentError && (
                  <div className="rounded-md border border-destructive/70 bg-destructive/10 p-3 text-sm text-destructive">
                    {paymentError}
                  </div>
                )}
                {successMessage && (
                  <div className="rounded-md border border-primary/70 bg-primary/10 p-3 text-sm text-primary">
                    {successMessage}
                  </div>
                )}

                <div className="border-t pt-4 mt-2">
                  <div className="flex justify-between text-lg font-semibold mb-4">
                    <span>Total</span>
                    <span>₱{total.toFixed(2)}</span>
                  </div>
                  <Button
                    className="w-full"
                    onClick={completeSale}
                    disabled={loading || cart.length === 0 || paidAmount < total}
                  >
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
