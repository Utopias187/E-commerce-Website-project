const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const formatPrice = dollars => usd.format(dollars);

/* Flat rate, shown before the order exists. The server decides the real charge. */
export const SHIPPING_COST = 5.99;
