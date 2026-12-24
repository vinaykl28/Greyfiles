import { NextResponse } from "next/server";
import { getProduct } from "@/content/catalog";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { productId?: string };
    const product = getProduct(body.productId);
    const productId = product.id;
    // Server-authoritative amount in paise — never trust a client-sent price.
    const amount = (product.price + product.shipping) * 100;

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
          receipt: `gf_${productId}_${Date.now()}`,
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
      { error: "Unable to create evidence sign-out order." },
      { status: 500 }
    );
  }
}
