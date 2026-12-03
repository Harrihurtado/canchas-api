const { v2: cloudinary } = require('cloudinary');

// Las credenciales llegan por variables de entorno (Render → Environment). Nunca van en el código.
const configurado = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

const configurar = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
};

// Sube la imagen desde memoria (sin guardarla en disco) y la recorta a 1200x750
const subirImagen = (buffer, carpeta = 'canchaya/canchas') =>
  new Promise((resolve, reject) => {
    configurar();
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: carpeta,
        resource_type: 'image',
        transformation: [{ width: 1200, height: 750, crop: 'fill', gravity: 'auto' }, { quality: 'auto', fetch_format: 'auto' }],
      },
      (error, resultado) => (error ? reject(error) : resolve(resultado))
    );
    stream.end(buffer);
  });

const eliminarImagen = (publicId) => {
  configurar();
  return cloudinary.uploader.destroy(publicId);
};

module.exports = { configurado, subirImagen, eliminarImagen };
