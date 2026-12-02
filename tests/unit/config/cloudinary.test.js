// Prueba unitaria del adaptador de Cloudinary: el SDK se reemplaza por un MOCK.
jest.mock('cloudinary', () => {
  const uploader = { upload_stream: jest.fn(), destroy: jest.fn() };
  return { v2: { config: jest.fn(), uploader } };
});

const { v2: sdk } = require('cloudinary');
const cloudinary = require('../../../src/config/cloudinary');

const VARIABLES = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'];

beforeEach(() => {
  VARIABLES.forEach((v) => { process.env[v] = 'valor'; });
});
afterAll(() => VARIABLES.forEach((v) => delete process.env[v]));

test('configurado() es falso si falta cualquiera de las tres variables', () => {
  expect(cloudinary.configurado()).toBe(true);
  delete process.env.CLOUDINARY_API_SECRET;
  expect(cloudinary.configurado()).toBe(false);
});

test('subirImagen envía el buffer al stream y resuelve con la respuesta de Cloudinary', async () => {
  const end = jest.fn();
  sdk.uploader.upload_stream.mockImplementation((opciones, callback) => {
    setImmediate(() => callback(null, { secure_url: 'https://x', public_id: 'id' }));
    return { end };
  });
  const buffer = Buffer.from('img');

  await expect(cloudinary.subirImagen(buffer)).resolves.toEqual({ secure_url: 'https://x', public_id: 'id' });
  expect(end).toHaveBeenCalledWith(buffer);
  expect(sdk.uploader.upload_stream.mock.calls[0][0].folder).toBe('canchaya/canchas');
  expect(sdk.config).toHaveBeenCalledWith(expect.objectContaining({ cloud_name: 'valor', secure: true }));
});

test('subirImagen rechaza si Cloudinary devuelve error', async () => {
  sdk.uploader.upload_stream.mockImplementation((opciones, callback) => {
    setImmediate(() => callback(new Error('credenciales inválidas')));
    return { end: jest.fn() };
  });
  await expect(cloudinary.subirImagen(Buffer.from('x'))).rejects.toThrow('credenciales inválidas');
});

test('eliminarImagen borra por publicId', async () => {
  sdk.uploader.destroy.mockResolvedValue({ result: 'ok' });
  await cloudinary.eliminarImagen('canchaya/canchas/a');
  expect(sdk.uploader.destroy).toHaveBeenCalledWith('canchaya/canchas/a');
});
