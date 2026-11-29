import mongoose from "mongoose";
import BlockBan from "../models/blockBanModel.js";
import Comment from "../models/commentModel.js";
import Follow from "../models/followModel.js";
import Post from "../models/postModel.js";
import User from "../models/userModel.js";
import { canContact } from "../utils/checkContactAccess.js";

export const checkCommentAccess = async (req, res, next) => {
    try {
        const { _id: userId } = req.user;

        if (!userId) {
            return res.status(401).json({ error: "Authentication required." });
        }

        // POST: For creating new comments and replies and posts
        if (req.method === "POST") {
            const { parentPost, parentComment, replyTo } = req.body;

            if (!mongoose.isValidObjectId(parentPost)) {
                return res.status(409).json({ error: "Invalid post ID." });
            }

            const post = await Post.findById(parentPost).select("author");

            if (!post) {
                return res.status(404).json({ error: "Post not found." });
            }

            const authors = [post.author];

            if (parentComment) {
                if (!mongoose.isValidObjectId(parentComment)) {
                    return res
                        .status(400)
                        .json({ error: "Invalid parent comment ID" });
                }

                const comment =
                    await Comment.findById(parentComment).select(
                        "author parentPost"
                    );

                if (!comment) {
                    return res.status(404).json({
                        error: "Parent comment not found.",
                    });
                }

                if (!comment.parentPost.equals(post._id)) {
                    return res.status(400).json({
                        error: "Comment does not belong to this post.",
                    });
                }

                authors.push(comment.author);
            }

            if (replyTo && replyTo !== parentComment) {
                if (!mongoose.isValidObjectId(replyTo)) {
                    return res.status(400).json({
                        error: "Invalid replied comment ID.",
                    });
                }

                const repliedComment =
                    await Comment.findById(replyTo).select("author parentPost");

                if (!repliedComment) {
                    return res
                        .status(404)
                        .json({ error: "Replied comment not found." });
                }

                if (!repliedComment.parentPost.equals(post._id)) {
                    return res.status(400).json({
                        error: "Replied comment does not belong to this post.",
                    });
                }

                authors.push(repliedComment.author);
            }

            const accessGranted = await Promise.all(
                authors.map((authorId) => canContact(userId, authorId))
            );

            if (accessGranted.some((allowed) => !allowed)) {
                return res.status(403).json({
                    error: "You do not have permission to interact with this content.",
                });
            }

            return next();
        }

        // For updating comments
        if (req.method === "PUT") {
            const { commentId } = req.params;

            if (!mongoose.isValidObjectId(commentId)) {
                return res.status(400).json({ error: "Invalid comment ID." });
            }

            const comment =
                await Comment.findById(commentId).select("author parentPost");

            if (!comment) {
                return res.status(404).json({ error: "Comment not found." });
            }

            const post = await Post.findById(comment.parentPost).select(
                "author"
            );

            if (!post) {
                return res.status(404).json({ error: "Post not found." });
            }

            const accessGranted = await Promise.all([
                canContact(userId, comment.author),
                canContact(userId, post.author),
            ]);

            if (accessGranted.some((allowed) => !allowed)) {
                return res.status(403).json({
                    error: "You do not have permission to modify this comment.",
                });
            }

            return next();
        }

        return next();
    } catch (error) {
        console.error("Access middleware error:", error);

        if (error instanceof mongoose.Error.CastError) {
            return res.status(400).json({ error: "Invalid resource ID." });
        }
        return res.status(500).json({
            error: "An unexpected error occured.",
        });
    }
};
