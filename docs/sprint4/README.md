# Sprint 4 — Despliegue, QA y cierre

Entrega final del proyecto **CanchaYa** para la materia Pruebas de Software.

## Sistema en producción

| Servicio | URL |
| --- | --- |
| Aplicación (frontend) | https://canchaya-mnaz.onrender.com |
| API | https://canchaya-api-3ocz.onrender.com/api |
| Estado de la API | https://canchaya-api-3ocz.onrender.com/api/health |

> El plan gratuito de Render suspende el servicio sin uso: la primera carga puede tardar hasta un minuto.

## Documentos de cierre

| Documento | Archivo |
| --- | --- |
| Manual de usuario | [Manual_de_usuario_CanchaYa.pdf](Manual_de_usuario_CanchaYa.pdf) |
| Manual técnico | [Manual_tecnico_CanchaYa.pdf](Manual_tecnico_CanchaYa.pdf) |
| Presentación final | [Presentacion_final_Sprint4.pptx](Presentacion_final_Sprint4.pptx) |
| Notas de versión | [Release v4.0.0](https://github.com/Harrihurtado/canchas-api/releases/tag/v4.0.0) |
| Estrategia de regresión | [../estrategia-regresion.md](../estrategia-regresion.md) |
| Registros de regresión | [../regresion/](../regresion/) |

## Resumen de calidad

| Capa | Herramienta | Resultado |
| --- | --- | --- |
| Backend unitarias | Jest | 83 / 83 |
| Backend integración | Jest + Supertest | 73 / 73 |
| API | Postman + Newman | 260 / 260 aserciones |
| Componentes | Jest + React Testing Library | 101 / 101 |
| Interfaz E2E | Selenium WebDriver + POM | 30 / 30 |
| Humo en producción | Selenium `@humo` | 6 / 6 |

Cobertura de líneas: backend 95,97 %, frontend 98,14 %. Fuga de defectos: 0 %. MTTR: 14 minutos.

## Gestión del proyecto

- Jira (clave CY): [tablero del proyecto](https://harri-canchaya.atlassian.net)
- Integración continua: [GitHub Actions](https://github.com/Harrihurtado/canchas-api/actions)
- Ramas: `feature/*` → `develop` → `prod` (despliegue automático en Render)
