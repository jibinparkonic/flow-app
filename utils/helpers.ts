export const uid = (): string => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const today = (): string => new Date().toISOString().slice(0, 10);
export const formatDateFriendly = (d: Date): string =>
  d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const formatDateTime = (d: Date): string =>
  d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const isPast = (date: string, time: string): boolean =>
  new Date(date + 'T' + time) < new Date();
export const getGreeting = (): string => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};
export const getMotivation = (p: number): string => {
  if (p === 0) return "Let's get started! 💪";
  if (p < 50) return 'Keep going! 🔥';
  if (p < 100) return 'Almost there!';
  return 'Perfect day! 🎉';
};
