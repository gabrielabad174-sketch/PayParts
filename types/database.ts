export interface Part {
  id: string
  name: string
  description: string | null
  price: number
  quantity: number
  created_at: string
  updated_at: string
  image_url?: string | null
}

export interface Sale {
  id: string
  part_id: string
  quantity: number
  unit_price: number
  total_price: number
  created_at: string
  part?: Part
}
