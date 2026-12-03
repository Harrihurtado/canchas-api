/**
 * INTEGRACIÓN TOP-DOWN: PATCH /api/canchas/:id/imagen con el service como STUB.
 * Se integra lo real de arriba (rutas, auth, validación, multer y errorHandler) sin subir nada a Cloudinary.
 */
jest.mock('../../../src/services/cancha.service', () => ({ actualizarImagen: jest.fn() }));
jest.mock('../../../src/models/user.model', () => ({ exists: jest.fn() }));

const request = require('supertest');
const app = require('../../../src/app');
const canchaService = require('../../../src/services/cancha.service');
const User = require('../../../src/models/user.model');
const AppError = require('../../../src/utils/AppError');
const { generarToken } = require('../../../src/utils/jwt');

const ID = '6ae0e26aee9bf8a81ab44e3f';
const URL = `/api/canchas/${ID}/imagen`;
const tokenAdmin = generarToken({ _id: '6ae0e26aee9bf8a81ab44e3c', rol: 'admin' });
const tokenCliente = generarToken({ _id: '6ae0e27deef6ec15268e9a21', rol: 'cliente' });
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');

beforeEach(() => {
  User.exists.mockResolvedValue({ _id: 'existe' });
});

describe('Top-down: foto de la cancha', () => {
  test('admin sube un PNG: responde 200 y el service recibe el archivo en memoria', async () => {
    canchaService.actualizarImagen.mockResolvedValue({ _id: ID, imagen: { url: 'https://res.cloudinary.com/x.png' } });

    const res = await request(app)
      .patch(URL)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .attach('imagen', PNG, { filename: 'cancha.png', contentType: 'image/png' });

    expect(res.status).toBe(200);
    expect(res.body.data.imagen.url).toMatch(/cloudinary/);
    const [id, archivo] = canchaService.actualizarImagen.mock.calls[0];
    expect(id).toBe(ID);
    expect(archivo.buffer.equals(PNG)).toBe(true);
  });

  test('sin token responde 401', async () => {
    const res = await request(app).patch(URL).attach('imagen', PNG, { filename: 'c.png', contentType: 'image/png' });
    expect(res.status).toBe(401);
    expect(canchaService.actualizarImagen).not.toHaveBeenCalled();
  });

  test('con rol cliente responde 403 y no procesa el archivo', async () => {
    const res = await request(app)
      .patch(URL)
      .set('Authorization', `Bearer ${tokenCliente}`)
      .attach('imagen', PNG, { filename: 'c.png', contentType: 'image/png' });
    expect(res.status).toBe(403);
    expect(canchaService.actualizarImagen).not.toHaveBeenCalled();
  });

  test('un archivo que no es imagen responde 400', async () => {
    const res = await request(app)
      .patch(URL)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .attach('imagen', Buffer.from('hola'), { filename: 'notas.txt', contentType: 'text/plain' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/JPG, PNG o WEBP/);
    expect(canchaService.actualizarImagen).not.toHaveBeenCalled();
  });

  test('una imagen de más de 2 MB responde 400', async () => {
    const grande = Buffer.alloc(2 * 1024 * 1024 + 1);
    const res = await request(app)
      .patch(URL)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .attach('imagen', grande, { filename: 'grande.jpg', contentType: 'image/jpeg' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/2 MB/);
    expect(canchaService.actualizarImagen).not.toHaveBeenCalled();
  });

  test('un id inválido responde 400 antes de recibir el archivo', async () => {
    const res = await request(app)
      .patch('/api/canchas/123/imagen')
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .attach('imagen', PNG, { filename: 'c.png', contentType: 'image/png' });
    expect(res.status).toBe(400);
  });

  test('propaga el 404 del service', async () => {
    canchaService.actualizarImagen.mockRejectedValue(new AppError('Cancha no encontrada', 404));
    const res = await request(app)
      .patch(URL)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .attach('imagen', PNG, { filename: 'c.png', contentType: 'image/png' });
    expect(res.status).toBe(404);
  });
});
