import BlockBan from "../models/blockBanModel.js";
import Follow from "../models/followModel.js";
import User from "../models/userModel.js";

export const canContact = async (userId, authorId) => {
    if (userId.equals(authorId)) return true;

    const user = await User.findById(authorId).select("isPrivate");

    if (!user) {
        return false;
    }

    const isBlocked = await BlockBan.exists({
        entity: authorId,
        entityModel: "User",
        user: userId,
    });

    if (isBlocked) return false;

    if (!user.isPrivate) return true;

    const isFollowing = await Follow.exists({
        user: authorId,
        follower: userId,
    });

    return !!isFollowing;
};
