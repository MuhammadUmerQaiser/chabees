import { siteConfig } from "@/config/site";

const { shipping, payment, customSizing } = siteConfig;

export const faqs = [
  {
    q: "How do I pay for my order?",
    a: `We accept direct bank transfer and Easypaisa / JazzCash only — no card details are ever asked for on this website. Place your order, transfer the total to one of the accounts shown at checkout, then send the payment screenshot with your order number on WhatsApp. Orders are held for ${payment.holdHours} hours while we wait for payment.`,
  },
  {
    q: "How long does delivery take?",
    a: `Standard sizes ship within ${shipping.standardDays} after payment is confirmed. Made-to-measure pieces take ${shipping.customDays}. We deliver nationwide across Pakistan.`,
  },
  {
    q: "How much is delivery?",
    a: `A flat Rs ${shipping.flatRate} per order, and free on orders above Rs ${shipping.freeShippingThreshold.toLocaleString("en-PK")}.`,
  },
  {
    q: "What is made-to-measure sizing?",
    a: `On any tee you can choose "Custom size" and enter your own chest, length, shoulder and sleeve measurements. We cut and stitch the piece to those measurements for a flat Rs ${customSizing.fee} extra. Our size guide shows exactly how to measure.`,
  },
  {
    q: "How do your tees fit?",
    a: "Our tees are cut oversized or relaxed with dropped shoulders. If you prefer a closer fit, size down — or use the size finder on each product page for a recommendation based on your height and weight.",
  },
  {
    q: "Can I exchange or return?",
    a: "Standard-size pieces can be exchanged within 7 days of delivery if unworn, unwashed and with tags. Made-to-measure pieces are final sale unless there is a manufacturing defect.",
  },
  {
    q: "How do I care for the embroidery?",
    a: "Wash inside out in cold water on a gentle cycle, never bleach or tumble dry, and iron on the reverse side only. Dry flat in shade to keep the threadwork bright.",
  },
];

export interface PolicySection {
  heading: string;
  body: string[];
}
export interface Policy {
  slug: string;
  title: string;
  updated: string;
  sections: PolicySection[];
}

export const policies: Policy[] = [
  {
    slug: "shipping-returns",
    title: "Shipping & Returns",
    updated: "2026-12-01",
    sections: [
      {
        heading: "Delivery",
        body: [
          `We deliver across Pakistan through trusted courier partners. Standard sizes are dispatched within ${shipping.standardDays} of payment confirmation; made-to-measure pieces within ${shipping.customDays}.`,
          `Delivery is Rs ${shipping.flatRate} per order and free above Rs ${shipping.freeShippingThreshold.toLocaleString("en-PK")}. You'll receive a tracking number on WhatsApp once your order ships.`,
        ],
      },
      {
        heading: "Exchanges",
        body: [
          "Standard-size items can be exchanged for a different size within 7 days of delivery. Items must be unworn, unwashed and in original packaging with tags attached.",
          "To request an exchange, message us on WhatsApp with your order number. Return shipping for size exchanges is paid by the customer.",
        ],
      },
      {
        heading: "Made-to-measure",
        body: [
          "Custom-sized pieces are made specifically for you and are final sale. If there is a manufacturing defect or the garment differs from the measurements you submitted, we will remake it free of charge.",
        ],
      },
      {
        heading: "Damaged or incorrect items",
        body: [
          "If your parcel arrives damaged or you receive the wrong item, contact us within 48 hours of delivery with photos and we'll make it right at no cost to you.",
        ],
      },
    ],
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    updated: "2026-12-01",
    sections: [
      {
        heading: "What we collect",
        body: [
          "When you place an order we collect your name, phone number, delivery address and (optionally) email — only what is needed to deliver your order.",
          "Your cart, favourites and order history are stored in your own browser (local storage). They are not sent to any server by this website.",
        ],
      },
      {
        heading: "Payments",
        body: [
          "We never ask for card numbers, PINs or passwords. Payment is made by you directly through your bank or wallet app to our account. Never share an OTP with anyone claiming to be from CHABEES.",
        ],
      },
      {
        heading: "How we use your information",
        body: [
          "Your details are used only to confirm payment, deliver your order and contact you about it. We do not sell or share your data with third parties other than the courier delivering your parcel.",
        ],
      },
      {
        heading: "Your choices",
        body: [
          "You can clear your cart, favourites and order history at any time by clearing your browser's site data. To ask us to delete order records we hold, message us on WhatsApp or email.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms of Service",
    updated: "2026-12-01",
    sections: [
      {
        heading: "Orders",
        body: [
          `An order is confirmed only once we receive full payment. Unpaid orders are released after ${payment.holdHours} hours.`,
          "Prices are in Pakistani Rupees (PKR) and may change without notice; the price shown when you placed your order is honoured.",
        ],
      },
      {
        heading: "Product colours & embroidery",
        body: [
          "Each piece is embroidered and finished by hand, so slight variations in thread placement and colour are part of the craft and not considered defects.",
        ],
      },
      {
        heading: "Intellectual property",
        body: [
          "All designs, photographs and content on this site belong to CHABEES and may not be reproduced without written permission.",
        ],
      },
    ],
  },
];
