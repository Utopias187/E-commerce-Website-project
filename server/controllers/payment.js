const Stripe = require('stripe');
const stripe = new Stripe(process.env.STRIPE_SECRET);

exports.intent = async (req,res)=>{
  const { total } = req.body;             // dollars
  const pi = await stripe.paymentIntents.create({
    amount: Math.round(total * 100),      // cents
    currency:'usd'
  });
  res.json({ clientSecret: pi.client_secret });
};
