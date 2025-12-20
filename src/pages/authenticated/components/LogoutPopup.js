/* global $ */
import axios from 'axios';
import useShowSubmitLoader from '../../../hooks/useShowSubmitLoader';
import useSystemURLCon from '../../../hooks/useSystemURLCon';
import ModalTemplate from './ModalTemplate';
import useGetToken from '../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import Thinking from '../../../lottie/BoyThinking.json';
import Lottie from 'lottie-react';

const LogoutPopup = ({ id, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { removeToken, getToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();

    const logoutUser = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setMethod('PROCESSING...');
            const token = getToken('csrf-token');

            await axios.post(`${url}/logout`, {}, {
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

            navigate('/');
            removeToken('csrf-token');
        } catch(error) {
            removeToken('csrf-token');
            navigate('/access-denied');
        } finally {
            setShowLoader(false);
            $(`#logout_user_${id}`).modal('hide');
        }
    }

    const handleClose = () => {
        callbackFunction();
        $(`#logout_user_${id}`).modal('hide');
    }

    return (
        <>
            <SubmitLoadingAnim cls='loader' place='OUT' />

            <ModalTemplate 
                id={`logout_user_${id}`}
                size={'md'}
                body={
                    <>
                        <Lottie 
                            animationData={Thinking} 
                            style={{
                                height: '200px',
                                width: '200px'
                            }}
                            className='m-auto'
                        />

                        <div className='text-center'>Are you sure you want to logout?</div>
                    </>
                }
                footerClassName={'d-flex align-items-center justify-content-center border-top border-light'}
                footer={
                    <>
                        <button className='btn btn-default elevation-1' onClick={() => handleClose()}>
                            <i className='fas fa-times text-danger mr-1'></i> NO
                        </button>

                        <button className='btn btn-danger elevation-1' onClick={() => logoutUser()}>
                            <i className='fas fa-sign-out-alt mr-1'></i> YES
                        </button>
                    </>
                }
            />
        </>
    )
}

export default LogoutPopup;