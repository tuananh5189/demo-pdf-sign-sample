import React, { useRef, useState, useEffect } from 'react';
import { Modal, Input, Button, Upload, message, Space, Select, ColorPicker, Typography, Row, Col, Segmented, Radio, Slider } from 'antd';
import { ClearOutlined, UploadOutlined, DragOutlined, FontSizeOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import SignaturePad from 'signature_pad';
import { SignatureGenerator, type SignatureConfig } from './SignatureGenerator';
import { WidgetPreview } from './WidgetPreview';

const { Text } = Typography;

interface SignatureModalProps {
    open: boolean;
    onCancel: () => void;
    onOk: (data: { type: 'draw' | 'type' | 'image' | 'html'; value: string; width?: number; height?: number }) => void;
}

export const SignatureModal: React.FC<SignatureModalProps> = ({ open, onCancel, onOk }) => {
    const [activeTab, setActiveTab] = useState<'draw' | 'type' | 'image'>('draw');
    const [signaturePad, setSignaturePad] = useState<SignaturePad | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Advanced Options
    const [layoutMode, setLayoutMode] = useState<'vertical' | 'horizontal'>('vertical');
    // Labels are now just a list of strings
    const [labels, setLabels] = useState<string[]>(['Signed by: ', `Date: ${new Date().toLocaleDateString()}`]);
    const [labelFontSize, setLabelFontSize] = useState(9);

    // Preview
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [previewWidth, setPreviewWidth] = useState(0);
    const [previewHeight, setPreviewHeight] = useState(0);

    // Draw State
    const [penColor, setPenColor] = useState<string>('#000000');

    // Type State
    const [textValue, setTextValue] = useState('');
    const [fontFamily, setFontFamily] = useState('Arial');
    const [typeFontSize] = useState(48);
    const [textColor, setTextColor] = useState<string>('#000000');

    // Image State
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    // Use ref to access latest updatePreview without re-binding listener constantly
    const updatePreviewRef = useRef<() => void>(() => { });

    // Initialize SignaturePad
    const initPad = () => {
        if (activeTab === 'draw' && canvasRef.current && containerRef.current) {
            const canvas = canvasRef.current;
            const container = containerRef.current;

            const ratio = Math.max(window.devicePixelRatio || 1, 1);
            canvas.width = container.offsetWidth * ratio;
            canvas.height = container.offsetHeight * ratio;

            const ctx = canvas.getContext('2d');
            if (ctx) ctx.scale(ratio, ratio);

            if (!signaturePad) {
                const pad = new SignaturePad(canvas, {
                    penColor: penColor,
                    backgroundColor: 'rgba(255, 255, 255, 0)'
                });

                pad.addEventListener('endStroke', () => updatePreviewRef.current());
                setSignaturePad(pad);
            } else {
                signaturePad.clear();
            }
        }
    };

    useEffect(() => {
        if (open && activeTab === 'draw') {
            setTimeout(initPad, 200);
        }
    }, [open, activeTab]);

    useEffect(() => {
        if (signaturePad) {
            signaturePad.penColor = penColor;
        }
    }, [penColor, signaturePad]);

    // Keep the ref fresh on every render
    useEffect(() => {
        updatePreviewRef.current = updatePreview;
    });

    // Trigger update when specific dependencies change
    useEffect(() => {
        updatePreview();
    }, [activeTab, textValue, fontFamily, typeFontSize, textColor, imageUrl, labels, labelFontSize, layoutMode, signaturePad]);

    const handleClear = () => {
        signaturePad?.clear();
        updatePreview();
    };

    const getSignatureImage = (): Promise<HTMLImageElement | null> => {
        return new Promise((resolve) => {
            let src = '';
            if (activeTab === 'draw' && signaturePad && !signaturePad.isEmpty()) {
                src = signaturePad.toDataURL();
            } else if (activeTab === 'type' && textValue.trim()) {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    ctx.font = `${typeFontSize}px ${fontFamily}`;
                    const metrics = ctx.measureText(textValue);
                    const width = metrics.width + 20;
                    const height = typeFontSize * 1.5;
                    canvas.width = width;
                    canvas.height = height;
                    ctx.font = `${typeFontSize}px ${fontFamily}`;
                    ctx.fillStyle = textColor;
                    ctx.textBaseline = 'middle';
                    ctx.fillText(textValue, 10, height / 2);
                    src = canvas.toDataURL();
                }
            } else if (activeTab === 'image' && imageUrl) {
                src = imageUrl;
            }

            if (!src) {
                resolve(null);
                return;
            }

            const img = new Image();
            img.onload = () => resolve(img);
            img.src = src;
        });
    };

    const updatePreview = async () => {
        const sigImg = await getSignatureImage();

        const config: SignatureConfig = {
            layout: layoutMode,
            fontSize: labelFontSize,
            visualType: activeTab === 'type' ? 'text' : 'image',
            visualContent: '',
            infoLines: labels.filter(l => l.trim() !== '')
        };

        if (activeTab === 'type' && textValue.trim()) {
            config.visualType = 'text';
            config.visualContent = textValue;
        } else if (sigImg) {
            config.visualType = 'image';
            config.visualContent = sigImg.src;
        }

        const generator = new SignatureGenerator();
        const html = generator.generate(config);

        setPreviewUrl(html);
        setPreviewWidth(300); // Default estimations for widget
        setPreviewHeight(150);
    };

    const handleOk = () => {
        if (previewUrl) {
            onOk({
                type: 'html',
                value: previewUrl,
                width: previewWidth,
                height: previewHeight
            });
        } else {
            message.warning('Creation is empty');
        }
    };

    const uploadProps: UploadProps = {
        beforeUpload: (file) => {
            const isImage = file.type.startsWith('image/');
            if (!isImage) message.error('Image only!');
            else {
                const reader = new FileReader();
                reader.onload = (e) => setImageUrl(e.target?.result as string);
                reader.readAsDataURL(file);
            }
            return false;
        },
        showUploadList: false,
    };

    const fontOptions = [
        { value: 'Arial', label: 'Arial' },
        { value: 'cursive', label: 'Cursive' },
        { value: 'Times New Roman', label: 'Times New Roman' },
    ];

    const addLabel = () => {
        setLabels([...labels, '']);
    };

    const updateLabel = (index: number, val: string) => {
        const newLabels = [...labels];
        newLabels[index] = val;
        setLabels(newLabels);
    };

    const removeLabel = (index: number) => {
        const newLabels = labels.filter((_, i) => i !== index);
        setLabels(newLabels);
    };

    const renderDrawTab = () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div ref={containerRef} style={{ border: '1px solid #d9d9d9', borderRadius: 4, height: 200, position: 'relative', backgroundColor: '#fafafa' }}>
                <canvas ref={canvasRef} style={{ width: '100%', height: '100%', cursor: 'crosshair', touchAction: 'none' }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <ColorPicker value={penColor} onChange={(_, hex) => setPenColor(hex)} />
                <Button size="small" icon={<ClearOutlined />} onClick={handleClear}>Clear</Button>
            </div>
        </div>
    );

    const renderTypeTab = () => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input placeholder="Enter your name" value={textValue} onChange={e => setTextValue(e.target.value)} />
            <Space>
                <Select value={fontFamily} onChange={setFontFamily} options={fontOptions} style={{ width: 120 }} />
                <ColorPicker value={textColor} onChange={(_, hex) => setTextColor(hex)} />
            </Space>
        </div>
    );

    const renderImageTab = () => (
        <div style={{ textAlign: 'center' }}>
            <Upload.Dragger {...uploadProps} height={150}>
                <p className="ant-upload-drag-icon"><UploadOutlined /></p>
                <p className="ant-upload-text">Upload Image</p>
            </Upload.Dragger>
            {imageUrl && <img src={imageUrl} alt="preview" style={{ maxWidth: '100%', maxHeight: 100, marginTop: 8 }} />}
        </div>
    );

    return (
        <Modal
            title="Configure Widget"
            open={open}
            onCancel={onCancel}
            onOk={handleOk}
            width={700}
            destroyOnClose
            afterClose={() => { setSignaturePad(null); setLabels(['Signed by: ', `Date: ${new Date().toLocaleDateString()}`]); setPreviewUrl(null); }}
            okText="Create Widget"
        >
            <Row gutter={24}>
                <Col span={12} style={{ borderRight: '1px solid #f0f0f0' }}>
                    <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <div>
                            <Text strong>1. Source</Text>
                            <div style={{ marginTop: 8 }}>
                                <Segmented
                                    block
                                    value={activeTab}
                                    onChange={(v) => setActiveTab(v as any)}
                                    options={[
                                        { label: 'Draw', value: 'draw', icon: <DragOutlined /> },
                                        { label: 'Type', value: 'type', icon: <FontSizeOutlined /> },
                                        { label: 'Image', value: 'image', icon: <UploadOutlined /> }
                                    ]}
                                />
                            </div>
                        </div>

                        <div style={{ minHeight: 220 }}>
                            {activeTab === 'draw' && renderDrawTab()}
                            {activeTab === 'type' && renderTypeTab()}
                            {activeTab === 'image' && renderImageTab()}
                        </div>

                        <div>
                            <Text strong>Layout Mode</Text>
                            <div style={{ marginTop: 8 }}>
                                <Radio.Group value={layoutMode} onChange={e => setLayoutMode(e.target.value)} buttonStyle="solid">
                                    <Radio.Button value="vertical">Vertical</Radio.Button>
                                    <Radio.Button value="horizontal">Horizontal</Radio.Button>
                                </Radio.Group>
                            </div>
                        </div>
                    </Space>
                </Col>

                <Col span={12}>
                    <Space direction="vertical" style={{ width: '100%' }} size="middle">
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Text strong>2. Labels</Text>
                                <Button size="small" type="dashed" icon={<PlusOutlined />} onClick={addLabel}>Add Line</Button>
                            </div>
                            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 150, overflowY: 'auto' }}>
                                {labels.map((label, index) => (
                                    <div key={index} style={{ display: 'flex', gap: 8 }}>
                                        <Input
                                            value={label}
                                            onChange={e => updateLabel(index, e.target.value)}
                                            placeholder="Label text..."
                                        />
                                        <Button
                                            danger
                                            icon={<DeleteOutlined />}
                                            onClick={() => removeLabel(index)}
                                        />
                                    </div>
                                ))}
                                {labels.length === 0 && <Text type="secondary" style={{ fontSize: 12 }}>No labels added.</Text>}
                            </div>
                        </div>

                        <div>
                            <Text strong>Label Font Size: {labelFontSize}</Text>
                            <div style={{ marginTop: 8 }}>
                                <Slider
                                    min={6}
                                    max={12}
                                    step={0.5}
                                    value={labelFontSize}
                                    onChange={setLabelFontSize}
                                />
                            </div>
                        </div>

                        <div>
                            <Text strong>Preview</Text>
                            <div style={{
                                marginTop: 8,
                                border: '1px dashed #d9d9d9',
                                // Transparent checkerboard
                                background: 'url("data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCIgZmlsbD0ibm9uZSI+PHBhdGggZmlsbD0iI2YwZjBmMCIgZD0iTTAgMGgxMHYxMEgwem0xMCAxMGgxMHYxMEgxMHoiLz48L3N2Zz4w")',
                                padding: '12px 30px',
                                width: '70%',
                                margin: '8px auto 0',
                                aspectRatio: '3/2',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'hidden'
                            }}>
                                {previewUrl ? (
                                    <WidgetPreview content={previewUrl} />
                                ) : (
                                    <Text type="secondary">Preview will appear here</Text>
                                )}
                            </div>
                        </div>
                    </Space>
                </Col>
            </Row>
        </Modal>
    );
};
