require('dotenv').config();

module.exports = {
  mode: process.env.PAYMENT_MODE || 'MANUAL_ADMIN_VERIFICATION',
  annualMembershipPrice: 2000000,
  currency: 'IDR',
  midtransServerKey: process.env.MIDTRANS_SERVER_KEY || '',
  midtransClientKey: process.env.MIDTRANS_CLIENT_KEY || '',
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true'
};
