const Order   = require('../models/Order');
const Product = require('../models/Product');

/* Move an order out of "pending" once, and take its items out of stock.
   Returns null if another request got there first. */
module.exports = async function sellOrder(id, status = 'paid') {
  const order = await Order.findOneAndUpdate(
    { _id: id, status: 'pending' }, { status }, { returnDocument: 'after' });
  if (!order) return null;

  await Product.bulkWrite(order.items.map(i => ({
    updateOne: { filter: { _id: i.product }, update: { $inc: { stock: -i.qty } } }
  })));
  return order;
};
