import React from 'react';

interface WidgetPreviewProps {
    content: string;
    width?: number | string;
    height?: number | string;
    style?: React.CSSProperties;
    className?: string;
    mode?: 'normal' | 'widget';
}

export const WidgetPreview: React.FC<WidgetPreviewProps> = ({
    content,
    width = '100%',
    height = '100%',
    style,
    className,
    mode = 'normal'
}) => {
    // If mode is widget, we might want to scale the content to fit nicely
    // CSS transform scale could be useful here if we assume standard widget size vs preview area
    const isWidgetMode = mode === 'widget';

    return (
        <div
            className={className}
            style={{
                width,
                height,
                overflow: 'hidden',
                position: 'relative',
                ...style
            }}
        >
            <iframe
                srcDoc={content}
                style={{
                    width: isWidgetMode ? '200%' : '100%', // Scale trick: render larger then scale down
                    height: isWidgetMode ? '200%' : '100%',
                    border: 'none',
                    background: 'transparent',
                    pointerEvents: 'none', // Prevent interaction within preview usually
                    transform: isWidgetMode ? 'scale(0.5)' : 'none',
                    transformOrigin: '0 0'
                }}
                title="Widget Preview"
                sandbox="allow-scripts" // Security best practice if content is untrusted, though here it's generated self
            />
        </div>
    );
};
