"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { attachPartImages, sampleParts } from "@/lib/part-data"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Inventory } from "@/components/inventory"
import { SellParts } from "@/components/sell-parts"
import { SalesHistory } from "@/components/sales-history"
import { Wrench } from "lucide-react"
import type { Part, Sale } from "@/types/database"

export default function Home() {
  const [parts, setParts] = useState<Part[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    const supabase = createClient()

    const partsRes = await supabase.from("parts").select("*").order("name")
    const salesRes = await supabase.from("sales").select("*, part:parts(*)").order("created_at", { ascending: false })

    if (partsRes.data && partsRes.data.length === 0) {
      await supabase.from("parts").insert(sampleParts)
      const seededParts = await supabase.from("parts").select("*").order("name")
      setParts(attachPartImages(seededParts.data ?? []))
    } else if (partsRes.data) {
      setParts(attachPartImages(partsRes.data))
    }

    if (salesRes.data) setSales(salesRes.data)
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card/80 px-8 py-10 shadow-xl shadow-black/5">
          <img src="/icon.svg" alt="PayParts logo" className="h-20 w-20" />
          <div className="text-center">
            <h1 className="text-2xl font-bold">PayParts</h1>
            <p className="text-sm text-muted-foreground">Vehicle Spare Parts POS</p>
          </div>
          <div className="text-muted-foreground">Loading inventory and sales...</div>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
              <Wrench className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">PayParts</h1>
              <p className="text-sm text-muted-foreground">Vehicle Spare Parts POS</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="sell" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="sell">Sell</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="sales">Sales History</TabsTrigger>
          </TabsList>

          <TabsContent value="sell">
            <SellParts parts={parts} onSaleComplete={fetchData} />
          </TabsContent>

          <TabsContent value="inventory">
            <Inventory parts={parts} onRefresh={fetchData} />
          </TabsContent>

          <TabsContent value="sales">
            <SalesHistory sales={sales} />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  )
}
