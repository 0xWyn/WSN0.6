import mongoose from "mongoose";
import dotenv from "dotenv";
import Clan from "../models/clanModel.js";
import ClanMember from "../models/clanMemberModel.js";
import Notification from "../models/notificationModel.js";
import Post from "../models/postModel.js";
import Comment from "../models/commentModel.js";
import { clanNotificationService } from "../helpers/notificationService.js";
import { io } from "../server.js";
import { deleteCloudinaryAsset } from "../utils/deleteCloudinaryAsset.js";

dotenv.config();

export const deleteExpiredClans = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to MONGODB");
        console.log("Starting database cleanup");

        const expiredClans = await Clan.find({
            deletionScheduledAt: { $exists: true, $ne: null },
        });

        const expiredMemberships = await ClanMember.find({
            clan: { $in: expiredClans.map(({ _id }) => _id) },
        });

        const expiredNotifications = await Notification.find({
            entityModel: "Clan",
            entity: { $in: expiredClans.map(({ _id }) => _id) },
        });

        const expiredPosts = await Post.find({
            clan: { $in: expiredClans.map(({ _id }) => _id) },
        });

        const expiredComments = await Comment.find({
            parentPost: { $in: expiredPosts.map(({ _id }) => _id) },
        });

        let expiredMedia = [];

        expiredPosts.map((post) =>
            post?.media.map((media) => expiredMedia.push(media.publicId))
        );

        expiredComments.map(({ media }) =>
            media.map((media) => expiredMedia.push(media.publicId))
        );

        expiredClans.map((clan) => {
            expiredMedia.push(clan.avatar.publicId);
            expiredMedia.push(clan.banner.publicId);
        });

        const expiredClansMap = new Map(
            expiredClans.map((clan) => [clan._id.toString(), clan])
        );

        await Promise.all([
            ...expiredMemberships.map(async (membership) => {
                const clan = expiredClansMap.get(membership.clan.toString());

                const notification = await clanNotificationService(
                    "clan_deletion",
                    clan._id,
                    membership.user,
                    {
                        name: clan.name,
                        avatar: clan.avatar,
                    }
                );

                io.to(membership.user.toString()).emit(
                    "notification",
                    notification
                );
            }),
        ]);

        await Clan.deleteMany({
            _id: { $in: expiredClans.map((clan) => clan._id) },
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
                .emit("deleted_clan", { _id: membership.clan.toString() })
        );

        expiredClans.map((clan) => {
            io.to("explore").emit("deleted_clan", { _id: clan._id });
        });

        await mongoose.disconnect();
        console.log("Finished database cleanup.");
    } catch (error) {
        console.error(error);
    }
};
