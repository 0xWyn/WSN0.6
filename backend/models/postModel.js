import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
    {
        author: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        text: String,
        media: [
            {
                type: {
                    type: String,
                    enum: ["image", "video"],
                    required: true,
                },
                url: { type: String, required: true },
                publicId: { type: String, required: true },
            },
        ],
        likeCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        replyCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        clan: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Clan",
        },
        metadata: {
            type: mongoose.SchemaTypes.Mixed,
            default: {},
        },
    },
    { timestamps: true }
);

postSchema.index({
    text: "text",
});

const Post = mongoose.model("Post", postSchema);
export default Post;
