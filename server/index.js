import "dotenv/config";
import express from "express";
import db from "./db.js";

import authRoutes from "./auth.js";
import autenticar from "./autenticar.js";

import categoriasRoutes from "./routes/categorias.js";
import alunosRoutes from "./routes/alunos.js";
console.log("ARQUIVO DE ROTAS DE ALUNOS CARREGADO");
import cursosRoutes from "./routes/cursos.js";
import inscricoesRoutes from "./routes/inscricoes.js";

const app = express();

app.use(express.json());

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      status: "ok",
      banco: "ok",
      app: "FundacaoBradesco",
      hora: new Date().toISOString(),
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      status: "erro",
      banco: "indisponível",
      app: "FundacaoBradesco",
    });
  }
});

app.use("/api/auth", authRoutes);

app.use("/api", autenticar);

app.use("/api/categorias", categoriasRoutes);
app.use("/api/alunos", alunosRoutes);

// Teste direto da exclusão de alunos
app.delete("/api/alunos/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await db.query("DELETE FROM aluno WHERE id_aluno = ?", [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        erro: "Aluno não encontrado.",
      });
    }

    res.json({
      mensagem: "Aluno excluído com sucesso!",
    });
  } catch (error) {
    console.error("Erro ao excluir aluno:", error);

    res.status(500).json({
      erro: "Erro ao excluir aluno. Verifique se ele possui inscrições vinculadas.",
    });
  }
});
app.use("/api/cursos", cursosRoutes);
app.use("/api/inscricoes", inscricoesRoutes);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
