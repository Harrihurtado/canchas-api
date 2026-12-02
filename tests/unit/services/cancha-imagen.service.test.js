// Prueba unitaria de la foto de la cancha: el modelo y Cloudinary se reemplazan por MOCKS.
// No se sube ninguna imagen real ni se toca la base de datos.
jest.mock('../../../src/models/cancha.model', () => ({ findById: jest.fn() }));
jest.mock('../../../src/config/cloudinary', () => ({
  configurado: jest.fn(),
  subirImagen: jest.fn(),
  eliminarImagen: jest.fn(),
}));

const Cancha = require('../../../src/models/cancha.model');
const cloudinary = require('../../../src/config/cloudinary');
const canchaService = require('../../../src/services/cancha.service');

const ID = '6ae0e26aee9bf8a81ab44e3f';
const archivo = { buffer: Buffer.from('imagen'), mimetype: 'image/png' };
const canchaDoble = (extra = {}) => ({ _id: ID, activa: true, save: jest.fn().mockResolvedValue(), ...extra });

beforeEach(() => {
  cloudinary.configurado.mockReturnValue(true);
  cloudinary.subirImagen.mockResolvedValue({ secure_url: 'https://res.cloudinary.com/demo/nueva.png', public_id: 'canchaya/canchas/nueva' });
  cloudinary.eliminarImagen.mockResolvedValue({ result: 'ok' });
});

describe('cancha.service.actualizarImagen', () => {
  test('sube la imagen, guarda url y publicId en la cancha y la devuelve', async () => {
    const cancha = canchaDoble();
    Cancha.findById.mockResolvedValue(cancha);

    const resultado = await canchaService.actualizarImagen(ID, archivo);

    expect(cloudinary.subirImagen).toHaveBeenCalledWith(archivo.buffer);
    expect(resultado.imagen).toEqual({ url: 'https://res.cloudinary.com/demo/nueva.png', publicId: 'canchaya/canchas/nueva' });
    expect(cancha.save).toHaveBeenCalled();
    expect(cloudinary.eliminarImagen).not.toHaveBeenCalled();
  });

  test('borra la foto anterior después de guardar la nueva', async () => {
    const cancha = canchaDoble({ imagen: { url: 'vieja', publicId: 'canchaya/canchas/vieja' } });
    Cancha.findById.mockResolvedValue(cancha);

    await canchaService.actualizarImagen(ID, archivo);

    expect(cancha.save).toHaveBeenCalled();
    expect(cloudinary.eliminarImagen).toHaveBeenCalledWith('canchaya/canchas/vieja');
  });

  test('si falla el borrado de la foto anterior, la nueva queda guardada igual', async () => {
    const cancha = canchaDoble({ imagen: { url: 'vieja', publicId: 'vieja' } });
    Cancha.findById.mockResolvedValue(cancha);
    cloudinary.eliminarImagen.mockRejectedValue(new Error('Cloudinary caído'));

    const resultado = await canchaService.actualizarImagen(ID, archivo);

    expect(resultado.imagen.publicId).toBe('canchaya/canchas/nueva');
  });

  test('sin archivo responde 400 y no llama a Cloudinary', async () => {
    await expect(canchaService.actualizarImagen(ID, undefined)).rejects.toMatchObject({ statusCode: 400 });
    expect(cloudinary.subirImagen).not.toHaveBeenCalled();
  });

  test('sin credenciales de Cloudinary responde 503', async () => {
    cloudinary.configurado.mockReturnValue(false);
    await expect(canchaService.actualizarImagen(ID, archivo)).rejects.toMatchObject({ statusCode: 503 });
    expect(Cancha.findById).not.toHaveBeenCalled();
  });

  test.each([
    ['no existe', null],
    ['está inactiva', { _id: ID, activa: false }],
  ])('responde 404 si la cancha %s y no sube nada', async (_caso, valor) => {
    Cancha.findById.mockResolvedValue(valor);
    await expect(canchaService.actualizarImagen(ID, archivo)).rejects.toMatchObject({ statusCode: 404 });
    expect(cloudinary.subirImagen).not.toHaveBeenCalled();
  });

  test('si Cloudinary falla al subir, no se modifica la cancha', async () => {
    const cancha = canchaDoble();
    Cancha.findById.mockResolvedValue(cancha);
    cloudinary.subirImagen.mockRejectedValue(new Error('timeout'));

    await expect(canchaService.actualizarImagen(ID, archivo)).rejects.toThrow('timeout');
    expect(cancha.save).not.toHaveBeenCalled();
  });
});
