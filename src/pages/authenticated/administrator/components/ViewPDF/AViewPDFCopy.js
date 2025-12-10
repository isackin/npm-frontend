import { useEffect, useState } from 'react';
import './AViewPDFCopy.css';
import { Document, Page, pdfjs } from 'react-pdf';
import { CircularProgress } from '@mui/material';

const AViewPDFCopy = ({ url }) => {
    const [numPages, setNumPages] = useState();
    const onDocumentLoadSuccess = ({ numPages }) => setNumPages(numPages);
    const handleContext = (e) => e.preventDefault();
    const [isHidden, setIsHidden] = useState(false);
    
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url,
    ).toString();

    useEffect(() => {
        const hideContent = () => setIsHidden(true);

        const showContent = () => {
            if (!document.hidden) {
                setIsHidden(false);
            }
        }

        window.addEventListener('blur', hideContent);
        window.addEventListener('focus', showContent); 
        document.addEventListener('visibilitychange', () => document.hidden ? hideContent() : showContent());
        
        document.addEventListener('copy', () => alert('copied'));

        document.addEventListener('keyup', function(e) {
            if (e.key === 'PrintScreen' || e.key === 44 || e.key === 21) {
                hideContent();
            }
        });
    }, [document, window]);

    return (
        <>
            {
                !isHidden &&
                <Document 
                    onContextMenu={(e) => handleContext(e)} 
                    file={url} 
                    scale={3}
                    loading={<CircularProgress size={20}/>}
                    onLoadSuccess={onDocumentLoadSuccess}
                >
                    <div className="A0001_20020711">
                        {
                            Array.from(Array(numPages), (_, index) => (
                                <Page 
                                    renderMode='canvas'
                                    renderTextLayer={false} 
                                    key={`page_${index + 1}`} 
                                    pageNumber={index + 1} 
                                    renderAnnotationLayer={false}
                                    style={{ marginBottom: '-100px' }}
                                />
                            ))
                        }
                    </div>
                </Document>
            }
        </>
    )
}

export default AViewPDFCopy;