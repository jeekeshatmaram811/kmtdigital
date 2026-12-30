import { NextResponse } from "next/server";
import { getRazorpay, getRazorpayKeyId } from "@/lib/razorpay";
import { getPrisma } from "@/lib/db";
import { parseVariantOptions, variantLabel } from "@/lib/variants";

type CreateOrderInput = {
  items?: { productId: string; variantId?: string | null; quantity: number }[];
  customer?: { name: string; email: string; phone: string };
  shipping?: { address: string; city: string; state: string; pincode: string };
};

function generateOrderNumber() {
  const random = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `KMT${Date.now().toString(36).toUpperCase()}${random}`;
}

export async function POST(request: Request) {
  let body: CreateOrderInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { items, customer, shipping } = body;

  if (!items || items.length === 0) {
    return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
  }
  if (!customer?.name || !customer?.email || !customer?.phone) {
    return NextResponse.json({ error: "Customer details are required" }, { status: 400 });
  }
  if (!shipping?.address || !shipping?.city || !shipping?.state || !shipping?.pincode) {
    return NextResponse.json({ error: "Shipping address is required" }, { status: 400 });
  }

  const prisma = getPrisma();

  const productIds = items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    include: {
      images: { orderBy: { position: "asc" }, take: 1 },
      options: { orderBy: { position: "asc" } },
      variants: true,
    },
  });
  const productById = new Map(products.map((p) => [p.id, p]));

  // Work out what each cart line is and what it costs from the database,
  // never from prices the browser sent.
  const lines = [];
  for (const item of items) {
    const product = productById.get(item.productId);
    if (!product || !product.isActive) {
      return NextResponse.json(
        { error: "One or more items are no longer available" },
        { status: 400 }
      );
    }

    const quantity = Number(item.quantity);
    let variant: (typeof product.variants)[number] | null = null;
    if (product.variants.length > 0) {
      variant = product.variants.find((v) => v.id === item.variantId) ?? null;
      if (!variant) {
        return NextResponse.json(
          { error: `Please choose the options for "${product.name}" again` },
          { status: 400 }
        );
      }
    } else if (item.variantId) {
      return NextResponse.json(
        { error: "One or more items are no longer available" },
        { status: 400 }
      );
    }

    const label = variant
      ? variantLabel(
          parseVariantOptions(variant.options),
          product.options.map((o) => o.name)
        )
      : null;
    const available = variant ? variant.stock : product.stock;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > available) {
      return NextResponse.json(
        { error: `Not enough stock for "${product.name}${label ? ` (${label})` : ""}"` },
        { status: 400 }
      );
    }

    const unitPrice = variant?.price ?? product.price;
    lines.push({
      productId: product.id,
      variantId: variant?.id ?? null,
      productName: product.name,
      variantLabel: label,
      productImage: variant?.imageUrl ?? product.images[0]?.url,
      unitPrice,
      quantity,
      lineTotal: unitPrice * quantity,
    });
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);

  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const freeShippingThreshold = settings?.freeShippingThreshold ?? null;
  const standardShippingFee = settings?.standardShippingFee ?? 0;
  const shippingFee =
    freeShippingThreshold !== null && subtotal >= freeShippingThreshold
      ? 0
      : standardShippingFee;

  const total = subtotal + shippingFee;

  if (total * 100 < 100) {
    return NextResponse.json({ error: "Order total is too low" }, { status: 400 });
  }

  const orderNumber = generateOrderNumber();

  try {
    const razorpay = await getRazorpay();
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(total * 100),
      currency: "INR",
      receipt: orderNumber,
    });

    await prisma.order.create({
      data: {
        orderNumber,
        status: "PENDING",
        razorpayOrderId: razorpayOrder.id,
        subtotal,
        shippingFee,
        total,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        shippingAddress: shipping.address,
        shippingCity: shipping.city,
        shippingState: shipping.state,
        shippingPincode: shipping.pincode,
        items: { create: lines },
      },
    });

    return NextResponse.json({
      order_id: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key_id: await getRazorpayKeyId(),
      orderNumber,
    });
  } catch (error) {
    const statusCode =
      typeof error === "object" && error !== null && "statusCode" in error
        ? Number((error as { statusCode?: number }).statusCode)
        : undefined;

    if (statusCode === 401) {
      return NextResponse.json(
        { error: "Razorpay authentication failed" },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
