// Totals are added up in whole cents to avoid floating-point drift.
const toCents = dollars => Math.round(dollars * 100);
const toDollars = cents => cents / 100;

const SHIPPING_CENTS = 599; // flat rate

module.exports = { toCents, toDollars, SHIPPING_CENTS };
