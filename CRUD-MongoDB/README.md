# CRUD de productos con MongoDB
API REST con Node.js, Express y el controlador oficial de MongoDB. Base de datos inventario, colección productos.

## Ejecución
Requiere Node.js 22 o superior, Docker con Compose y Postman.

```bash
docker compose up -d
npm install
npm start
```
En otra terminal: `docker compose exec mongo mongosh inventario`.

## Pruebas
Importar la colección Postman incluida y ejecutar en orden. El POST guarda automáticamente el ID en la variable id de la colección. Después de cada petición ejecutar en mongosh `db.productos.find().toArray()` y tomar una captura. Para comprobar un producto específico usar `db.productos.findOne({_id:ObjectId("ID_REAL")})`, sustituyendo ID_REAL por el ID devuelto por POST.

| Petición | Resultado esperado | Verificación |
|---|---|---|
| POST /productos | 201 | Aparece el documento nuevo |
| GET /productos | 200 | Coinciden los documentos |
| PUT /productos/:id | 200 | Cambian precio y cantidad, se conserva el ID |
| DELETE /productos/:id | 200 | El documento desaparece |
| GET /productos/:id | 404 | findOne devuelve null |

Las evidencias deben obtenerse de una ejecución real. Este proyecto es local y no incorpora autenticación; no exponerlo a Internet.
