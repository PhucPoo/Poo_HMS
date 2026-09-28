export const formatDate = (value: string) => new Date(value).toLocaleDateString();

export const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
}).format(value);
