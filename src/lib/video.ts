/* Endereço que a igreja cola no painel: um vídeo do YouTube ou o canal (ID que começa com UC). */

export function playerDoYoutube(endereco: string): { src: string; canal: boolean } | null {
  const texto = endereco.trim()
  const canal = /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/channel\/)?(UC[\w-]{22})(?:[/?].*)?$/.exec(texto)?.[1]
  if (canal) return { src: `https://www.youtube-nocookie.com/embed/live_stream?channel=${canal}&autoplay=1`, canal: true }
  const video = /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|live\/|embed\/|shorts\/))([\w-]{11})(?![\w-])/.exec(texto)?.[1]
  return video ? { src: `https://www.youtube-nocookie.com/embed/${video}?autoplay=1`, canal: false } : null
}
