"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Package, Edit } from "lucide-react"
import { AddPartDialog } from "./add-part-dialog"
import { EditPartDialog } from "./edit-part-dialog"
import type { Part } from "@/types/database"

interface InventoryProps {
  parts: Part[]
  onRefresh: () => void
}

export function Inventory({ parts, onRefresh }: InventoryProps) {
  const [editPart, setEditPart] = useState<Part | null>(null)
  const [editOpen, setEditOpen] = useState(false)

  const handleEdit = (part: Part) => {
    setEditPart(part)
    setEditOpen(true)
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Inventory
            </CardTitle>
            <AddPartDialog onPartAdded={onRefresh} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-24">Image</TableHead>
                  <TableHead>Part Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Quantity</TableHead>
                  <TableHead className="w-20"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No parts in inventory. Add your first part to get started.
                    </TableCell>
                  </TableRow>
                ) : (
                  parts.map((part) => (
                    <TableRow key={part.id}>
                      <TableCell>
                        <img
                          src={part.image_url ?? "/placeholder.svg"}
                          alt={part.name}
                          className="h-12 w-12 rounded-lg object-cover"
                        />
                      </TableCell>
                      <TableCell className="font-medium">{part.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {part.description || "-"}
                      </TableCell>
                      <TableCell className="text-right">₱{part.price.toFixed(2)}</TableCell>
                      <TableCell className="text-right">
                        <span className={part.quantity === 0 ? "text-destructive font-medium" : ""}>
                          {part.quantity}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button size="icon" variant="ghost" onClick={() => handleEdit(part)}>
                          <Edit className="h-4 w-4" />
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

      <EditPartDialog
        part={editPart}
        open={editOpen}
        onOpenChange={setEditOpen}
        onPartUpdated={onRefresh}
      />
    </>
  )
}
