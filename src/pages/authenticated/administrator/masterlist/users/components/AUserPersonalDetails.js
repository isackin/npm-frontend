import { useEffect, useState } from 'react';
import { Chip } from '@mui/material';
import SkeletonLoader from '../../../../components/SkeletonLoader/SkeletonLoader';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useDateFormat from '../../../../../../hooks/useDateFormat';

const AUserPersonalDetails = ({ data }) => {
    const { formatDateToReadable } = useDateFormat();
    const { urlWithoutToken } = useSystemURLCon();
    const [isFetchingDetails, setIsFetchingDetails] = useState(true);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [birthdate, setBirthdate] = useState('');
    const [role, setRole] = useState('');
    const [profilePicture, setProfilePicture] = useState('');
    
    useEffect(() => {
        if(data) {
            setName(`${data.fname} ${data.mname ?? ''} ${data.lname ?? ''} ${data.suffix ?? ''}`);
            setEmail(data.email);
            setBirthdate(data.birthdate);
            setRole(data.role);
            setProfilePicture(`${urlWithoutToken}/user_images/${data.profile_picture}`);

            setTimeout(() => {
                setIsFetchingDetails(false);
            }, 1200);
        }
        return () => {};
    }, [data, isFetchingDetails]);
    
    return (
        <>
            {
                isFetchingDetails
                    ? <SkeletonLoader onViewMode="update" />
                    : <> 
                        <div className='p-4'>
                            <div className='row'>
                                <div className='col-xl-5'>
                                    <img src={profilePicture} className={`img-fluid w-100`} alt="" loading='lazy' />
                                </div>

                                <div className='col-xl-7'>
                                    <div className="row border-bottom pb-2">
                                        <div className="col-xl-4 px-3 text-bold">Name:</div>
                                        <div className="col-xl-8">{name}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-4 px-3 text-bold">Email:</div>
                                        <div className="col-xl-8">{email}</div>
                                    </div>

                                    <div className="row border-bottom py-2">
                                        <div className="col-xl-4 px-3 text-bold">Birthday:</div>
                                        <div className="col-xl-8">{formatDateToReadable(birthdate)}</div>
                                    </div>

                                    <div className="row py-2">
                                        <div className="col-xl-4 px-3 text-bold">Role:</div>
                                        <div className="col-xl-8">
                                            <Chip size="small" className="px-2 elevation-1" label={role} color={role === 'TRAINEE' ? 'primary' : 'error'} />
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

export default AUserPersonalDetails;