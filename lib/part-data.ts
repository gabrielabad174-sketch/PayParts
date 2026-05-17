import type { Part } from "@/types/database"

export interface PartSeed {
  name: string
  description: string | null
  price: number
  quantity: number
}

const imageMap: Record<string, string> = {
  "Front Brake Pad": "/parts/brake-pad.svg",
  "Engine Oil Filter": "/parts/oil-filter.svg",
  "Air Filter": "/parts/air-filter.svg",
  "Spark Plug": "/parts/spark-plug.svg",
  "Car Battery": "/parts/battery.svg",
}

export const sampleParts: PartSeed[] = [
  {
    name: "Front Brake Pad",
    description: "High-performance ceramic brake pads for better stopping power.",
    price: 45.0,
    quantity: 18,
  },
  {
    name: "Engine Oil Filter",
    description: "Premium oil filter compatible with most gasoline engines.",
    price: 12.99,
    quantity: 45,
  },
  {
    name: "Air Filter",
    description: "Long-life cabin & engine air filter for improved airflow.",
    price: 24.5,
    quantity: 32,
  },
  {
    name: "Spark Plug",
    description: "Standard spark plug for reliable ignition and smooth starts.",
    price: 8.75,
    quantity: 74,
  },
  {
    name: "Car Battery",
    description: "Group 35 AGM battery for cars and light trucks.",
    price: 129.99,
    quantity: 10,
  },
]

export function getPartImageUrl(part: Pick<Part, "name">) {
  return imageMap[part.name] ?? "/placeholder.svg"
}

export function attachPartImages(parts: Part[]) {
  return parts.map((part) => ({
    ...part,
    image_url: part.image_url || getPartImageUrl(part),
  }))
}
