/* global $ */
import { useEffect, useState } from 'react';
import SkeletonLoader from '../../../components/SkeletonLoader/SkeletonLoader';
import useSystemURLCon from '../../../../../hooks/useSystemURLCon';
import './Carousel.css';
import { Tooltip } from '@mui/material';
import { Link } from 'react-router-dom';

const ADormViewMode = ({ data }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [isFetchingDetails, setIsFetchingDetails] = useState(true);
    const [name, setName] = useState('');
    const [feeType, setFeeType] = useState('');
    const [type, setType] = useState('');
    const [forType, setForType] = useState('');
    const [description, setDescription] = useState('');
    const [cost, setCost] = useState('');
    const [showMore, setShowMore] = useState(false);
    
    useEffect(() => {
        if(data) {
            setName(data.room_name);
            setDescription(data.room_description);
            setCost(data.room_cost);
            setFeeType(data.room_fee_type);
            setType(data.room_type);
            setForType(data.room_for_type);

            setTimeout(() => setIsFetchingDetails(false), 1000);
        }
        return () => {};
    }, [data]);
    
    return (
        <>
            {
                isFetchingDetails
                    ? <SkeletonLoader onViewMode="update" />
                    : <> 
                        <div className='p-4'>
                            <div className='row'>
                                <div className='col-xl-4 px-4 mb-2'>
                                    <div id="carousel" className="carousel slide" data-ride="carousel">
                                        <div className="carousel-inner">
                                            {
                                                data.room_images?.map((item, index) => (
                                                    <div className={`carousel-item ${index === 0 && 'active'}`}>
                                                        <img className="d-block w-100" src={`${urlWithoutToken}/room-images/${item.filename}`} alt={index} />
                                                    </div>
                                                ))
                                            }
                                        </div>
                                        
                                        <a className="carousel-control-prev" href="#carousel" role="button" data-slide="prev">
                                            <Tooltip title="Previous">
                                                <span className="carousel-control-prev-icon" aria-hidden="true"></span>
                                                <span className="sr-only">Previous</span>
                                            </Tooltip>
                                        </a>
                                    
                                        <a className="carousel-control-next" href="#carousel" role="button" data-slide="next">
                                            <Tooltip title="Next">
                                                <span className="carousel-control-next-icon" aria-hidden="true"></span>
                                                <span className="sr-only">Next</span>
                                            </Tooltip>
                                        </a>
                                    </div>
                                </div>

                                <div className='col-xl-8'>
                                    <div className="row border-bottom pb-2">
                                        <div className="col-xl-3 text-bold">Name:</div>
                                        <div className="col-xl-9">{name}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-3 text-bold">Fee Type:</div>
                                        <div className="col-xl-9">{feeType}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-3 text-bold">Type:</div>
                                        <div className="col-xl-9">{type === 'YES' ? 'AIR-CONDITIONED' : 'NOT AIR-CONDITIONED'}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-3 text-bold">For:</div>
                                        <div className="col-xl-9">{forType}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-3 text-bold">Available Room:</div>
                                        <div className="col-xl-9">{data?.rooms_count}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-3 text-bold">Daily Cost:</div>
                                        <div className="col-xl-9">{cost}</div>
                                    </div>

                                    <div className="row pt-2">
                                        <div className="col-xl-3 text-bold">Description:</div>
                                        <div className="col-xl-9">
                                            {  
                                                String(description).length > 500  
                                                    ? <>
                                                        { String(description).substring(0, showMore ? description.length : 497) } 
                                                        <Link to="" onClick={() => setShowMore(!showMore)} className="ml-2 text-primary">
                                                            { showMore ? 'Read less' : ' ... Read more' }
                                                        </Link>
                                                    </> : description
                                            }
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
            }
        </>
    )
}

export default ADormViewMode;