import { useEffect, useState } from "react";
import useGetToken from "../../../../../../../hooks/useGetToken";
import { Link, useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../../../hooks/useSystemURLCon";
import axios from "axios";
import SkeletonLoader from "../../../../../components/SkeletonLoader/SkeletonLoader";
import ACreateOrUpdateBook from "../../components/ACreateOrUpdateBook";
import { Divider, Tooltip } from "@mui/material";

const ABD = ({ book_id, callbackFunction }) => {
    const [viewMode, setViewMode] = useState('view');
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const [book, setBookInfo] = useState([]);
    const [isFetching, setIsFetching] = useState(true);
    const [showMore, setShowMore] = useState(true);

    useEffect(() => {
        GetBookInfo();
        return () => {};
    }, []);

    const GetBookInfo = async () => {
        try {
            setIsFetching(true);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/books/get_book_info/${book_id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBookInfo(response.data.book);
            callbackFunction(response.data.book.pdf_copy === null);
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setIsFetching(false);
        }
    } 

    return (
        <>  
            {
                // !isFetching &&
                <div className="d-flex border-bottom border-light justify-content-end align-items-center mt-1 py-2 px-4">
                    <div>
                        <button onClick={() => setViewMode('view')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'view' ? 'primary elevation-1' : 'default' }`}>
                            <i className="fas fa-eye mr-1"></i> View Mode
                        </button>
                        <button onClick={() => setViewMode('update')} className={`text--fontPos13--xW8hS py-0 btn btn-${ viewMode === 'update' ? 'primary elevation-1' : 'default' } ml-1`}>
                            <i className="fas fa-edit mr-1"></i> Update Mode
                        </button>
                    </div>
                </div>
            }

            <div className="card border-0 shadow-0 elevation-0 rounded-0 bg-white">
                <div className='card-body py-0'>
                    {
                        isFetching 
                            ?  <SkeletonLoader onViewMode="update" />
                            :  viewMode === 'view' 
                                ? <>
                                    <div className='row'>
                                        <div className='col-xl-4 mb-2 text-center'>
                                            <Link target='_blank' to={`${urlWithoutToken}/book-uploaded-files/image/${book.photo}`}>
                                                <img src={`${urlWithoutToken}/book-uploaded-files/image/${book.photo}`} className="img-fluid" alt="" loading='lazy' />
                                            </Link>
                                        </div>
                                        
                                        <div className='col-xl-8 pt-2'>
                                            <div className='col-xl-12'>
                                                <div className="row pb-1">
                                                    <div className="col-xl-3 text-bold">Title:</div>
                                                    <div className="col-xl-9">{book.catalog.title}</div>
                                                </div>

                                                <div className="row pb-1">
                                                    <div className="col-xl-3 text-bold">Type:</div>
                                                    <div className={`col-xl-9 text-${book.pdf_copy ? 'danger' : 'primary'}`}>{book.pdf_copy ? 'EBOOK' : 'PHYSICAL'}</div>
                                                </div>

                                                {
                                                    !book.pdf_copy &&
                                                    <div className="row pb-1">
                                                        <div className="col-xl-3 text-bold">Copies:</div>
                                                        <div className="col-xl-9">{book.copies_count}</div>
                                                    </div>
                                                }

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">Author:</div>
                                                    <div className="col-xl-9">{book.catalog.author}</div>
                                                </div>  

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">Language:</div>
                                                    <div className="col-xl-9">{book.catalog.language}</div>
                                                </div>  

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">ISBN:</div>
                                                    <div className="col-xl-9">{book.catalog.isbn}</div>
                                                </div> 

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">Edition:</div>
                                                    <div className="col-xl-9">{book.catalog.edition}</div>
                                                </div> 

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">Bibliography:</div>
                                                    <div className="col-xl-9">{book.catalog.bibliography}</div>
                                                </div> 

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">Publication Year:</div>
                                                    <div className="col-xl-9">{book.catalog.publication_year}</div>
                                                </div> 

                                                <div className='row pb-1'>
                                                    <div className="col-xl-3 text-bold">Genre:</div>
                                                    <div className="col-xl-9">{book.catalog.genre.name}</div>
                                                </div>   

                                                <div className="row pb-1">
                                                    <div className="col-xl-3 text-bold">Abstract:</div>
                                                    <div className="col-xl-9">
                                                        {  
                                                            String(book.catalog.description).length > 500  
                                                                ? <>
                                                                    { String(book.catalog.description).substring(0, !showMore ? book.catalog.description.length : 497) } 
                                                                    <Link to="" onClick={() => setShowMore(!showMore)} className="ml-2 text-primary">
                                                                        { !showMore ? 'Read less' : ' ... Read more' }
                                                                    </Link>
                                                                </> : book.catalog.description
                                                        }
                                                    </div>
                                                </div>
                                                
                                                {
                                                    (book.related?.length > 0) &&
                                                    <div className='row mt-3'>
                                                        <div className="col-xl-12">
                                                            <div className="card elevation-0 border border-light mb-0">
                                                                <div className="card-header border-bottom border-light bg-light text-bold py-0">
                                                                    <div className="flex">
                                                                        <Tooltip title="Recommended">
                                                                            <img src="/system-images/a6d3d699-d750-44ae-9374-3f5db399757c_removalai_preview.png" height={40} className='mt-2 mr-2' alt="" style={{ 
                                                                                filter: 'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.6))'
                                                                            }} /> 
                                                                        </Tooltip>

                                                                        Recommended for:
                                                                    </div>
                                                                </div>
                                                                <div className="card-body p-0">
                                                                    {
                                                                        book.related?.map((rt, i) => (
                                                                            <>
                                                                                <div key={i} className='p-2 px-3'>{`${i + 1}.  ${rt.training.module.name}`}</div>
                                                                                { i < book.related.length - 1 && <Divider sx={{  opacity: 0.3  }} /> }
                                                                            </>
                                                                        ))
                                                                    }
                                                                </div>
                                                            </div>
                                                            
                                                        </div>
                                                    </div>    
                                                }
                                            </div>
                                        </div>
                                    </div>
                                </> 
                                : <div className='pt-3'>
                                    {
                                        isFetching
                                            ? <SkeletonLoader onViewMode="update" />
                                            : <ACreateOrUpdateBook  
                                                data={book}
                                                id={book_id}
                                                httpMethod="UPDATE"
                                                callbackFunction={() => {
                                                    GetBookInfo();
                                                    setViewMode('view');
                                                }} 
                                            />
                                    }
                                </div>
                    }
                </div>
            </div>
        </>
    )
}

export default ABD;