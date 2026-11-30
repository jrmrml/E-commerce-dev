export const TAX_RATE = 0.12; // 12% VAT
export const FREE_SHIPPING_THRESHOLD = 5000;
export const SHIPPING_FEE = 150;
export const CURRENCY = '₱';

export const calcPrices = (cartItems) => {
  const itemsPrice = cartItems.reduce((acc, i) => acc + i.price * i.qty, 0);
  const shippingPrice = itemsPrice >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const taxPrice = Number((itemsPrice * TAX_RATE).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));
  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};
