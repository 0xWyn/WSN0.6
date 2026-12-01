import { uploadAllFiles } from "../../../utils/uploadToCloud";
import { deletePost, fetchPost, makePost } from "../api/feedApis";

export const usePostActions = () => {
    const handleNewPost = async (post) => {
        try {
            const { text, clan } = post;
            const media = post.media
                ? await uploadAllFiles(post.media, { folder: "posts" })
                : [];
            const body = {
                text,
                media,
                clan,
            };
            const res = await makePost(body);
            console.log(res.data);
            return res.data;
        } catch (error) {
            console.error(error.response.data);
        }
    };

    const handleDeletePost = async (postId) => {
        try {
            const { data } = await deletePost(postId);
            console.log(data);
        } catch (error) {
            console.error(error.response.data);
        }
    };

    return {
        handleNewPost,
        handleDeletePost,
    };
};
