import mongoose from "mongoose";

const blockBanSchema = new mongoose.Schema(
    {
        entity: {
            type: mongoose.SchemaTypes.ObjectId,
            refPath: "entityModel",
            required: true,
        },
        entityModel: {
            type: String,
            enum: ["Clan", "User"],
            required: true,
        },
        user: {
            type: mongoose.SchemaTypes.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

blockBanSchema.index(
    {
        entity: 1,
        entityModel: 1,
        user: 1,
    },
    { unique: true }
);

const BlockBan = mongoose.model("BlockBan", blockBanSchema);

export default BlockBan;
