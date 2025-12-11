import { useEffect, useState } from 'react';
import './AViewPDFCopy.css';
import { Document, Page, pdfjs } from 'react-pdf';
import { CircularProgress } from '@mui/material';

const AViewPDFCopy = ({ url }) => {
    const [numPages, setNumPages] = useState();
    const onDocumentLoadSuccess = ({ numPages }) => setNumPages(numPages);
    const handleContext = (e) => e.preventDefault();
    const [isHidden, setIsHidden] = useState(false);
    const hideContent = () => setIsHidden(true);
    
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url,
    ).toString();

    useEffect(() => {
        window.addEventListener('blur', hideContent);
        document.addEventListener('visibilitychange', hideContent);
        document.addEventListener('copy', hideContent);
        document.addEventListener('cut', hideContent);
        document.addEventListener('keyup', () => hideContent());
        document.addEventListener('keydown', () => hideContent());
        document.addEventListener('mouseleave', hideContent);

        return () => {
            window.removeEventListener('blur', hideContent);
            document.removeEventListener('visibilitychange', hideContent);
            document.removeEventListener('copy', hideContent);
            document.removeEventListener('cut', hideContent);
            document.removeEventListener('keyup', () => hideContent());
            document.removeEventListener('keydown', () => hideContent());
            document.removeEventListener('mouseleave', hideContent);
        };
    }, [url]);

    return (
        <>
            {
                !isHidden 
                    ? <Document 
                        onContextMenu={(e) => handleContext(e)} 
                        file={url} 
                        scale={3}
                        loading={<CircularProgress size={20}/>}
                        onLoadSuccess={onDocumentLoadSuccess}
                    >
                        <div className="A0001_20020711">
                            {
                                Array.from(Array(numPages), (_, index) => (
                                    <div className="card bg-white">
                                        <div className="card-body p-0">
                                            <Page 
                                                renderTextLayer={false} 
                                                key={`page_${index + 1}`} 
                                                pageNumber={index + 1} 
                                                renderAnnotationLayer={false}
                                            />
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </Document> 
                    : <div className='text-center p-3'>
                        <p className='text-danger text-bold mb-3'>Security Violation Detected</p>
                        <button className='btn btn-sm btn-primary elevation-1' onClick={() => setIsHidden(!isHidden)}>
                            Click to Continue
                        </button>
                    </div>
            }
        </>
    )
}

export default AViewPDFCopy;