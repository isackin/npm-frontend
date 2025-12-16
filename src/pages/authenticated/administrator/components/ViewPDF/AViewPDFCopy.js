import { useEffect, useState, useRef } from 'react'; // Import useRef
import './AViewPDFCopy.css';
import { Document, Page, pdfjs } from 'react-pdf';
import { CircularProgress, FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';

const AViewPDFCopy = ({ url, timeBomb }) => {
    const [numPages, setNumPages] = useState();
    const [pageNumber, setPageNumber] = useState(1);
    const pageRefs = useRef([]);
    const navigate = useNavigate();

    const onDocumentLoadSuccess = ({ numPages }) => {
        setNumPages(numPages);
        pageRefs.current = pageRefs.current.slice(0, numPages);
    };

    const handleContext = (e) => e.preventDefault();
    const [isHidden, setIsHidden] = useState(false);
    const hideContent = () => setIsHidden(true);
    
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url,
    ).toString();

    const scrollToPage = (page) => {
        if (page > 0 && page <= numPages) {
            const targetIndex = page - 1; 
            const targetRef = pageRefs.current[targetIndex];
            
            if (targetRef) {
                targetRef.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }
        }
    };
    
    useEffect(() => { scrollToPage(pageNumber); }, [pageNumber, numPages]);
    
    useEffect(() => {
        window.addEventListener('blur', hideContent);
        document.addEventListener('visibilitychange', hideContent);
        document.addEventListener('copy', hideContent);
        document.addEventListener('cut', hideContent);
        document.addEventListener('keyup', hideContent);
        document.addEventListener('keydown', hideContent);
        document.addEventListener('mouseleave', hideContent);

        const timeBombChecker = setInterval(() => {
            const check = dayjs().diff(timeBomb, 'day') > 0;
            if(check) {
                navigate('/access-denied');
            }
        }, 5000);

        return () => {
            window.removeEventListener('blur', hideContent);
            document.removeEventListener('visibilitychange', hideContent);
            document.removeEventListener('copy', hideContent);
            document.removeEventListener('cut', hideContent);
            document.removeEventListener('keyup', hideContent);
            document.removeEventListener('keydown', hideContent);
            document.removeEventListener('mouseleave', hideContent);
            clearInterval(() => timeBombChecker);
        };
    }, [url, timeBomb]);

    return (
        <>
            <div className='w-100 bg-white shadow-sm rounded py-2 px-5 mb-2' style={{ position: 'sticky', top: 0, zIndex: 10 }}>
                <div className="row d-flex align-items-center justify-content-center">
                    <div className="col-xl-2 col-md-3">
                        <FormControl margin='dense' size='small' fullWidth variant="outlined">
                            <InputLabel id="page-select-label">Page</InputLabel>
                            <Select
                                labelId="page-select-label"
                                id="page-select"
                                value={pageNumber}
                                label="Page"
                                onChange={(e) => setPageNumber(Number(e.target.value))}
                            >
                                {
                                    numPages && Array.from(Array(numPages).keys()).map((index) => (
                                        <MenuItem key={index} value={index + 1}>{index + 1}</MenuItem>
                                    ))
                                }
                            </Select>
                        </FormControl>
                    </div>
                </div>
            </div>

            {
                !isHidden
                    ? <Document
                        onContextMenu={(e) => handleContext(e)}
                        file={url}
                        scale={1.5}
                        loading={<CircularProgress size={20}/>}
                        onLoadSuccess={onDocumentLoadSuccess}
                    >
                        <div className="A0001_20020711">
                            {
                                numPages && Array.from(Array(numPages), (_, index) => (
                                    <div className="card bg-white mb-4" key={`page_${index + 1}`} ref={el => (pageRefs.current[index] = el)}>
                                        <div className="card-body p-0">
                                            <Page
                                                renderTextLayer={false}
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
                        <button className='btn btn-sm btn-primary elevation-1' onClick={() => {
                            setIsHidden(!isHidden);
                            setTimeout(() => {
                                scrollToPage(pageNumber); 
                            }, 100);
                        }}>
                            Click to Continue
                        </button>
                    </div>
            }
        </>
    )
}

export default AViewPDFCopy;