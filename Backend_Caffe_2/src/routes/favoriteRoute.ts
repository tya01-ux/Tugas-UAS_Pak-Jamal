import { Router } from "express";
import {
  createFavorite,
  getAllFavorites,
  getFavoritesByUser,
  getFavoriteById,
  deleteFavorite,
  deleteFavoriteByUserAndCafe,
} from "../controllers/favoriteController.js";

const router = Router();

router.post("/", createFavorite);
router.get("/", getAllFavorites);
router.get("/user/:userId", getFavoritesByUser);
router.get("/:id", getFavoriteById);
router.delete("/by-user-cafe", deleteFavoriteByUserAndCafe);
router.delete("/:id", deleteFavorite);

export default router;