import { NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { CHRISTMAS_PLAN_ID, isChristmasPackOnSale } from "@/lib/pricing"

export async function GET() {
  try {
    const supabase = await createClient()

    const { data: plans, error } = await supabase
      .from("payment_plans")
      .select("id, name, dodo_product_id, credits, price_cents")
      .order("credits", { ascending: true })

    if (error) {
      return NextResponse.json({ error: "Failed to fetch payment plans" }, { status: 500 })
    }

    // The Christmas Pack is sold only until its real end date, then disappears from every pack list.
    const onSale = (plans || []).filter((plan) => plan.id !== CHRISTMAS_PLAN_ID || isChristmasPackOnSale())
    const response = NextResponse.json(onSale)
    
    // Add caching headers
    response.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600')
    response.headers.set('CDN-Cache-Control', 'public, max-age=300')
    response.headers.set('Vercel-CDN-Cache-Control', 'public, max-age=300')
    
    return response
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
