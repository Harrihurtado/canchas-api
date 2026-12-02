import CourtArt from './CourtArt';

// Muestra la foto de la cancha (Cloudinary). Si todavía no tiene, dibuja la superficie según el deporte.
export default function CanchaImagen({ cancha }) {
  if (cancha.imagen?.url) {
    return <img src={cancha.imagen.url} alt={`Foto de ${cancha.nombre}`} className="cancha-foto" loading="lazy" />;
  }
  return <CourtArt deporte={cancha.deporte} />;
}
