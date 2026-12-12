// Currency formatting — centralised so we can swap to any currency later
export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const discountPercent = (price, originalPrice) =>
  originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

export const generateOrderId = () =>
  'VLR-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

export const estimatedDelivery = (shippingMethod) => {
  const days = shippingMethod === 'express' ? 2 : shippingMethod === 'standard' ? 5 : 7;
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

export const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

