const multer = require('multer');
const AppError = require('../utils/AppError');

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANO_MAXIMO = 2 * 1024 * 1024; // 2 MB

// La imagen se guarda en memoria y de ahí pasa directo a Cloudinary
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: TAMANO_MAXIMO, files: 1 },
  fileFilter: (req, file, cb) => {
    if (TIPOS_PERMITIDOS.includes(file.mimetype)) return cb(null, true);
    cb(new AppError('Formato no permitido. Usa una imagen JPG, PNG o WEBP', 400));
  },
});

module.exports = { upload, TIPOS_PERMITIDOS, TAMANO_MAXIMO };
