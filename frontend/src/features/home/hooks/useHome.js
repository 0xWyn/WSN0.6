import { useEffect, useState } from "react";
import { useFeedPosts } from "../../feed/hooks/useFeedPosts";
import { useFeedRoom } from "../../feed/socket/useFeedRoom";
import { useFeedSocket } from "../../feed/socket/useFeedSocket";
import { useFeed } from "../../feed/context/FeedProvider";

export const useHome = () => {
    useFeedSocket();
    useFeedRoom("public", "main");
    const { fetchGlobalPosts } = useFeedPosts();
    const { markPageFetched, hasFetchedPage } = useFeed();

    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        if (hasFetchedPage("global", null, currentPage)) return;

        const fetch = async () => {
            await fetchGlobalPosts(currentPage);
            markPageFetched("global", null, currentPage);
        };

        fetch();
    }, [currentPage, fetchGlobalPosts, hasFetchedPage, markPageFetched]);

    return { currentPage, setCurrentPage };
};
