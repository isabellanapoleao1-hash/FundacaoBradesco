import express from "express";
import db from "../db.js";

const router = express.Router();

// Listar todas as categorias
router.get("/", async (req, res) => {
  try {
    const [categorias] = await db.query("SELECT * FROM categoria ORDER BY id_categoria");

    res.json(categorias);
  } catch (error) {
    console.error("ERRO AO CADASTRAR CATEGORIA:", error);
    res.status(500).json({ erro: "Erro ao cadastrar categoria." });
  }
});

// Cadastrar categoria
router.post("/", async (req, res) => {
  try {
    const { nome } = req.body;

    if (!nome) {
      return res.status(400).json({ erro: "Informe o nome." });
    }

    const [resultado] = await db.query("INSERT INTO categoria (nome) VALUES (?)", [nome]);

    res.status(201).json({
      mensagem: "Categoria cadastrada!",
      id: resultado.insertId,
    });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao cadastrar categoria." });
  }
});
// Excluir categoria
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const [resultado] = await db.query("DELETE FROM categoria WHERE id_categoria = ?", [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: "Categoria não encontrada." });
    }

    res.json({ mensagem: "Categoria excluída com sucesso!" });
  } catch (error) {
    console.error("ERRO AO EXCLUIR CATEGORIA:", error);
    res.status(500).json({
      erro: "Não foi possível excluir a categoria.",
    });
  }
});
export default router;
