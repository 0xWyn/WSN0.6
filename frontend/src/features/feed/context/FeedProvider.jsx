import { createContext, useContext, useRef, useState } from "react";
const FeedContext = createContext();

export const FeedProvider = ({ children }) => {
    const [queries, setQueries] = useState({
        postsByClan: {},
        postsByUser: {},
        postsByFeed: {},
        commentsByPost: {},
        commentsByUser: {},
        repliesByComment: {},
    });

    const [globalPostIds, setGlobalPostIds] = useState([]);

    const fetchedPages = useRef({
        global: new Set(),
        clan: new Map(),
        user: new Map(),
    });

    const hasFetchedPage = (type, id, page) => {
        const tracker =
            type === "global"
                ? fetchedPages.current.global
                : fetchedPages.current[type].get(id);

        return tracker?.has(page) ?? false;
    };

    const markPageFetched = (type, id, page) => {
        if (type === "global") {
            fetchedPages.current.global.add(page);
            return;
        }

        if (!fetchedPages.current[type].has(id)) {
            fetchedPages.current[type].set(id, new Set());
        }

        fetchedPages.current[type].get(id).add(page);
    };

    const [feedLoad, setFeedLoad] = useState({
        clan: true,
        user: true,
        single: true,
        global: true,
    });

    return (
        <FeedContext.Provider
            value={{
                queries,
                setQueries,
                feedLoad,
                setFeedLoad,
                globalPostIds,
                setGlobalPostIds,
                markPageFetched,
                hasFetchedPage,
            }}
        >
            {children}
        </FeedContext.Provider>
    );
};

export const useFeed = () => useContext(FeedContext);
