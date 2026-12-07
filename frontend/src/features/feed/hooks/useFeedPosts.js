import { useCallback } from "react";
import { useSetEntities } from "../../global/EntityProvider";
import {
    fetchPost,
    getClanPosts,
    getGlobalPosts,
    getUserPosts,
} from "../api/feedApis";
import { useFeed } from "../context/FeedProvider";
import { normalisePosts } from "../utils/normaliseEntities";
import { updatePostsQuery } from "../utils/updateQueries";

export const useFeedPosts = () => {
    const { setEntities } = useSetEntities();
    const { setQueries, setFeedLoad, setGlobalPostIds } = useFeed();

    const fetchClanPosts = useCallback(
        async (page = 1, clanId) => {
            try {
                setFeedLoad((prev) => ({ ...prev, clan: true }));
                const { data } = await getClanPosts(page, clanId);
                setEntities((prev) => normalisePosts(data, prev));

                setQueries((prev) => updatePostsQuery(data, prev));
            } catch (error) {
                console.error(error);
            } finally {
                setFeedLoad((prev) => ({ ...prev, clan: false }));
            }
        },
        [setEntities, setQueries, setFeedLoad]
    );

    const fetchUserPosts = useCallback(
        async (page = 1, userId) => {
            try {
                setFeedLoad((prev) => ({ ...prev, user: true }));
                const { data } = await getUserPosts(userId, page);

                setQueries((prev) => updatePostsQuery(data, prev));

                setEntities((prev) => normalisePosts(data, prev));
            } catch (error) {
                console.error(error);
            } finally {
                setFeedLoad((prev) => ({ ...prev, user: false }));
            }
        },
        [setEntities, setQueries, setFeedLoad]
    );

    const fetchSinglePost = useCallback(
        async (postId) => {
            try {
                setFeedLoad((prev) => ({ ...prev, single: true }));
                const { data } = await fetchPost(postId);
                setEntities((prev) => normalisePosts([data], prev));
            } catch (error) {
                console.error(error.response);
            } finally {
                setFeedLoad((prev) => ({ ...prev, single: false }));
            }
        },
        [setEntities, setFeedLoad]
    );

    const fetchGlobalPosts = useCallback(
        async (page) => {
            try {
                const { data } = await getGlobalPosts(page);
                console.log(data);

                setGlobalPostIds((prev) => [
                    ...(prev || []),
                    ...data.map((post) => post._id),
                ]);
                setEntities((prev) => normalisePosts(data, prev));
            } catch (error) {
                console.error(error.response.data);
            } finally {
                setFeedLoad((prev) => ({ ...prev, global: false }));
            }
        },
        [setEntities, setFeedLoad, setGlobalPostIds]
    );
    return {
        fetchClanPosts,
        fetchUserPosts,
        fetchSinglePost,
        fetchGlobalPosts,
    };
};
