"use client";

import { useEffect, useState } from "react";

export function CurrentYear({ initialYear }: { initialYear: number }) {
    const [year, setYear] = useState(initialYear);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        function refresh() {
            const now = new Date();
            setYear(now.getFullYear());
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            timer = setTimeout(refresh, midnight.getTime() - now.getTime());
        }
        refresh();
        return () => clearTimeout(timer);
    }, []);

    return <span suppressHydrationWarning>{year}</span>;
}
