/* global $ */
import { useState } from 'react';
import useSystemURLCon from '../../../../../../../hooks/useSystemURLCon';
import ModalTemplate from '../../../../../components/ModalTemplate';
import { Link } from 'react-router-dom';

const AModalViewBook = ({ data, id, modalTitle, callbackFunction }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [showMore, setShowMore] = useState(true);

    const handleClose = () => {
        callbackFunction(false);
        setShowMore(true);
        $(`#book_info_${id}`).modal('hide');
    }

    return (
        <>
            <ModalTemplate 
                id={`book_info_${id}`}
                size={'lg'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'px-4 pt-3 bg-light'}
                body={
                    <div className='row'>
                        <div className='col-xl-4 mb-2'>
                            <div className="segment">
                                <div className={`ribbonContainer mt-2`}>
                                    <div className="d-flex align-items-center justify-content-between">
                                        <div>
                                            <span className={`ribbon bg-${data?.pdf_copy ? 'danger' : 'primary'} px-3 py-1 rounded-right`}>
                                                { data?.pdf_copy ? 'EBOOK' : 'PHYSICAL' }
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className='dormImage'>
                                    <Link target='_blank' to={`${urlWithoutToken}/book-uploaded-files/image/${data.photo}`}>
                                        <img src={`${urlWithoutToken}/book-uploaded-files/image/${data.photo}`} className="img-fluid" style={{  boxShadow: '2px 2px 1px rgba(0, 0, 0, 0.05)' }} alt="" loading='lazy' />
                                    </Link>
                                </div>
                            </div>
                        </div>
                        
                        <div className='col-xl-8'>
                            <div className='col-xl-12'>
                                <div className="row pb-1">
                                    <div className="col-xl-3 text-bold">Title:</div>
                                    <div className="col-xl-9">{data.catalog.title}</div>
                                </div>

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">Author:</div>
                                    <div className="col-xl-9">{data.catalog.author}</div>
                                </div>  

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">Language:</div>
                                    <div className="col-xl-9">{data.catalog.language}</div>
                                </div>  

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">ISBN:</div>
                                    <div className="col-xl-9">{data.catalog.isbn}</div>
                                </div> 

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">Edition:</div>
                                    <div className="col-xl-9">{data.catalog.edition}</div>
                                </div> 

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">Bibliography:</div>
                                    <div className="col-xl-9">{data.catalog.bibliography}</div>
                                </div> 

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">Publication Year:</div>
                                    <div className="col-xl-9">{data.catalog.publication_year}</div>
                                </div> 

                                <div className='row pb-1'>
                                    <div className="col-xl-3 text-bold">Genre:</div>
                                    <div className="col-xl-9">{data.catalog.genre.name}</div>
                                </div>     

                                <div className="row">
                                    <div className="col-xl-3 text-bold">Description:</div>
                                    <div className="col-xl-9">
                                        {  
                                            String(data.catalog.description).length > 300  
                                                ? <>
                                                    { String(data.catalog.description).substring(0, !showMore ? data.catalog.description.length : 297) } 
                                                    <Link to="" onClick={() => setShowMore(!showMore)} className="ml-2 text-primary">
                                                        { !showMore ? 'Read less' : ' ... Read more' }
                                                    </Link>
                                                </> : data.catalog.description
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                }
                footer={
                    <button type='button' className='btn btn-default elevation-1 mr-2' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-2'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default AModalViewBook;