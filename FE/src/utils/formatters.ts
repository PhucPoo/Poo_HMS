export const formatDate = (value: string) => new Date(value).toLocaleDateString();

export const formatCurrency = (value: number) => new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
}).format(value);

export const truncateDescription = (value: string) => {
  const words = value.match(/\S+/g) ?? [];
  return words.length > 10 ? `${words.slice(0, 10).join(' ')}...` : value;
};
