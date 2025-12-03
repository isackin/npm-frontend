import { LinearProgress } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import './css/loading.css';

const useShowSubmitLoader = () => {
    const [method, setMethod] = useState('');
    const [showLoader, setShowLoader] = useState(false);
    const [progress, setProgress] = useState(0);
    const [buffer, setBuffer] = useState(10);
    const progressRef = useRef(() => {});

    useEffect(() => {
        progressRef.current = () => {
            if (progress > 100) {
                setProgress(0);
                setBuffer(10);
            } else {
                const diff = Math.random() * 10;
                const diff2 = Math.random() * 10;
                setProgress((prev) => Math.min(prev + diff, 100));
                setBuffer((prev) => Math.min(prev + diff + diff2, 100));
            }
        };
    }, [progress]);

    useEffect(() => {
        if (!showLoader) return;

        const tick = () => progressRef.current(); 
        const delay = Math.max(10, 500 - (progress * 5));
        const timer = setTimeout(tick, delay);
        return () => clearTimeout(timer);
    }, [showLoader, progress]);

    const SubmitLoadingAnim = ({ cls, place = 'IN' }) => {
        return <>
            { showLoader && (
                <div className={cls}>
                    {
                        cls === 'loader2'
                            ? <img src="/system-images/am-spinner-1.gif" alt="" height="100"/>
                            : <div className='bg-white rounded-lg text-center py-4 px-4' style={{ width: '350px' }}>
                                <div className={`text-bold ${place !== 'IN' && 'small'} mb-3`}>{ method }</div>
                                <LinearProgress 
                                    variant="buffer" 
                                    value={progress}  
                                    valueBuffer={buffer}
                                />
                            </div>
                    }
                </div>
            )}
        </>
    }

    return { showLoader, setShowLoader, setProgress, SubmitLoadingAnim, setMethod };
}

export default useShowSubmitLoader;