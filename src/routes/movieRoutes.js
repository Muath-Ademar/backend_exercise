import express from "express"
import { addMovie, removeMovie, updateMovie } from "../controllers/movieController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";


const router = express.Router()
router.use(authMiddleware)

router.post("/", addMovie)
router.put("/:id", updateMovie)
router.delete('/:id', removeMovie)

export default router;