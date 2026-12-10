const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const app = express();
app.use(express.json());
const client = new MongoClient(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017');
function producto(body = {}) {
  const { nombre, precio, cantidad } = body;
  if (typeof nombre !== 'string' || !nombre.trim() || typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0 || !Number.isInteger(cantidad) || cantidad < 0) return null;
  return { nombre: nombre.trim(), precio, cantidad };
}
async function main() {
  await client.connect();
  const col = client.db('inventario').collection('productos');
  app.param('id', (req, res, next, id) => {
    if (!/^[a-fA-F0-9]{24}$/.test(id)) return res.status(400).json({error:'ID inválido'});
    req.productId = new ObjectId(id); next();
  });
  app.post('/productos', async (req, res) => {
    const doc = producto(req.body);
    if (!doc) return res.status(400).json({error:'Datos inválidos'});
    const r = await col.insertOne(doc);
    res.status(201).json({ ...doc, _id:r.insertedId });
  });
  app.get('/productos', async (req,res) => res.json(await col.find({}).toArray()));
  app.get('/productos/:id', async (req,res) => {
    const doc = await col.findOne({_id:req.productId});
    if (!doc) return res.status(404).json({error:'Producto no encontrado'});
    res.json(doc);
  });
  app.put('/productos/:id', async (req,res) => {
    const doc = producto(req.body);
    if (!doc) return res.status(400).json({error:'Datos inválidos'});
    const r = await col.updateOne({_id:req.productId}, {$set:doc});
    if (!r.matchedCount) return res.status(404).json({error:'Producto no encontrado'});
    res.json({matchedCount:r.matchedCount,modifiedCount:r.modifiedCount,producto:await col.findOne({_id:req.productId})});
  });
  app.delete('/productos/:id', async (req,res) => {
    const r = await col.deleteOne({_id:req.productId});
    if (!r.deletedCount) return res.status(404).json({error:'Producto no encontrado'});
    res.json({deletedCount:r.deletedCount});
  });
  app.use((err,req,res,next) => { console.error(err); res.status(err.status === 400 ? 400 : 500).json({error:err.status === 400 ? 'JSON inválido' : 'Error interno'}); });
  app.listen(3000,'127.0.0.1',()=>console.log('API disponible en http://localhost:3000'));
}
main().catch(err=>{console.error(err);process.exit(1);});
