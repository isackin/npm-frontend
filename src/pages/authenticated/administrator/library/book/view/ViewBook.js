import { useEffect, useState } from 'react'
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import { Chip } from '@mui/material';

const ViewBook = ({ data }) => {
    const { urlWithoutToken } = useSystemURLCon();
    const [isFetchingDetails, setIsFetchingDetails] = useState(true);
    const [image, setImage] = useState('');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('');
    const [stock, setStock] = useState('');
    const [status, setStatus] = useState('');
    const [availableStock, setAvailableStock] = useState('');
    
    useEffect(() => {
        if(data) {
            setCategory(data.category?.name);
            setName(data.name);
            setDescription(data.description);
            setStock(data.stock);
            setStatus(data.status);
            setAvailableStock(data.available_stock);
            setImage(`${urlWithoutToken}/book-images/${data.photo}`);
            setTimeout(() => { setIsFetchingDetails(false); }, 1500);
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
                                <div className='col-xl-5'>
                                    <img src={image} className="img-fluid w-100" alt="" loading='lazy' />
                                </div>

                                <div className='col-xl-7'>
                                    <div className="row border-bottom pb-2">
                                        <div className="col-xl-4 px-3 text-bold">Name:</div>
                                        <div className="col-xl-8">{name}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-4 px-3 text-bold">Stock:</div>
                                        <div className="col-xl-8">{stock}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-4 px-3 text-bold">Available Stock:</div>
                                        <div className="col-xl-8">{availableStock}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-4 px-3 text-bold">Category:</div>
                                        <div className="col-xl-8">{category}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-4 px-3 text-bold">Description:</div>
                                        <div className="col-xl-8">{description}</div>
                                    </div>

                                    <div className="row py-2">
                                        <div className="col-xl-4 px-3 text-bold">Status:</div>
                                        <div className="col-xl-8">
                                            <Chip size="small" className="px-2 elevation-1" label={status} color={status === 'ACTIVE' ? 'primary' : 'error'} />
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

export default ViewBook;