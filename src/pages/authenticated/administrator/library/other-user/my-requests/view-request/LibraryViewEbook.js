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
    const { url, urlWithoutToken } = useSystemURLCon();
    const { trace_number, bookId } = useParams();
    const navigate = useNavigate();
    const [book, setBookInfo] = useState([]);
    const [isFetching, setIsFetching] = useState(true);

    const GetBookInfo = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_book_info/${bookId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if(response.status === 200) {
                console.log(response.data.book);
                setBookInfo(response.data.book);
            }
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    }

    useEffect(() => {
        GetBookInfo();
    }, [bookId]);

    return (
        <>
            <PageName pageName={[
                {
                    'name' : 'Library',
                    'last' : false
                },
                {
                    'name' : 'My Requests',
                    'last' : false,
                    'address': '/welcome/admin/library/my-requests/'
                },
                {
                    'name' : 'View',
                    'last' : false
                },
                {
                    'name' : `Trace# ${trace_number}`,
                    'false' : true,
                    'address': `/welcome/admin/library/my-requests/view/${trace_number}`
                },
                {
                    'name' : 'View E-Book',
                    'last' : false
                }
            ]} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border-0 shadow-none">
                                <div className="card-body">
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode={'update'} />
                                            : <div className="row">
                                                <div className="col-xl-6"></div>
                                                <div className="col-xl-6">
                                                    <AViewPDFCopy 
                                                        url={`${urlWithoutToken}/book-uploaded-files/pdf/${book.pdf_copy}`} 
                                                    />
                                                </div>
                                            </div>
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