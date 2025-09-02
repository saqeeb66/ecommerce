// Dummy PayPal helper (disabled payments)

module.exports = {
  createPayment: () => {
    throw new Error("Payment system is disabled for now.");
  },
  executePayment: () => {
    throw new Error("Payment system is disabled for now.");
  }
};
