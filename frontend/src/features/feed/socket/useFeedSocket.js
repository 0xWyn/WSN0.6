import { useEffect } from "react";
import { useSetEntities } from "../../global/EntityProvider";
import { useSocket } from "../../socket/SocketProvider";
import { useFeed } from "../context/FeedProvider";
import { normaliseComments, normalisePosts } from "../utils/normaliseEntities";
import {
    deleteQuery,
    updateCommentsQuery,
    updatePostsQuery,
} from "../utils/updateQueries";
import { mergePosts } from "../utils/mergeEntities";

export const useFeedSocket = () => {
    const { socket } = useSocket();
    const { setEntities } = useSetEntities();
    const { setQueries } = useFeed();

    useEffect(() => {
        if (!socket) return;

        console.log("Using feed socket");

        const handleNewPost = (post) => {
            setEntities((prev) => normalisePosts([post], prev));

            setQueries((prev) => updatePostsQuery([post], prev));
        };

        const handleUpdatedPost = (post) => {
            console.log("Using updated post.", post);
            setEntities((prev) => ({
                ...prev,
                posts: mergePosts(prev.posts, [post]),
            }));
        };

        const handleUpdatedComment = (comment) => {
            console.log("handling updatedComemnt");
            setEntities((prev) => ({
                ...prev,
                comments: mergePosts(prev.comments, [comment]),
            }));
        };

        const handleDeletedPost = (post) => {
            setEntities((prev) => {
                const map = { ...prev };
                delete map.posts[post._id];
                return map;
            });

            setQueries((prev) => ({
                ...prev,
                postsByClan: {
                    ...prev.postsByClan,
                    [post.clan]: prev.postsByClan[post.clan].filter(
                        (id) => id !== post._id
                    ),
                },
            }));
        };

        const handleNewComment = (comment) => {
            console.log("handling new comment.");
            setEntities((prev) => normaliseComments([comment], prev));

            setQueries((prev) => updateCommentsQuery([comment], prev));
        };

        const handleDeletedComment = (comment) => {
            const { _id, level } = comment;

            console.log("Handling deleted comment.", comment);

            if (level === "top") {
                setQueries((prev) => ({
                    ...prev,
                    commentsByPost: {
                        ...prev.commentcsByPost,
                        [comment.parentPost]: deleteQuery(
                            prev.commentsByPost[comment.parentPost],
                            _id
                        ),
                    },
                }));
            } else {
                setQueries((prev) => ({
                    ...prev,
                    repliesByComment: {
                        ...prev.repliesByComment,
                        [comment.parentComment]: deleteQuery(
                            prev.repliesByComment[comment.parentComment],
                            _id
                        ),
                    },
                }));
            }

            setEntities((prev) => {
                const next = { ...prev };

                delete next.comments[_id];

                return next;
            });
        };

        socket.on("new_comment", handleNewComment);
        socket.on("deleted_comment", handleDeletedComment);
        socket.on("updated_post", handleUpdatedPost);
        socket.on("updated_comment", handleUpdatedComment);
        socket.on("new_post", handleNewPost);
        socket.on("deleted_post", handleDeletedPost);

        return () => {
            socket.off("new_comment", handleNewComment);
            socket.off("deleted_comment", handleDeletedComment);
            socket.off("updated_post", handleUpdatedPost);
            socket.off("updated_comment", handleUpdatedComment);
            socket.off("new_post", handleNewPost);
            socket.off("deleted_post", handleDeletedPost);
        };
    }, [socket]);
};
