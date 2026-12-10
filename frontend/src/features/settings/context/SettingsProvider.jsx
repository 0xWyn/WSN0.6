import { createContext, useState } from "react";

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
    const [edits, setEdits] = useState({});

    return (
        <SettingsContext.Provider value={{ edits, setEdits }}>
            {children}
        </SettingsContext.Provider>
    );
};
