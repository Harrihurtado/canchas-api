const Cancha = require('../models/cancha.model');
const AppError = require('../utils/AppError');
const cloudinary = require('../config/cloudinary');

const crear = (datos) => Cancha.create(datos);

const listar = (filtros = {}) => {
  const query = { activa: true };
  if (filtros.deporte) query.deporte = filtros.deporte;
  return Cancha.find(query).sort({ nombre: 1 });
};

const obtenerPorId = async (id) => {
  const cancha = await Cancha.findById(id);
  if (!cancha || !cancha.activa) throw new AppError('Cancha no encontrada', 404);
  return cancha;
};

const actualizar = async (id, datos) => {
  const cancha = await Cancha.findByIdAndUpdate(id, datos, { new: true, runValidators: true });
  if (!cancha) throw new AppError('Cancha no encontrada', 404);
  return cancha;
};

// Borrado lógico: la cancha no se elimina, se marca como inactiva
const desactivar = async (id) => {
  const cancha = await Cancha.findByIdAndUpdate(id, { activa: false }, { new: true });
  if (!cancha) throw new AppError('Cancha no encontrada', 404);
  return cancha;
};

// Sube la foto a Cloudinary, la guarda en la cancha y borra la foto anterior
const actualizarImagen = async (id, archivo) => {
  if (!archivo) throw new AppError('Debes adjuntar una imagen en el campo "imagen"', 400);
  if (!cloudinary.configurado()) throw new AppError('El almacenamiento de imágenes no está configurado', 503);

  const cancha = await Cancha.findById(id);
  if (!cancha || !cancha.activa) throw new AppError('Cancha no encontrada', 404);

  const anterior = cancha.imagen?.publicId;
  const subida = await cloudinary.subirImagen(archivo.buffer);
  cancha.imagen = { url: subida.secure_url, publicId: subida.public_id };
  await cancha.save();

  // Si borrar la foto vieja falla, no se pierde la nueva: solo queda un archivo huérfano
  if (anterior) await cloudinary.eliminarImagen(anterior).catch(() => {});
  return cancha;
};

module.exports = { crear, listar, obtenerPorId, actualizar, desactivar, actualizarImagen };
