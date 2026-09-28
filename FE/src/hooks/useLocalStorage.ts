export function useLocalStorage<T>(key: string, initialValue: T) {
  const value = localStorage.getItem(key);

  return value ? (JSON.parse(value) as T) : initialValue;
}
