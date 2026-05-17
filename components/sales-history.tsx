"use client"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Receipt } from "lucide-react"
import type { Sale } from "@/types/database"

interface SalesHistoryProps {
  sales: Sale[]
}

export function SalesHistory({ sales }: SalesHistoryProps) {
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.total_price, 0)
  const totalItems = sales.reduce((sum, sale) => sum + sale.quantity, 0)
  const totalTransactions = sales.length
  const averageSale = totalTransactions ? totalRevenue / totalTransactions : 0

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Sales History
          </CardTitle>
          <div className="text-sm text-muted-foreground">
            Total Revenue: <span className="font-semibold text-foreground">₱{totalRevenue.toFixed(2)}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-3 mb-4">
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">Transactions</div>
            <div className="mt-2 text-2xl font-semibold">{totalTransactions}</div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">Items Sold</div>
            <div className="mt-2 text-2xl font-semibold">{totalItems}</div>
          </div>
          <div className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">Average Sale</div>
            <div className="mt-2 text-2xl font-semibold">₱{averageSale.toFixed(2)}</div>
          </div>
        </div>
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Part</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    No sales yet
                  </TableCell>
                </TableRow>
              ) : (
                sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">{sale.part?.name || "Unknown"}</TableCell>
                    <TableCell className="text-right">{sale.quantity}</TableCell>
                    <TableCell className="text-right">₱{sale.unit_price.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">₱{sale.total_price.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-muted-foreground">
                      {new Date(sale.created_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
