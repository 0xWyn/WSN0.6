import dotenv from "dotenv";
import mongoose from "mongoose";
import Post from "../models/postModel.js";
dotenv.config();

async function run() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to mongo DB");

    const postWithMedia = await Post.find({
        media: { $ne: [] },
        "media.publicId": { $exists: false },
    }).lean();

    console.log(postWithMedia);
    const updatedPosts = await Promise.all(
        postWithMedia.map((post) =>
            Post.findByIdAndUpdate(post._id, {
                $set: {
                    media: post.media.map((media) => ({
                        ...media,
                        publicId:
                            "posts" + media.url.split("posts")[1].split(".")[0],
                    })),
                },
            })
        )
    );

    console.log(updatedPosts.modifiedCount, "documents edited.");

    await mongoose.disconnect();
    console.log("Disconnected from mongo DB");
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
