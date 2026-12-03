// Marca de CanchaYa: una cancha vista desde arriba con el check amarillo de "reserva confirmada"
export function LogoMarca({ size = 36, borde = "#ffffff" }) {
  return (
    <svg className="logo-marca" width={size} height={size} viewBox="0 0 120 120" aria-hidden="true" focusable="false">
      <rect x="4" y="4" width="104" height="104" rx="28" fill="#145a38" />
      <rect x="22" y="32" width="68" height="48" rx="3" fill="none" stroke="#fbfcf9" strokeWidth="5" />
      <line x1="56" y1="32" x2="56" y2="80" stroke="#fbfcf9" strokeWidth="5" />
      <circle cx="56" cy="56" r="10" fill="none" stroke="#fbfcf9" strokeWidth="5" />
      <circle cx="94" cy="94" r="22" fill="#ffc629" stroke={borde} strokeWidth="6" />
      <path d="M84 94 L91 101 L104 87" fill="none" stroke="#15211b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
