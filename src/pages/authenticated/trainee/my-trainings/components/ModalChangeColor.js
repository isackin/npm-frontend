/* global $ */
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../../hooks/useShowToaster";
import { useEffect, useState } from "react";
import { HexColorPicker } from "react-colorful";
import axios from "axios";
import ModalTemplate from "../../../components/ModalTemplate";

const ModalChangeColor = ({ id, data, modalTitle, callbackFunction }) => {
    const { url } = useSystemURLCon();
    const navigate = useNavigate();
    const { getToken, removeToken } = useGetToken();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const [bgColor, setBgColor] = useState('');

    useEffect(() => {
        setBgColor(data);
    }, []);

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setToastId(`change_bgcolor_toast_${id}`);
            setMethod('UPDATING');

            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('bgColor', bgColor);
            formData.append('documentId', id);

            const response = await axios.post(`${url}/enrollment/change_card_color`, formData, {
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
            $(`#change_bgcolor_${id}`).modal('hide');
            setShowLoader(false);
        }
    }
    
    return (
        <>
            <Toast callbackFunction={() => callbackFunction(false)} />
            <SubmitLoadingAnim cls='loader' />

            <ModalTemplate 
                id={`change_bgcolor_${id}`}
                bodyClassName={'d-flex align-items-center justify-content-center'}
                body={<HexColorPicker color={bgColor} onChange={setBgColor} />}
                footer={
                    <>
                        <button type='button' className='btn btn-default mr-1' data-dismiss="modal">
                            <i className='fas fa-times mr-1 text-danger'></i> Close
                        </button>

                        <button type="button" disabled={!bgColor} onClick={() => ProcessModalFunc()} className={`btn btn-primary elevation-1`}>
                            Save Changes
                        </button>
                    </>
                }
            />
        </>
    )
}

export default ModalChangeColor;