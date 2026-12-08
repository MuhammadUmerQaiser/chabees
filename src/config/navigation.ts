export const mainNav = [
  { label: "Shop all", href: "/shop" },
  { label: "New in", href: "/shop?sort=newest" },
  { label: "Size guide", href: "/size-guide" },
  { label: "Our story", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerNav = [
  {
    title: "Shop",
    links: [
      { label: "All T-shirts", href: "/shop" },
      { label: "New arrivals", href: "/shop?sort=newest" },
      { label: "Favourites", href: "/favorites" },
      { label: "My orders", href: "/orders" },
      { label: "Track order", href: "/track" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Size guide", href: "/size-guide" },
      { label: "FAQs", href: "/faq" },
      { label: "Shipping & returns", href: "/policies/shipping-returns" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our story", href: "/about" },
      { label: "Privacy policy", href: "/policies/privacy" },
      { label: "Terms of service", href: "/policies/terms" },
    ],
  },
] as const;
