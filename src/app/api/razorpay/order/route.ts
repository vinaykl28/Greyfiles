import { NextResponse } from "next/server";
import {
  MAX_QTY_PER_ITEM,
  computeTotals,
  findProduct,
  getProduct,
  type OrderLine,
  type ProductId,
} from "@/content/catalog";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      productId?: string;
      items?: { productId?: string; qty?: number }[];
    };

    let lines: OrderLine[] = [];

    if (Array.isArray(body.items) && body.items.length > 0) {
      for (const raw of body.items) {
        const product = findProduct(raw.productId);
        const qty = Math.floor(Number(raw.qty));
        if (product && qty > 0) {
          lines.push({
            productId: product.id as ProductId,
            qty: Math.min(qty, MAX_QTY_PER_ITEM),
          });
        }
      }
    } else if (body.productId) {
      const product = getProduct(body.productId);
      lines = [{ productId: product.id, qty: 1 }];
    }

    if (lines.length === 0) {
      return NextResponse.json(
        { error: "Your bag is empty." },
        { status: 400 }
      );
    }

    // Server-authoritative amount in paise — never trust a client-sent price.
    const totals = computeTotals(lines);
    const amount = totals.total * 100;
    const receiptLabel =
      lines.length === 1 ? lines[0].productId : `bag_${lines.length}`;

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount,
          currency: "INR",
          receipt: `gf_${receiptLabel}_${Date.now()}`,
        }),
      });

      if (rzpRes.ok) {
        const order = (await rzpRes.json()) as {
          id: string;
          amount: number;
          currency: string;
        };
        return NextResponse.json({
          mode: "razorpay_test",
          keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? keyId,
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
        });
      }
    }

    // Local Test Mode fallback when Razorpay keys are not yet configured
    return NextResponse.json({
      mode: "simulated_test",
      keyId: "rzp_test_greyfiles_local",
      orderId: `order_test_${Date.now()}`,
      amount,
      currency: "INR",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to create order." },
      { status: 500 }
    );
  }
}
