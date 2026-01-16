import { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Layout, Grid } from 'antd';
import { PdfSignReact } from '@shznet/pdf-sign-react';
import type { SignatureField, SignatureFieldType } from '@shznet/pdf-sign-control';
import './App.css';
import { TopBar } from './components/TopBar';
import { LeftSidebar } from './components/LeftSidebar';
import { RightSidebar } from './components/RightSidebar';



function App() {
  const controlRef = useRef<any>(null);

  // State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1);
  const [fields, setFields] = useState<SignatureField[]>([]);
  const [viewMode, setViewMode] = useState<'single' | 'scroll'>('scroll');

  const pdfLoaderOptions = useMemo(() => ({
    workerSrc: 'https://unpkg.com/pdfjs-dist@5.4.530/build/pdf.worker.min.mjs',
    cMapUrl: 'https://unpkg.com/pdfjs-dist@5.4.530/cmaps/',
    cMapPacked: true
  }), []);

  const handlePdfLoaded = useCallback(() => {
    console.log('PDF Loaded!');
  }, []);
  // Thay đổi trang
  const handlePageChange = useCallback((page: number, total: number) => {
    console.log('handlePageChange 1',{
      page,
      total
    });
    setCurrentPage(page);
    setTotalPages(total);
  }, []);

  // Thay đổi zoom page
  const handleScaleChange = useCallback((newScale: number) => {
    console.log('handleScaleChange 2',{
      newScale
    });
    setScale(newScale);
  }, []);

  // Fix: Use any[] to avoid strict type mismatch if the library returns slightly different objects
  const handleFieldsChange = useCallback((newFields: any[]) => {
    console.log('handleFieldsChange: 3', newFields);
    setFields([...newFields] as SignatureField[]);
  }, []);

  const handleFieldAdd = useCallback((field: SignatureField) => {
    console.log('Field Added 4:', field);
    setFields(prev => [...prev, field]);
  }, []);

  const handleFieldRemove = useCallback((data: { fieldId: string }) => {
    console.log('Field Removed 5:', data);
    setFields(prev => prev.filter(f => f.id !== data.fieldId));
  }, []);

  const handleFieldUpdate = useCallback((data: { fieldId: string; updates: Partial<SignatureField> }) => {
    console.log('Field Updated 6:', data);
    setFields(prev => prev.map(f => {
      if (f.id === data.fieldId) {
        return { ...f, ...data.updates };
      }
      return f;
    }));
  }, []);

  // Actions
  const handleZoomIn = () => {
    console.log('handleZoomIn 7');
    setScale(prevScale => Math.min(prevScale + 0.1, 3));
  };

  const handleZoomOut = () => { 
    console.log('handleZoomOut 8');
    setScale(prevScale => Math.max(prevScale - 0.1, 0.5));
  };

  const handlePrevPage = () => {
    console.log('handlePrevPage 9');
    if (currentPage > 1) {
      controlRef.current?.goToPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    console.log('handleNextPage 10');
    if (currentPage < totalPages) {
      controlRef.current?.goToPage(currentPage + 1);
    }
  };

  const handleAddSignature = async (
    type: 'text' | 'widget' | 'image',
    options: { movable: boolean; deletable: boolean; resizable: boolean },
    data?: { text?: string; imageUrl?: string; width?: number; height?: number }
  ) => {
    console.log('Adding signature 11:', { type, options, data });

    if (!controlRef.current) {
      console.error('Control ref is not available');
      return;
    }

    try {
      // Get current page and dimensions
      const page = currentPage;
      const pageDimensions = await controlRef.current.getPageDimensions?.(page);
     
      // Signature field size - use from data or defaults
      const fieldWidth = data?.width || 120;
      const fieldHeight = data?.height || 80;

      let x = 0;
      let y = 0;
      console.log('Adding signature 11 info ===1', { page, pageDimensions,fieldWidth,fieldHeight,x,y });
      if (pageDimensions) {
        console.log('Page dimensions:', pageDimensions);
        // Calculate center position
        x = (pageDimensions.width - fieldWidth) / 2;
        y = (pageDimensions.height - fieldHeight) / 2;
      } else {
        console.warn('Could not get page dimensions, using position (0, 0)');
      }
      console.log('Adding signature 11 info ===2', { page, pageDimensions,fieldWidth,fieldHeight,x,y });

      // Create field object
      const field: SignatureField = {
        id: Date.now().toString(),
        pageNumber: page,
        rect: {
          x,
          y,
          width: fieldWidth,
          height: fieldHeight
        },
        // Map 'widget' to 'html' (or 'signature') as per interface
        type: type === 'widget' ? 'html' : (type as SignatureFieldType),
        content: type === 'text' ? (data?.text || '') :
          (type === 'widget' ?
            `<iframe srcdoc='${(data?.imageUrl || '').replace(/'/g, "&apos;")}' style="width:100%;height:100%;border:none;background:transparent;overflow:hidden;pointer-events:none;"></iframe>`
            : (data?.imageUrl || '')),
        draggable: options.movable,
        deletable: options.deletable,
        resizable: options.resizable,
        metadata: {
          name: type === 'text' && data?.text ? data.text : `${type}-field-${Date.now()}`
        }
      };

      console.log('Adding field:', field);

      // Add field using the standard method from the updated library1
      controlRef.current.addField(field);
    } catch (error) {
      console.error('Error adding signature:', error);
    }
  };

  // Layout State
  const { useBreakpoint } = Grid;
  const screens = useBreakpoint();
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(true);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);

  // Collapse sidebars on mobile automatically when screen size changes
  useEffect(() => {
    // If screen is smaller than md (768px), collapse sidebars by default
    const isMobile = !screens.md;
    if (isMobile) {
      setLeftSidebarOpen(false);
      setRightSidebarOpen(false);
    } else {
      setLeftSidebarOpen(true);
      setRightSidebarOpen(true);
    }
  }, [screens.md]);

  // Handlers
  const toggleLeftSidebar = () => setLeftSidebarOpen(!leftSidebarOpen);
  const toggleRightSidebar = () => setRightSidebarOpen(!rightSidebarOpen);

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      <TopBar
        currentPage={currentPage}
        totalPages={totalPages}
        scale={scale}
        onPrevPage={handlePrevPage}
        onNextPage={handleNextPage}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        leftSidebarOpen={leftSidebarOpen}
        rightSidebarOpen={rightSidebarOpen}
        onToggleLeftSidebar={toggleLeftSidebar}
        onToggleRightSidebar={toggleRightSidebar}
      />

      <Layout style={{ flex: 1, overflow: 'hidden' }}>
        <LeftSidebar
          onAddSignature={handleAddSignature}
          collapsed={!leftSidebarOpen}
        />

        <Layout.Content style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
          <main className="pdf-container" style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            <PdfSignReact
              ref={controlRef}
              src="https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf"
              viewMode={viewMode}
              zoomable={true}
              pdfLoaderOptions={pdfLoaderOptions}
              onLoad={handlePdfLoaded}
              onPageChange={handlePageChange}
              onScaleChange={handleScaleChange}
              onFieldsChange={handleFieldsChange}
              onFieldAdd={handleFieldAdd}
              onFieldRemove={handleFieldRemove}
              onFieldUpdate={handleFieldUpdate}
              scale={scale}
            />
          </main>
        </Layout.Content>

        <RightSidebar fields={fields} collapsed={!rightSidebarOpen} />
      </Layout>
    </Layout>
  );
}

export default App;
