import { InvoicePage } from "@/features/invoice"

export const metadata = { title: "Invoice" }

export default function Page() {
  return (
    <div className="container mx-auto min-w-0 p-6">
      <InvoicePage />
    </div>
  )
}
