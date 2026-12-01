export const updatePostsQuery = (posts, prev) => {
    if (!(posts && prev)) return;

    const map = { ...prev };

    posts.forEach((post) => {
        const { _id, clan, author } = post;

        map.postsByClan = {
            ...map.postsByClan,
            [clan]: [...new Set([_id, ...(map.postsByClan[clan] || [])])],
        };

        map.postsByUser = {
            ...map.postsByUser,
            [author._id]: [
                ...new Set([_id, ...(map.postsByUser[author._id] || [])]),
            ],
        };
    });
    return map;
};

export const updateCommentsQuery = (comments, prev) => {
    const map = { ...prev };

    comments.forEach((comment) => {
        const { _id, parentPost, parentComment } = comment;

        if (!parentComment) {
            map.commentsByPost = {
                ...map.commentsByPost,
                [parentPost]: [
                    ...new Set([
                        _id,
                        ...(map.commentsByPost[parentPost] || []),
                    ]),
                ],
            };
        }

        if (parentComment) {
            map.repliesByComment = {
                ...map.repliesByComment,
                [parentComment]: [
                    ...new Set([
                        _id,
                        ...(map.repliesByComment[parentComment] || []),
                    ]),
                ],
            };
        }
    });

    return map;
};

export const updateRepliesQuery = (replies, prev) => {
    const map = { ...prev };

    replies.forEach((reply) => {
        map.repliesByComment = {
            ...map.repliesByComment,
            [reply.parentComment]: [
                ...new Set([
                    reply._id,
                    ...(map.repliesByComment[reply.parentComment] || []),
                ]),
            ],
        };
    });

    return map;
};

export const deleteQuery = (groupedIds, deletedId) => {
    return groupedIds.filter((id) => id !== deletedId);
};
