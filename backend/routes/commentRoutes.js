import express from "express";
import {
    createComment,
    deleteComment,
    fetchReplies,
    likeComment,
    unlikeComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/auth.js";
import { checkCommentAccess } from "../middleware/checkCommentAccess.js";

const router = express.Router();

router.post("/", protect, checkCommentAccess, createComment);
router.get("/:commentId/replies", protect, fetchReplies);

router.put("/:commentId/like", protect, checkCommentAccess, likeComment);
router.delete("/:commentId/like", protect, unlikeComment);

router.delete("/:commentId", protect, deleteComment);

export default router;
