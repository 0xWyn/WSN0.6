import mongoose from "mongoose";
import dotenv from "dotenv";
import Notification from "../models/notificationModel.js";

dotenv.config();

const acceptedEvents = [
    "follow",
    "post_like",
    "post_comment",
    "comment_like",
    "comment_reply",
    "join_request",
    "new_clan_member",
    "clan_promotion",
    "clan_demotion",
    "clan_membership_approval",
    "clan_kick",
    "clan_ban",
    "clan_deletion",
    "clan_activation",
    "clan_deactivation",
    "clan_ownership_transfer",
    "clan_ownership_transfer_request",
];

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MONGODB");

    const deletedNotifications = await Notification.deleteMany({
        event: "clan_deletion",
    });

    console.table({ deletedCount: deletedNotifications.deletedCount });

    await mongoose.disconnect();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
