export const shareOnWhatsApp = (joke: string) => {
  const text = encodeURIComponent(joke);
  const url = `https://wa.me/?text=${text}`;
  window.open(url, '_blank');
};

export const shareOnTwitter = (joke: string) => {
  const text = encodeURIComponent(joke);
  const url = `https://twitter.com/intent/tweet?text=${text}`;
  window.open(url, '_blank');
};