import React from "react";

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
    const [error, setError] = React.useState(false);

    if (error) {
        return <div className={`bg-gray-200 ${props.className}`}></div>;
    }

    return <img {...props} onError={() => setError(true)} />;
}
