import { useEffect, useState } from 'react';
import './AViewPDFCopy.css';
import { Document, Page, pdfjs } from 'react-pdf';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';

const AViewPDFCopy = ({ url }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [numPages, setNumPages] = useState();
    const onDocumentLoadSuccess = ({ numPages }) => setNumPages(numPages);
    const handleContext = (e) => e.preventDefault();

    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url,
    ).toString();

    useEffect(() => {
        if (window.print) {
            window.print = function() {
                console.log('Printing has been disabled.');
            };
        }
    }, []);

    return (
        <>
            <Document 
                onContextMenu={(e) => handleContext(e)} 
                file={url} 
                scale={3}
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
        </>
    )
}

export default AViewPDFCopy;