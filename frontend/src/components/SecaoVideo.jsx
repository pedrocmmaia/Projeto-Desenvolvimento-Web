const ID_VIDEO = 'Pynd9LeKUv8'

export default function SecaoVideo() {
  return (
    <section id="video">
      <h2>Conheça a Inovatec</h2>
      <p className="texto-destaque">Assista ao nosso vídeo institucional e veja como trabalhamos.</p>
      <iframe
        id="video-institucional"
        src={`https://www.youtube.com/embed/${ID_VIDEO}`}
        title="Vídeo institucional Inovatec"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      <p>
        <a href={`https://youtu.be/${ID_VIDEO}`} target="_blank" rel="noopener noreferrer">
          Assistir ao vídeo diretamente no YouTube
        </a>
      </p>
    </section>
  )
}
