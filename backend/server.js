const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3001;

// Path do JSON (relativo ao backend)
const DB_PATH = path.join(__dirname, "database", "data.json");

// Middlewares
app.use(cors());
app.use(express.json()); // body parser json

// Serve seus arquivos front-end estáticos (ajuste o caminho se necessário)
// Aqui assumimos que a pasta pública está uma pasta acima: ../ong-website-v2-mpa-profile-fix-correto
app.use(express.static(path.join(__dirname, "..", "ong-website-v2-mpa-profile-fix-correto")));

// --- Helpers ---
function readDB() {
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw || "{}");
  } catch (err) {
    console.error("Erro ao ler DB:", err);
    return {};
  }
}
function writeDB(obj) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(obj, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Erro ao escrever DB:", err);
    return false;
  }
}

// --- Rotas API ---
// Pegar todo o JSON
app.get("/api/data", (req, res) => {
  const db = readDB();
  return res.json(db);
});

// Rota para salvar todo o JSON (substitui o arquivo)
app.post("/api/data", (req, res) => {
  const newData = req.body;
  if (!newData) return res.status(400).json({ error: "Nenhum dado enviado" });
  const ok = writeDB(newData);
  if (!ok) return res.status(500).json({ error: "Erro gravando arquivo" });
  return res.json({ ok: true });
});

// Rotas utilitárias (exemplos):
// Pegar lista de ONGs (se seu JSON tiver "ongs")
app.get("/api/ongs", (req, res) => {
  const db = readDB();
  return res.json(db.ongs || []);
});

// Adicionar nova ONG (exemplo)
app.post("/api/ongs", (req, res) => {
  const db = readDB();
  db.ongs = db.ongs || [];
  const newOng = req.body;
  // opcional: validações aqui
  newOng.id = newOng.id || (db.ongs.length ? Math.max(...db.ongs.map(o => o.id || 0)) + 1 : 1);
  db.ongs.push(newOng);
  const ok = writeDB(db);
  if (!ok) return res.status(500).json({ error: "Erro gravando ONG" });
  res.json({ ok: true, ong: newOng });
});

// Atualizar ONG por id (exemplo)
app.put("/api/ongs/:id", (req, res) => {
  const id = Number(req.params.id);
  const db = readDB();
  db.ongs = db.ongs || [];
  const idx = db.ongs.findIndex(o => Number(o.id) === id);
  if (idx === -1) return res.status(404).json({ error: "ONG não encontrada" });
  db.ongs[idx] = { ...db.ongs[idx], ...req.body };
  const ok = writeDB(db);
  if (!ok) return res.status(500).json({ error: "Erro atualizando ONG" });
  res.json({ ok: true, ong: db.ongs[idx] });
});

// Deletar ONG (exemplo)
app.delete("/api/ongs/:id", (req, res) => {
  const id = Number(req.params.id);
  const db = readDB();
  db.ongs = db.ongs || [];
  const newArr = db.ongs.filter(o => Number(o.id) !== id);
  db.ongs = newArr;
  const ok = writeDB(db);
  if (!ok) return res.status(500).json({ error: "Erro deletando ONG" });
  res.json({ ok: true });
});

// LOGIN ONG
app.post("/login-ong", (req, res) => {
  const { email, password } = req.body;
  
  const db = readDB();
  const ong = db.ongs?.find(o => o.email === email && o.password === password);

  if (!ong) {
    return res.status(401).json({ error: "Email ou senha incorretos" });
  }

  console.log("ONG logada:", ong.email);
  return res.json({
    ok: true,
    ong: {
      id: ong.id,
      name: ong.name,
      email: ong.email
    }
  });
});

// Fallback: serve index.html (para SPA)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "ong-website-v2-mpa-profile-fix-correto", "index.html"));
});

// Rota para salvar dados no arquivo JSON
app.post("/api/data", (req, res) => {
  const newData = req.body;

  fs.writeFile(DB_PATH, JSON.stringify(newData, null, 2), "utf8", (err) => {
    if (err) {
      console.error("Erro ao salvar no data.json:", err);
      return res.status(500).json({ error: "Falha ao salvar os dados" });
    }
    console.log("data.json atualizado com sucesso!");
    res.json({ message: "Dados salvos com sucesso" });
  });
});

const open = require('open');

app.listen(PORT, () => {
  console.log(`Backend rodando em: http://localhost:${PORT}`);  
});

