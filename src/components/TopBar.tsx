import React from 'react';
import { Layout, Button, Select, Space, Typography, Tooltip, Divider, Popover, Grid } from 'antd';
import {
    ZoomInOutlined,
    ZoomOutOutlined,
    LeftOutlined,
    RightOutlined,
    FileTextOutlined,
    AppstoreOutlined,
    QuestionCircleOutlined,
    MenuUnfoldOutlined,
    MenuFoldOutlined,
    UnorderedListOutlined
} from '@ant-design/icons';

const { Header } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

interface TopBarProps {
    currentPage: number;
    totalPages: number;
    scale: number;
    onPrevPage: () => void;
    onNextPage: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    viewMode: 'single' | 'scroll';
    onViewModeChange: (mode: 'single' | 'scroll') => void;
    leftSidebarOpen: boolean;
    rightSidebarOpen: boolean;
    onToggleLeftSidebar: () => void;
    onToggleRightSidebar: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
    currentPage,
    totalPages,
    scale,
    onPrevPage,
    onNextPage,
    onZoomIn,
    onZoomOut,
    viewMode,
    onViewModeChange,
    leftSidebarOpen,
    rightSidebarOpen,
    onToggleLeftSidebar,
    onToggleRightSidebar
}) => {
    const screens = useBreakpoint();
    const isMobile = !screens.md; // md is usually 768px. if smaller, consider mobile/tablet vertical

    return (
        <Header style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--sidebar-bg)',
            borderBottom: '1px solid var(--border-color)',
            padding: '0 12px',
            height: '64px',
            zIndex: 10,
            overflowX: 'auto',
            gap: 12
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Button
                    type="text"
                    icon={leftSidebarOpen ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
                    onClick={onToggleLeftSidebar}
                />

                <div className="app-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '1.25rem', color: 'var(--primary-color)' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M8 13H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M8 17H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {!isMobile && "PDF Sign"}
                </div>
            </div>

            <Space separator={!isMobile && <Divider orientation="vertical" />}>
                {!isMobile && (
                    <Space>
                        <Select
                            value={viewMode}
                            onChange={(value) => onViewModeChange(value as 'single' | 'scroll')}
                            style={{ width: 140 }}
                            options={[
                                { value: 'single', label: <span><FileTextOutlined /> Single Page</span> },
                                { value: 'scroll', label: <span><AppstoreOutlined /> Scroll Mode</span> },
                            ]}
                        />
                    </Space>
                )}

                <Space size={isMobile ? 0 : 'small'}>
                    <Tooltip title="Previous Page">
                        <Button icon={<LeftOutlined />} onClick={onPrevPage} disabled={currentPage <= 1} />
                    </Tooltip>
                    {!isMobile ? (
                        <Text strong style={{ minWidth: 80, textAlign: 'center', display: 'inline-block' }}>
                            Page {currentPage} / {totalPages || '--'}
                        </Text>
                    ) : (
                        <Text strong style={{ minWidth: 40, textAlign: 'center', display: 'inline-block', fontSize: '0.8rem' }}>
                            {currentPage}/{totalPages || '-'}
                        </Text>
                    )}
                    <Tooltip title="Next Page">
                        <Button icon={<RightOutlined />} onClick={onNextPage} disabled={currentPage >= totalPages} />
                    </Tooltip>
                </Space>

                <Space size={isMobile ? 0 : 'small'}>
                    <Tooltip title="Zoom Out">
                        <Button icon={<ZoomOutOutlined />} onClick={onZoomOut} />
                    </Tooltip>
                    {!isMobile && (
                        <Text strong style={{ minWidth: 60, textAlign: 'center', display: 'inline-block' }}>
                            {Math.round(scale * 100)}%
                        </Text>
                    )}
                    <Tooltip title="Zoom In">
                        <Button icon={<ZoomInOutlined />} onClick={onZoomIn} />
                    </Tooltip>
                </Space>
            </Space>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {!isMobile && (
                    <Popover
                        content={
                            <div style={{ fontSize: '0.85rem' }}>
                                <ul style={{ paddingLeft: '20px', margin: 0 }}>
                                    <li>Scroll to move</li>
                                    <li>Ctrl + Scroll to zoom</li>
                                </ul>
                            </div>
                        }
                        title="Mouse Controls"
                        trigger="click"
                    >
                        <Button type="text" icon={<QuestionCircleOutlined />} />
                    </Popover>
                )}
                <Button
                    type={rightSidebarOpen ? 'default' : 'text'}
                    icon={<UnorderedListOutlined />}
                    onClick={onToggleRightSidebar}
                />
            </div>
        </Header>
    );
};
