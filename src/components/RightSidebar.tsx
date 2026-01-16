import React from 'react';
import type { SignatureField } from '@shznet/pdf-sign-control';
import { WidgetPreview } from './WidgetPreview';

interface RightSidebarProps {
    fields: SignatureField[];
    collapsed?: boolean;
}

import { Layout, Typography, Empty, Tag } from 'antd';

const { Sider } = Layout;
const { Text } = Typography;

export const RightSidebar: React.FC<RightSidebarProps> = ({ fields, collapsed }) => {
    return (
        <Sider
            width={280}
            theme="light"
            collapsed={collapsed}
            collapsedWidth="0"
            trigger={null}
            style={{ borderLeft: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column' }}
        >
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)' }}>
                <Text type="secondary" strong style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Signatures
                </Text>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px' }}>
                {fields.length === 0 ? (
                    <Empty description="No signatures yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {fields.map((field, index) => (
                            <div
                                key={field.id}
                                style={{
                                    background: 'white',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    padding: '12px 16px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'flex-start',
                                    gap: '4px',
                                    cursor: 'pointer'
                                }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                    <Text strong>Signature {index + 1}</Text>
                                    <Tag color="blue">Page {field.pageNumber}</Tag>
                                </div>

                                {/* Content Preview */}
                                <div style={{
                                    width: '100%',
                                    height: '60px',
                                    background: '#fafafa',
                                    border: '1px dashed #eee',
                                    borderRadius: '4px',
                                    margin: '8px 0',
                                    overflow: 'hidden',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {field.type === 'html' ? (
                                        <WidgetPreview content={field.content || ''} mode="widget" />
                                    ) : field.type === 'image' ? (
                                        <img src={field.content || ''} alt="sig" style={{ maxHeight: '100%', maxWidth: '100%' }} />
                                    ) : (
                                        <Text ellipsis style={{ padding: '0 8px' }}>{field.content || ''}</Text>
                                    )}
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', width: '100%', marginTop: '4px' }}>
                                    <Text type="secondary" style={{ fontSize: '0.75rem' }}>
                                        X: {field.rect.x.toFixed(0)} Y: {field.rect.y.toFixed(0)}
                                    </Text>
                                    <Text type="secondary" style={{ fontSize: '0.75rem', textAlign: 'right' }}>
                                        W: {field.rect.width.toFixed(0)} H: {field.rect.height.toFixed(0)}
                                    </Text>
                                </div>
                                <Text type="secondary" style={{ fontSize: '0.7rem', marginTop: '2px' }}>
                                    ID: {field.id?.substring(0, 8)}...
                                </Text>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Sider>
    );
};
