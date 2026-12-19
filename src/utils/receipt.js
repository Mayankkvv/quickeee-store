import { formatINR } from './currency.js';

export function formatOrderDateTime(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  }) + ' IST';
}

export function formatDeliveryDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

export function buildReceiptText(order) {
  const divider = '----------------------------------------';
  const isCod = order.paymentMethod === 'Cash on Delivery';

  const itemLines = order.items.map(
    (item) =>
      `- ${item.brand} ${item.name} (${item.variant}) x${item.qty}  ${formatINR(
        item.price * item.qty
      )}`
  );

  const addressLines = order.address
    ? [
        `${order.address.label} — ${order.address.fullName} (+91 ${order.address.phone})`,
        `${order.address.line1}, ${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
      ]
    : ['Not specified'];

  const lines = [
    'TREAD. — ORDER RECEIPT (DEMO / MOCKED PAYMENT)',
    divider,
    `Order ID:           ${order.orderId}`,
    `Date & Time:        ${formatOrderDateTime(order.placedAt)}`,
    `Payment Method:     ${order.paymentMethod}${
      order.paymentDetail ? ` (${order.paymentDetail})` : ''
    }`,
    `Estimated Delivery: ${formatDeliveryDate(order.estimatedDelivery)}`,
    divider,
    'DELIVERY ADDRESS',
    ...addressLines,
    divider,
    'ITEMS',
    ...itemLines,
    divider,
    `Total MRP:          ${formatINR(order.totals.totalMrp)}`,
    ...(order.totals.productDiscount > 0
      ? [`Product Discount:   - ${formatINR(order.totals.productDiscount)}`]
      : []),
    ...(order.totals.activeCoupon && order.totals.couponDiscount > 0
      ? [
          `Coupon (${order.totals.activeCoupon.code}):   - ${formatINR(
            order.totals.couponDiscount
          )}`,
        ]
      : []),
    `Delivery Fee:       ${
      order.totals.deliveryFee === 0
        ? 'FREE'
        : formatINR(order.totals.deliveryFee)
    }`,
    divider,
    `${isCod ? 'Amount Due (COD):  ' : 'Amount Paid:       '} ${formatINR(
      order.totals.amountPayable
    )}`,
    ...(order.totals.totalSavings > 0
      ? [`Total Savings:      ${formatINR(order.totals.totalSavings)}`]
      : []),
    divider,
    'Note: Simulated order for the Quickeee Engineering Assignment.',
  ];

  return lines.join('\n');
}

export function downloadReceiptFile(order) {
  const text = buildReceiptText(order);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${order.orderId}-receipt.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}