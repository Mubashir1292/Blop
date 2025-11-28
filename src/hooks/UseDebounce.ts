import React from "react";

export default function useDebounce(value: string, delay: number = 200) {
    const [debounced, setDebounced] = React.useState(value);

    React.useEffect(() => {
        const handler = setTimeout(() => {
            setDebounced(value);
        }, delay);

        return () => clearTimeout(handler);
    }, [value]);

    return debounced;
}
