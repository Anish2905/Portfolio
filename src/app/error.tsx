"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="arch-canvas text-center p-8 max-w-md w-full"
            >
                <span className="section-label mx-auto">Error</span>
                <h1 className="font-heading text-3xl font-normal text-foreground mb-3">
                    Something went wrong.
                </h1>
                <p className="text-sm text-muted-foreground mb-6">
                    An unexpected error occurred. Don&apos;t worry, you can try again.
                </p>
                <button
                    type="button"
                    onClick={() => reset()}
                    className="btn-primary"
                >
                    Try Again
                </button>
            </motion.div>
        </div>
    );
}
