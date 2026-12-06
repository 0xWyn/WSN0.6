import { clanNotificationService } from "../helpers/notificationService.js";
import ClanMember from "../models/clanMemberModel.js";
import Clan from "../models/clanModel.js";
import Comment from "../models/commentModel.js";
import Notification from "../models/notificationModel.js";
import Post from "../models/postModel.js";
import { io } from "../server.js";
import { deleteCloudinaryAsset } from "../utils/deleteCloudinaryAsset.js";

export const deleteThisExpiredClan = async (clanId) => {
    try {
        console.log("Starting database cleanup");

        const expiredClan = await Clan.findById(clanId);

        if (!expiredClan) throw new Error("Clan not found.");

        console.log(expiredClan, "found");
        const expiredMemberships = await ClanMember.find({
            clan: clanId,
        });

        console.log(expiredMemberships.length, "members found.");

        const expiredNotifications = await Notification.find({
            entityModel: "Clan",
            entity: clanId,
        });

        console.log(expiredNotifications.length, "notifications found.");

        const expiredPosts = await Post.find({
            clan: clanId,
        });

        console.log(expiredPosts.length, "posts found.");
        const expiredComments = await Comment.find({
            parentPost: { $in: expiredPosts.map(({ _id }) => _id) },
        });

        console.log(expiredComments.length, "comments found.");

        let expiredMedia = [];

        expiredPosts.map((post) =>
            post?.media.map((media) => expiredMedia.push(media.publicId))
        );

        expiredComments.map(({ media }) =>
            media.map((media) => expiredMedia.push(media.publicId))
        );

        expiredMedia.push(expiredClan.avatar.publicId);
        expiredMedia.push(expiredClan.banner.publicId);

        console.log(expiredMedia.length, "expired media found.");
        await Promise.all([
            ...expiredMemberships.map(async (membership) => {
                const notification = await clanNotificationService(
                    "clan_deletion",
                    membership.clan,
                    membership.user,
                    {
                        name: membership.clan.name,
                        avatar: membership.clan.avatar,
                    }
                );

                io.to(membership.user.toString()).emit(
                    "notification",
                    notification
                );
            }),
        ]);

        await Clan.deleteOne({
            _id: clanId,
        });

        await ClanMember.deleteMany({
            _id: {
                $in: expiredMemberships.map((membership) => membership._id),
            },
        });

        await Notification.deleteMany({
            _id: {
                $in: expiredNotifications.map(
                    (notification) => notification._id
                ),
            },
        });

        await Post.deleteMany({
            _id: { $in: expiredPosts.map((post) => post._id) },
        });

        await Comment.deleteMany({
            _id: { $in: expiredComments.map((comment) => comment._id) },
        });

        await Promise.allSettled(expiredMedia.map(deleteCloudinaryAsset));

        expiredMemberships.map((membership) =>
            io
                .to(membership.user.toString())
                .emit("deleted_clan", membership.clan)
        );

        console.log("FINISHED CLEANUP.");

        return true;
    } catch (error) {
        throw new Error("Failed deletion", error);
    }
};
