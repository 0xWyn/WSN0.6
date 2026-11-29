import { mergePosts } from "../../feed/utils/mergeEntities";
import { useSetEntities } from "../../global/EntityProvider";
import {
    deleteCommentLike,
    putCommentLike,
} from "../../post/comments/apis/commentApis";
import { addPostLike, removePostLike } from "../../post/main/apis/postApis";

export const useEngagement = (type, id) => {
    const { setEntities } = useSetEntities();

    const likePost = async () => {
        try {
            const {
                data: { msg, post },
            } = await addPostLike(id);

            setEntities((prev) => ({
                ...prev,
                posts: mergePosts(prev.posts, [post]),
            }));
        } catch (error) {
            console.error(error);
        }
    };

    const unlikePost = async () => {
        try {
            const {
                data: { msg, post },
            } = await removePostLike(id);

            setEntities((prev) => ({
                ...prev,
                posts: mergePosts(prev.posts, [post]),
            }));
        } catch (error) {
            console.error(error);
        }
    };

    const likeComment = async () => {
        try {
            console.log(id);
            const {
                data: { msg, updatedComment },
            } = await putCommentLike(id);

            console.log(updatedComment);
            setEntities((prev) => ({
                ...prev,
                comments: mergePosts(prev.comments, [updatedComment]),
            }));
        } catch (error) {
            console.error(error.response.data);
        }
    };

    const unlikeComment = async () => {
        try {
            const {
                data: { msg, updatedComment },
            } = await deleteCommentLike(id);

            setEntities((prev) => ({
                ...prev,
                comments: mergePosts(prev.comments, [updatedComment]),
            }));
        } catch (error) {
            console.error(error);
        }
    };

    const actions = {
        post: { like: likePost, unlike: unlikePost },
        comment: { like: likeComment, unlike: unlikeComment },
    };

    return actions[type] ?? {};
};
