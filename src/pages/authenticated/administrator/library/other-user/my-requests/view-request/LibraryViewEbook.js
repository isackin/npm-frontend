import PageName from '../../../../../components/PageName';
import { Link, useNavigate, useParams } from 'react-router-dom';
import SkeletonLoader from '../../../../../components/SkeletonLoader/SkeletonLoader';
import BookCard from '../../request-book/components/BookCard';
import { Tooltip } from '@mui/material';
import AViewPDFCopy from '../../../../components/ViewPDF/AViewPDFCopy';
import { useEffect, useState } from 'react';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../../../../hooks/useGetToken';
import axios from 'axios';

const LibraryViewEbook = () => {
    const { getToken, removeToken } = useGetToken();
    const { url } = useSystemURLCon();
    const { trace_number, bookId } = useParams();
    const navigate = useNavigate();
    const [pdfData, setPdfData] = useState(null);
    const [isFetching, setIsFetching] = useState(true);

    const GetBookInfo = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.post(`${url}/admin/books/get_book_info/${bookId}`, {
                'getFileAsBlob' : true,
                'traceNumber' : trace_number
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                responseType: 'arraybuffer'
            });

            if(response.status === 200) {
                console.log(response.data);

                const blob = new Blob([response.data], { type: 'application/pdf' });
                const objectURL = URL.createObjectURL(blob);
                setPdfData(objectURL); 
            }

        } catch (error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setIsFetching(false); 
        }
    }

    useEffect(() => {
        GetBookInfo();

        return () => {
            if (pdfData) {
                URL.revokeObjectURL(pdfData);
            }
        };
    }, [bookId]);

    return (
        <>
            <section className="content">
                <div className="container-fluid">
                    <div className="row d-flex align-items-center justify-content-center">
                        <div className="col-xl-7 m-3">
                            <div className="card rounded elevation-0 bg-transparent">
                                <div className="card-body p-0">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode={'update'} />
                                            : <AViewPDFCopy url={pdfData} />
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}

export default LibraryViewEbook;