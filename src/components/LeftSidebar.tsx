import React from 'react';
import { Layout, Button, Select, Checkbox, Typography, Space, Input, Upload, message, Image, InputNumber } from 'antd';
import { PlusOutlined, SettingOutlined, UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import { useState } from 'react';
import type { UploadProps } from 'antd';
import { SignatureModal } from './SignatureModal';
import { WidgetPreview } from './WidgetPreview';

const { Sider } = Layout;
const { Text } = Typography;

interface SignatureOptions {
    movable: boolean;
    deletable: boolean;
    resizable: boolean;
}

interface LeftSidebarProps {
    onAddSignature: (
        type: 'text' | 'widget' | 'image',
        options: SignatureOptions,
        data?: { text?: string; imageUrl?: string; width?: number; height?: number }
    ) => void;
    collapsed?: boolean;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({ onAddSignature, collapsed }) => {
    const [signatureType, setSignatureType] = useState<'text' | 'widget' | 'image'>('text');
    const [movable, setMovable] = useState(true);
    const [deletable, setDeletable] = useState(true);
    const [resizable, setResizable] = useState(true);
    const [fieldWidth, setFieldWidth] = useState(120);
    const [fieldHeight, setFieldHeight] = useState(80);

    // Specific States
    const [textValue, setTextValue] = useState('');
    const [isWidgetSetup, setIsWidgetSetup] = useState(false);
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);

    const handleSignatureCreated = (data: { type: 'draw' | 'type' | 'image' | 'html'; value: string; width?: number; height?: number }) => {
        setImageUrl(data.value);

        if (signatureType === 'widget' || data.type === 'html') {
            setIsWidgetSetup(true);
            // If it's a widget/html, we need to ensure the parent knows to render it as HTML.
            // But currently LeftSidebar mainly manages `imageUrl`.
            // We should reuse `imageUrl` to store the HTML string if it is of type 'html/widget'.
        } else {
            setSignatureType('image');
        }

        if (data.width && data.height) {
            setFieldWidth(Math.round(data.width));
            setFieldHeight(Math.round(data.height));
        }
        setIsSignatureModalOpen(false);
    };

    const handleAdd = () => {
        console.log('Button clicked!', { signatureType, movable, deletable, resizable, fieldWidth, fieldHeight });
        const data: { text?: string; imageUrl?: string; width?: number; height?: number; type?: string } = {
            width: fieldWidth,
            height: fieldHeight
        };

        // Pass the type explicitly if it's html
        if (signatureType === 'widget') {
            data.type = 'html';
            // We'll store the HTML content in imageUrl prop for now, handled by App.tsx
        }
        if (signatureType === 'text') data.text = textValue;
        if ((signatureType === 'image' || signatureType === 'widget') && imageUrl) data.imageUrl = imageUrl;

        console.log('Calling onAddSignature with:', { signatureType, options: { movable, deletable, resizable }, data });
        onAddSignature(signatureType, { movable, deletable, resizable }, data);
    };

    const uploadProps: UploadProps = {
        beforeUpload: (file) => {
            const isImage = file.type.startsWith('image/');
            if (!isImage) {
                message.error('You can only upload image files!');
                return Upload.LIST_IGNORE;
            }
            const reader = new FileReader();
            reader.onload = (e) => setImageUrl(e.target?.result as string);
            reader.readAsDataURL(file);
            return false;
        },
        showUploadList: false,
    };

    return (
        <Sider
            width={340}
            theme="light"
            collapsed={collapsed}
            collapsedWidth="0"
            trigger={null}
            style={{ borderRight: '1px solid var(--border-color)', padding: collapsed ? 0 : '24px', display: 'flex', flexDirection: 'column' }}
        >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', flex: 1 }}>
                <div>
                    <Text type="secondary" strong style={{ display: 'block', marginBottom: '12px', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Tools
                    </Text>

                    <Space orientation="vertical" style={{ width: '100%' }} size="large">
                        <Space orientation="vertical" style={{ width: '100%' }}>
                            <Text style={{ fontSize: '0.85rem' }}>Type</Text>
                            <Select
                                value={signatureType}
                                onChange={(value) => setSignatureType(value as 'text' | 'widget' | 'image')}
                                style={{ width: '100%' }}
                                options={[
                                    { value: 'text', label: 'Text' },
                                    { value: 'widget', label: 'Widget' },
                                    { value: 'image', label: 'Image' },
                                ]}
                            />
                        </Space>

                        {/* Text Input UI */}
                        {signatureType === 'text' && (
                            <Space orientation="vertical" style={{ width: '100%' }}>
                                <Text style={{ fontSize: '0.85rem' }}>Content</Text>
                                <Input
                                    placeholder="Enter text..."
                                    value={textValue}
                                    onChange={(e) => setTextValue(e.target.value)}
                                />
                            </Space>
                        )}

                        {/* Widget Setup UI */}
                        {signatureType === 'widget' && (
                            <Space orientation="vertical" style={{ width: '100%' }}>
                                <Text style={{ fontSize: '0.85rem' }}>Configuration</Text>
                                {!isWidgetSetup ? (
                                    <Button icon={<SettingOutlined />} onClick={() => setIsSignatureModalOpen(true)} block>
                                        Setup Widget
                                    </Button>
                                ) : (
                                    <div style={{ padding: '12px', background: 'var(--bg-color)', borderRadius: '8px', border: '1px dashed var(--border-color)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', marginBottom: '8px' }}>
                                            <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => { setIsWidgetSetup(false); setImageUrl(null); }} />
                                        </div>
                                        {imageUrl ? (
                                            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '120px', background: '#f5f5f5', borderRadius: '4px', overflow: 'hidden' }}>
                                                <WidgetPreview content={imageUrl} />
                                            </div>
                                        ) : (
                                            <div style={{ height: '120px', background: '#e6f7ff', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', color: '#1890ff', fontWeight: 500 }}>
                                                Widget Preview
                                            </div>
                                        )}
                                    </div>
                                )}
                            </Space>
                        )}

                        {/* Image Selection UI */}
                        {signatureType === 'image' && (
                            <Space orientation="vertical" style={{ width: '100%' }}>
                                <Text style={{ fontSize: '0.85rem' }}>Image</Text>
                                {!imageUrl ? (
                                    <Upload {...uploadProps}>
                                        <Button icon={<UploadOutlined />} block>Select Image</Button>
                                    </Upload>
                                ) : (
                                    <div style={{ position: 'relative', border: '1px solid var(--border-color)', borderRadius: '8px', overflow: 'hidden' }}>
                                        <Image src={imageUrl} height={180} width="100%" style={{ objectFit: 'cover' }} preview={false} />
                                        <Button
                                            size="small"
                                            type="primary"
                                            danger
                                            icon={<DeleteOutlined />}
                                            style={{ position: 'absolute', top: '8px', right: '8px' }}
                                            onClick={() => setImageUrl(null)}
                                        />
                                    </div>
                                )}
                            </Space>
                        )}

                        {/* Width and Height Controls */}
                        <Space orientation="vertical" style={{ width: '100%' }}>
                            <Text style={{ fontSize: '0.85rem' }}>Dimensions</Text>
                            <Space style={{ width: '100%' }}>
                                <div style={{ flex: 1 }}>
                                    <Text style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Width</Text>
                                    <InputNumber
                                        min={50}
                                        max={500}
                                        value={fieldWidth}
                                        onChange={(value) => setFieldWidth(value || 120)}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <Text style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Height</Text>
                                    <InputNumber
                                        min={30}
                                        max={300}
                                        value={fieldHeight}
                                        onChange={(value) => setFieldHeight(value || 80)}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </Space>
                        </Space>

                        <Space orientation="vertical" size="small">
                            <Checkbox checked={movable} onChange={(e) => setMovable(e.target.checked)}>Movable</Checkbox>
                            <Checkbox checked={deletable} onChange={(e) => setDeletable(e.target.checked)}>Deletable</Checkbox>
                            <Checkbox checked={resizable} onChange={(e) => setResizable(e.target.checked)}>Resizable</Checkbox>
                        </Space>

                        <Button type="primary" icon={<PlusOutlined />} block onClick={handleAdd} size="large">
                            Add Field
                        </Button>
                    </Space>
                </div>
            </div>
            <SignatureModal
                open={isSignatureModalOpen}
                onCancel={() => setIsSignatureModalOpen(false)}
                onOk={handleSignatureCreated}
            />
        </Sider>
    );
};
