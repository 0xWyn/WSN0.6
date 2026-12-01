import mongoose from "mongoose";
import BlockBan from "../models/blockBanModel.js";
import ClanMember from "../models/clanMemberModel.js";
import Clan from "../models/clanModel.js";
import Post from "../models/postModel.js";
import { canContact } from "../utils/checkContactAccess.js";

export const checkPostAccess = async (req, res, next) => {
    try {
        const { _id: userId } = req.user;

        if (!userId) {
            return res.status(401).json({ error: "Authentication required." });
        }

        // POST: For creating new posts
        if (req.method === "POST") {
            const { clan } = req.body;

            if (!clan) return next();

            if (!mongoose.isValidObjectId(clan)) {
                return res.status(409).json({ error: "Invalid clan ID." });
            }

            const clanEntity = await Clan.findById(clan).select("status");

            if (!clanEntity) {
                return res.status(404).json({ error: "Clan not found." });
            }

            if (clanEntity.status !== "active")
                return res
                    .status(403)
                    .json({ error: "This clan has been deactivated." });

            const [membership, isBanned] = await Promise.all([
                ClanMember.exists({
                    clan: clan,
                    user: userId,
                    status: { $in: ["active", "flagged"] },
                }),

                BlockBan.exists({
                    entity: clan,
                    entityModel: "Clan",
                    user: userId,
                }),
            ]);

            console.log(membership, isBanned);

            if (!membership || isBanned)
                return res
                    .status(403)
                    .json({ error: "Authorization required." });

            return next();
        }

        // For updating post
        if (req.method === "PUT") {
            const { postId } = req.params;

            if (!mongoose.isValidObjectId(postId)) {
                return res.status(400).json({ error: "Invalid post ID." });
            }

            const post = await Post.findById(postId).select("author");

            if (!post)
                return res.status(404).json({ error: "Post not found." });

            const accessGranted = await canContact(userId, post.author);

            if (!accessGranted) {
                return res.status(403).json({
                    error: "You are not permitted to interact with this entity.",
                });
            }

            return next();
        }

        return next();
    } catch (error) {
        console.error("Post access middleware error:", error);

        if (error instanceof mongoose.Error.CastError) {
            return res.status(400).json({ error: "Invalid resource ID." });
        }
        return res.status(500).json({
            error: "An unexpected error occured.",
        });
    }
};
