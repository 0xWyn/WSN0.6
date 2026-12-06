import mongoose from "mongoose";
import { commentNotificationService } from "../helpers/notificationService.js";
import { shouldNotify } from "../helpers/shouldNotify.js";
import Comment from "../models/commentModel.js";
import Like from "../models/likeModel.js";
import Post from "../models/postModel.js";
import { io } from "../server.js";

export const fetchComments = async (req, res) => {
    try {
        const { postId } = req.params;
        const { _id: userId } = req.user;
        if (!mongoose.isValidObjectId(postId))
            return res.status(400).json({ error: "Invalid post ID" });

        const parentPostComments = await Comment.find({
            parentPost: postId,
        });
        const updateParentPost = await Post.collection.findOneAndUpdate(
            { _id: new mongoose.Types.ObjectId(postId) },
            {
                $set: { replyCount: parentPostComments.length },
                $unset: { replies: "" },
            },
            { returnDocument: "after" }
        );

        const comments = await Comment.aggregate([
            {
                $match: {
                    parentPost: new mongoose.Types.ObjectId(postId),
                    parentComment: null,
                },
            },
            {
                $lookup: {
                    from: "likes",
                    let: { commentId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$entity", "$$commentId"] },
                                        {
                                            $eq: [
                                                "$user",
                                                new mongoose.Types.ObjectId(
                                                    userId
                                                ),
                                            ],
                                        },
                                        { $eq: ["$entityModel", "Comment"] },
                                    ],
                                },
                            },
                        },
                        { $limit: 1 },
                    ],
                    as: "userLike",
                },
            },
            {
                $addFields: {
                    isLiked: { $gt: [{ $size: "$userLike" }, 0] },
                },
            },
            {
                $project: {
                    userLike: 0,
                },
            },
            {
                $lookup: {
                    from: "users",
                    localField: "author",
                    foreignField: "_id",
                    pipeline: [
                        {
                            $project: {
                                name: 1,
                                username: 1,
                                avatar: 1,
                            },
                        },
                    ],
                    as: "author",
                },
            },
            {
                $unwind: "$author",
            },
        ]);

        res.status(200).json(comments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const fetchReplies = async (req, res) => {
    try {
        const { commentId } = req.params;
        const { _id: userId } = req.user;
        if (!mongoose.isValidObjectId(commentId))
            return res.status(400).json({ error: "Invalid comment ID" });

        const replies = await Comment.aggregate([
            {
                $match: {
                    parentComment: new mongoose.Types.ObjectId(commentId),
                },
            },
            {
                $lookup: {
                    from: "likes",
                    let: { commentId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$entity", "$$commentId"] },
                                        {
                                            $eq: [
                                                "$user",
                                                new mongoose.Types.ObjectId(
                                                    userId
                                                ),
                                            ],
                                        },
                                        { $eq: ["$entityModel", "Comment"] },
                                    ],
                                },
                            },
                        },
                        { $limit: 1 },
                    ],
                    as: "userLike",
                },
            },
            {
                $lookup: {
                    from: "comments",
                    localField: "replyTo",
                    foreignField: "_id",
                    pipeline: [
                        {
                            $lookup: {
                                from: "users",
                                localField: "author",
                                foreignField: "_id",
                                pipeline: [
                                    {
                                        $project: {
                                            name: 1,
                                            username: 1,
                                            avatar: 1,
                                        },
                                    },
                                ],
                                as: "author",
                            },
                        },
                        {
                            $unwind: "$author",
                        },
                    ],
                    as: "replyTo",
                },
            },
            {
                $unwind: {
                    path: "$replyTo",
                    preserveNullAndEmptyArrays: true,
                },
            },
            {
                $addFields: {
                    isLiked: { $gt: [{ $size: "$userLike" }, 0] },
                },
            },
            {
                $project: {
                    userLike: 0,
                },
            },
            {
                $lookup: {
                    from: "users",
                    localField: "author",
                    foreignField: "_id",
                    pipeline: [
                        {
                            $project: {
                                name: 1,
                                username: 1,
                                avatar: 1,
                            },
                        },
                    ],
                    as: "author",
                },
            },
            {
                $unwind: "$author",
            },
        ]);
        res.status(200).json(replies);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const createComment = async (req, res) => {
    let session;

    let comment;
    let parentPostUpdate;
    let parentCommentUpdate;
    let replyToUpdate;

    let parentPostNotification;
    let parentCommentNotification;
    let replyToNotification;

    try {
        const { _id: userId } = req.user;
        const { text, parentPost, parentComment, replyTo } = req.body;

        session = await mongoose.connection.startSession();

        await session.withTransaction(async () => {
            [comment] = await Comment.create(
                [
                    {
                        text,
                        author: userId,
                        parentPost,
                        parentComment,
                        replyTo,
                    },
                ],
                { updatePipeline: true, session }
            );

            await comment.populate({
                path: "author",
                select: "username name avatar",
                options: { session },
            });

            const meta = {
                username: comment.author?.username,
                avatar: comment.author?.avatar?.url,
                comment: text,
                postId: parentPost,
            };

            parentPostUpdate = await Post.findByIdAndUpdate(
                parentPost,
                {
                    $inc: { replyCount: 1 },
                },
                { returnDocument: "after", session }
            );

            if (!parentPostUpdate) {
                throw new Error("Post not found.");
            }
            parentCommentUpdate =
                parentComment &&
                (await Comment.findByIdAndUpdate(
                    parentComment,
                    {
                        $inc: { replyCount: 1 },
                    },
                    { returnDocument: "after", session }
                ));

            replyToUpdate =
                replyTo &&
                replyTo !== parentComment &&
                (await Comment.findByIdAndUpdate(
                    replyTo,
                    {
                        $inc: { replyCount: 1 },
                    },
                    { returnDocument: "after", session }
                ));

            if (parentPostUpdate && !parentPostUpdate.author.equals(userId)) {
                [parentPostNotification] = await commentNotificationService(
                    "post_comment",
                    comment._id,
                    parentPostUpdate.author,
                    meta,
                    { session }
                );
            }

            if (
                parentCommentUpdate &&
                !parentCommentUpdate.author.equals(parentPostUpdate.author) &&
                !parentCommentUpdate.author.equals(userId)
            ) {
                [parentCommentNotification] = await commentNotificationService(
                    "comment_reply",
                    comment._id,
                    parentCommentUpdate.author,
                    meta,
                    { session }
                );
            }

            if (
                replyToUpdate &&
                !parentPostUpdate.author.equals(replyToUpdate.author) &&
                (!parentCommentUpdate ||
                    !parentCommentUpdate.author.equals(replyToUpdate.author)) &&
                !replyToUpdate.author.equals(userId)
            ) {
                [replyToNotification] = await commentNotificationService(
                    "comment_reply",
                    comment._id,
                    replyToUpdate.author,
                    meta,
                    { session }
                );
            }
        });

        const postRoom = io.to(`feed:post:${parentPost}`);
        //  .1 Emit comment
        postRoom.emit("new_comment", comment);

        // .2 Emit PPU
        postRoom
            .to(`feed:user:${parentPostUpdate.author.toString()}`)
            .to(`feed:clan:${parentPostUpdate.clan.toString()}`)
            .emit("updated_post", {
                _id: parentPost,
                replyCount: parentPostUpdate.replyCount,
            });

        if (parentPostNotification) {
            io.to(parentPostUpdate.author.toString()).emit(
                "notification",
                parentPostNotification
            );
        }

        if (parentCommentUpdate) {
            postRoom.emit("updated_comment", {
                _id: parentComment,
                replyCount: parentCommentUpdate.replyCount,
            });
        }

        if (parentCommentNotification) {
            io.to(parentCommentUpdate.author.toString()).emit(
                "notification",
                parentCommentNotification
            );
        }

        if (replyToUpdate) {
            postRoom.emit("updated_comment", {
                _id: replyTo,
                replyCount: replyToUpdate.replyCount,
            });
        }

        if (replyToNotification)
            io.to(replyToUpdate.author.toString()).emit(
                "notification",
                replyToNotification
            );
        res.status(201).json({ msg: "Comment created" });
    } catch (error) {
        res.status(500).json({ error: error.message });
        console.error(error);
    } finally {
        if (session) await session.endSession();
    }
};

export const likeComment = async (req, res) => {
    try {
        const { _id: userId, username, avatar } = req.user;
        const { commentId } = req.params;

        const session = await mongoose.startSession();

        let updatedComment;
        let likeNotification;

        try {
            await session.withTransaction(async () => {
                const like = await Like.create(
                    [
                        {
                            entity: commentId,
                            entityModel: "Comment",
                            user: userId,
                        },
                    ],
                    { session }
                );

                updatedComment = await Comment.findByIdAndUpdate(
                    commentId,
                    {
                        $inc: { likeCount: 1 },
                    },
                    { returnDocument: "after", session }
                );

                if (like && updatedComment) {
                    [likeNotification] = shouldNotify(
                        updatedComment.author,
                        userId
                    )
                        ? await commentNotificationService(
                              "comment_like",
                              commentId,
                              updatedComment.author,
                              {
                                  username,
                                  avatar: avatar.url,
                                  postId: updatedComment.parentPost,
                              },
                              { session }
                          )
                        : null;
                }
            });
        } catch (error) {
            if (error.code === 11000) {
                return res
                    .status(409)
                    .json({ error: "You already like this comment." });
            }
            throw error;
        } finally {
            await session.endSession();
        }

        if (likeNotification) {
            io.to(updatedComment.author.toString()).emit(
                "notification",
                likeNotification
            );
        }

        if (updatedComment)
            io.to(`feed:post:${updatedComment.parentPost.toString()}`)
                .to(`feed:user:${updatedComment.author.toString()}`)
                .emit("updated_comment", {
                    _id: updatedComment._id,
                    likeCount: updatedComment.likeCount,
                });

        return res.status(200).json({
            msg: "Comment liked.",
            updatedComment: {
                _id: commentId,
                likeCount: updatedComment.likeCount,
                isLiked: true,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: error?.message });
    }
};

export const unlikeComment = async (req, res) => {
    try {
        const { _id: userId, username, avatar } = req.user;
        const { commentId } = req.params;

        const session = await mongoose.startSession();

        let updatedComment;
        try {
            await session.withTransaction(async () => {
                const deletedLike = await Like.findOneAndDelete(
                    {
                        entity: commentId,
                        entityModel: "Comment",
                        user: userId,
                    },
                    { session }
                );

                if (!deletedLike) {
                    return res.status(404).json({ error: "Like not found." });
                }

                updatedComment = await Comment.findByIdAndUpdate(
                    commentId,
                    [
                        {
                            $set: {
                                likeCount: {
                                    $max: [0, { $subtract: ["$likeCount", 1] }],
                                },
                            },
                        },
                    ],

                    { returnDocument: "after", session, updatePipeline: true }
                );
            });
        } finally {
            await session.endSession();
        }

        if (updatedComment)
            io.to(`feed:post:${updatedComment.parentPost.toString()}`)
                .to(`feed:user:${updatedComment.author.toString()}`)
                .emit("updated_comment", {
                    _id: updatedComment._id,
                    likeCount: updatedComment.likeCount,
                });

        return res.status(200).json({
            msg: "Comment unliked.",
            updatedComment: {
                _id: commentId,
                likeCount: updatedComment.likeCount,
                isLiked: false,
            },
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({ error: error.response });
    }
};

export const deleteComment = async (req, res) => {
    try {
        const userId = req.user._id;
        const { commentId } = req.params;

        const comment = await Comment.findById(commentId);

        if (!comment) return res.status(404).json({ msg: "Comment not found" });

        if (!comment.author.equals(userId)) {
            return res.status(403).json({ msg: "Authorization failed." });
        }

        const session = await mongoose.startSession();

        let ppu;
        let pcu;
        let rtu;
        let deletedComment;
        try {
            await session.withTransaction(async () => {
                const childComments = await Comment.find({
                    parentComment: commentId,
                    parentPost: comment.parentPost,
                }).session(session);

                for (const childComment of childComments) {
                    await Comment.findByIdAndDelete(childComment._id, {
                        session,
                    });
                }

                await Post.findByIdAndUpdate(
                    comment.parentPost,
                    {
                        $inc: { replyCount: -childComments.length },
                    },
                    { session }
                );

                ppu = await Post.findByIdAndUpdate(
                    comment.parentPost,
                    [
                        {
                            $set: {
                                replyCount: {
                                    $max: [
                                        0,
                                        { $subtract: ["$replyCount", 1] },
                                    ],
                                },
                            },
                        },
                    ],
                    { returnDocument: "after", updatePipeline: true, session }
                );

                if (!ppu) throw new Error("Post not found.");

                pcu =
                    comment.parentComment &&
                    (await Comment.findByIdAndUpdate(
                        comment.parentComment,
                        [
                            {
                                $set: {
                                    replyCount: {
                                        $max: [
                                            0,
                                            { $subtract: ["$replyCount", 1] },
                                        ],
                                    },
                                },
                            },
                        ],
                        {
                            returnDocument: "after",
                            updatePipeline: true,
                            session,
                        }
                    ));

                rtu =
                    comment.replyTo &&
                    comment.parentComment &&
                    !comment.replyTo.equals(comment.parentComment) &&
                    (await Comment.findByIdAndUpdate(
                        comment.replyTo,
                        [
                            {
                                $set: {
                                    replyCount: {
                                        $max: [
                                            0,
                                            { $subtract: ["$replyCount", 1] },
                                        ],
                                    },
                                },
                            },
                        ],
                        {
                            returnDocument: "after",
                            updatePipeline: true,
                            session,
                        }
                    ));

                deletedComment =
                    await Comment.findByIdAndDelete(commentId).session(session);

                if (!deletedComment) throw new Error("Comment not deleted.");
            });
        } finally {
            await session.endSession();
        }

        const postRooms = io
            .to(`feed:post:${ppu._id.toString()}`)
            .to(`feed:user:${ppu.author.toString()}`)
            .to(`feed:clan:${ppu.clan.toString()}`);

        const commentRooms = io.to(
            `feed:post:${comment.parentPost.toString()}`
        );

        postRooms.emit("updated_post", {
            _id: ppu._id,
            replyCount: ppu.replyCount,
        });

        pcu &&
            commentRooms.emit("updated_comment", {
                _id: pcu._id,
                replyCount: pcu.replyCount,
            });

        rtu &&
            commentRooms.emit("updated_comment", {
                _id: rtu._id,
                replyCount: rtu.replyCount,
            });

        commentRooms.emit("deleted_comment", {
            _id: commentId,
            parentPost: deletedComment.parentPost,
            parentComment: deletedComment.parentComment,
            level: deletedComment.parentComment ? "sub" : "top",
        });

        res.status(200).json({ msg: "Comment deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error });
        console.error(error);
    }
};
