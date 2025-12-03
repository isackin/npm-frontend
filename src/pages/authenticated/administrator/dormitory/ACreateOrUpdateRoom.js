import { FormControl, InputLabel, MenuItem, OutlinedInput, Select, TextField, Tooltip } from '@mui/material';
import axios from 'axios';
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import useGetToken from '../../../../hooks/useGetToken';
import useShowSubmitLoader from '../../../../hooks/useShowSubmitLoader';
import useShowToaster from '../../../../hooks/useShowToaster';
import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import usePhotoToBase64 from '../../../../hooks/usePhotoToBase64';
import './style.css';
import './room/Carousel.css';

const ACreateOrUpdateRoom = ({ data, httpMethod, id, callbackFunction }) => {
    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetchingDetails, setIsFetchingDetails] = useState(true);
    const { removeToken, getToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { GenerateBase64 } = usePhotoToBase64();

    const [name, setName] = useState('');
    const [cost, setCost] = useState('');
    const [slot, setSlot] = useState('');
    const [roomCount, setRoomCount] = useState('');
    const [roomType, setRoomType] = useState('');
    const [feeType, setFeeType] = useState('');
    const [forType, setForType] = useState('');
    const [description, setDescription] = useState('');
    const [dataImages, setDataImages] = useState([]);
    const [images, setImages] = useState([]);
    const fileRef = useRef();

    useEffect(() => {
        setSlot(2);

        if(data) {
            setName(data.room_name);
            setCost(data.room_cost);
            setFeeType(data.room_fee_type);
            setRoomType(data.room_type);
            setForType(data.room_for_type);
            setDescription(data.room_description);

            data.room_images?.forEach((image) => setDataImages(img => [...img, {
                image : image.filename,
                id : image.id
            }]));
        }

        setIsFetchingDetails(false);
        return () => {};
    }, [data]);

    const FormSubmit = async (e) => {
        e.preventDefault();

        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('room_name', name);
            formData.append('room_cost', cost);
            formData.append('room_fee_type', feeType);
            formData.append('room_type', roomType);
            formData.append('room_for_type', forType);

            if(httpMethod !== "POST") {
                formData.append('room_slot', slot);
                formData.append('room_count', roomCount);
                if(id > 0) formData.append('documentId', id);
            }

            formData.append('room_description', description);
            images.forEach((img, _) => formData.append('room_image[]', img));
            dataImages.forEach((img, _) => formData.append('data_room_image[]', img.id));
            formData.append('httpMethod', httpMethod);

            const response = await axios.post(`${url}/admin/dormitory/create_or_update_dormitory`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
        }
    }

    const CardImage = (index, callbackFunction, file) => {
        return (
            <div key={index} className='col-xl-3 mb-2 tableRow' style={{ animationDelay: `0.${index}s` }}>
                <div className='card elevation-0 border-0'>
                    <div className='card-body p-0'>
                        <div className='dormImage rounded'>
                            <img src={file} width="100" alt={index} />
                            
                            <div className="middle">
                                <Tooltip title="Remove">
                                    <Link to="#" className='bg-danger elevation-2 py-1 px-2' onClick={callbackFunction} style={{ 
                                        borderRadius: '100%'
                                    }}>
                                        <i className='fas fa-times'></i>
                                    </Link>
                                </Tooltip>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
            <SubmitLoadingAnim cls="loader" />
            <Toast callbackFunction={callbackFunction} />

            {
                isFetchingDetails
                    ? <SkeletonLoader onViewMode="update" />
                    : <form onSubmit={FormSubmit}>
                        <div className='row'>
                            <div className='col-xl-4'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel htmlFor="name">Name <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        id="name"
                                        type="text"
                                        label="Name"
                                    />
                                </FormControl>
                            </div>

                            <div className='col-xl-4'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-for">Dorm Fee Type <span className='text-danger'>*</span></InputLabel>
                                    <Select
                                        required
                                        labelId="demo-simple-for"
                                        id="demo-simple-select"
                                        value={feeType}
                                        label="Dorm Fee Type"
                                        onChange={(e) => setFeeType(e.target.value)}
                                    >
                                        <MenuItem value="">-- NOT APPLICABLE --</MenuItem>
                                        <MenuItem value="OFFICERS">OFFICERS</MenuItem>
                                        <MenuItem value="RATINGS">RATINGS</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>

                            <div className='col-xl-4'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-for">Type <span className='text-danger'>*</span></InputLabel>
                                    <Select
                                        labelId="demo-simple-for"
                                        id="demo-simple-select"
                                        value={roomType}
                                        label="Type"
                                        required
                                        onChange={(e) => setRoomType(e.target.value)}
                                    >
                                        <MenuItem value="TRAINEES ENROLLED AIR-CONDITIONED">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2 text-primary'>air</span>TRAINEES ENROLLED AIR-CONDITIONED
                                            </div>
                                        </MenuItem>
                                        <MenuItem value="TRAINEES ENROLLED NON-AIRCON">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2 text-danger'>mode_fan_off</span>TRAINEES ENROLLED NON-AIRCON
                                            </div>
                                        </MenuItem>

                                        <MenuItem value="GUESTS AIR-CONDITIONED">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2 text-primary'>air</span>GUESTS AIR-CONDITIONED
                                            </div>
                                        </MenuItem>
                                        <MenuItem value="GUESTS NON-AIRCON">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2 text-danger'>mode_fan_off</span>GUESTS NON-AIRCON
                                            </div>
                                        </MenuItem>
                                    </Select>
                                </FormControl>
                            </div>

                            <div className='col-xl-4'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel htmlFor="cost">Daily Cost <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required
                                        value={cost}
                                        onChange={(e) => setCost(e.target.value)}
                                        id="cost"
                                        type="number"
                                        label="Daily Cost"
                                    />
                                </FormControl>
                            </div>

                            <div className='col-xl-4'>
                                <FormControl fullWidth margin='dense' variant="outlined">
                                    <InputLabel id="demo-simple-for">For <span className='text-danger'>*</span></InputLabel>
                                    <Select
                                        labelId="demo-simple-for"
                                        id="demo-simple-select"
                                        value={forType}
                                        label="For"
                                        required
                                        onChange={(e) => setForType(e.target.value)}
                                    >
                                        <MenuItem value="MALE">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2 text-primary'>male</span>MALE
                                            </div>
                                        </MenuItem>
                                        <MenuItem value="FEMALE">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2 text-danger'>female</span>FEMALE
                                            </div>
                                        </MenuItem>
                                        <MenuItem value="COUPLE">
                                            <div className='d-flex align-items-center'>
                                                <span className='material-icons-outlined mr-2'>group</span> COUPLE
                                            </div>
                                        </MenuItem>
                                    </Select>
                                </FormControl>
                            </div>
                            
                            {
                                httpMethod === "POST" && 
                                <>
                                    <div className='col-xl-2'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor="slot">Slot <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={slot}
                                                readOnly
                                                onChange={(e) => setSlot(e.target.value)}
                                                id="slot"
                                                type="number"
                                                label="Slot"
                                            />
                                        </FormControl>
                                    </div>

                                    <div className='col-xl-2'>
                                        <FormControl fullWidth margin='dense' variant="outlined">
                                            <InputLabel htmlFor="slot">Room Count <span className='text-danger'>*</span></InputLabel>
                                            <OutlinedInput
                                                required
                                                value={roomCount}
                                                onChange={(e) => setRoomCount(e.target.value)}
                                                id="slot"
                                                type="number"
                                                label="Room Count"
                                            />
                                        </FormControl>
                                    </div>
                                </>
                            }            

                            <div className='col-xl-12'>
                                <TextField
                                    margin='dense'
                                    fullWidth
                                    id="outlined-multiline-static-header-1"
                                    label={<><span>Description <span className='text-danger'>*</span></span></>}
                                    multiline
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={5}
                                />
                            </div>

                            <div className='col-xl-12 mt-2'>
                                <input type='file' ref={fileRef} onChange={async (e) => await GenerateBase64(e.target.files[0]).then((base64) => setImages(i => [...i, base64]))} className='sr-only' accept='image/*' />

                                {
                                    images.length > 0 || dataImages.length > 0 
                                        ? <>
                                            <div className='d-flex align-items-center mt-2 justify-content-between'>
                                                <span className='text-bold'>Room Images</span>

                                                <Link to="#" onClick={() => fileRef.current.click()} className="text-bold">
                                                    <i className='fas fa-plus mr-2'></i>Add Image
                                                </Link>
                                            </div>

                                            <div className='row mt-3'>
                                                {
                                                    dataImages?.map((img, index) => (
                                                        CardImage(index, () => setDataImages(dataImages.filter((_, i) => i !== index)), `${urlWithoutToken}/room-images/${img.image}`)
                                                    ))
                                                }

                                                {
                                                    images.map((img, index) => (
                                                        CardImage(index, () => setImages(images.filter((_, i) => i !== index)), img)
                                                    ))
                                                }
                                            </div>
                                        </> : <div className='alert alert-light text-center mb-0'>
                                            <span className='material-icons-outlined' style={{ fontSize: '50px' }}>image</span><br/>
                                            Click <Link to="#" onClick={() => fileRef.current.click()} className="text-bold text-dark">here</Link> to add image.
                                        </div>
                                }
                            </div>
                        </div>

                        <button type="submit" disabled={
                            !name ||
                            !cost ||
                            !roomType ||
                            (roomType.includes("TRAINEES") && !forType) ||
                            !description ||
                            (httpMethod === "POST" && (images.length <= 0 || !slot || !roomCount))
                        } className={`btn mt-3 btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                            <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                        </button>
                    </form> 
            }
        </>
    )
}

export default ACreateOrUpdateRoom;