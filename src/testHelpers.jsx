/* Shared by the tests. */
export const mug   = { _id: 'p1', name: 'Coffee Mug', price: 12.5, stock: 3, category: 'Kitchen', images: ['/img/mug.svg'] };
export const mouse = { _id: 'p2', name: 'Wireless Mouse', price: 29.99, stock: 40, category: 'Electronics', images: [] };
export const gone  = { _id: 'p3', name: 'Old Lamp', price: 5, stock: 0, category: 'Home', images: [] };

const HOUR = 3600;
const encode = value => btoa(JSON.stringify(value)).replace(/=+$/, '');

/* An unsigned token. The site only reads tokens; the server is what checks them. */
export const fakeToken = ({ role = 'user', expiresIn = HOUR } = {}) =>
  `${encode({ alg: 'HS256' })}.${encode({ sub: 'u1', role, exp: Math.floor(Date.now() / 1000) + expiresIn })}.x`;

export const saveCart = items => localStorage.setItem('cart', JSON.stringify(items));
