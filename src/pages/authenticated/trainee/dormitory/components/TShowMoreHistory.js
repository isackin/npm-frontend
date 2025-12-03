/* global $ */
import useDateFormat from "../../../../../hooks/useDateFormat";
import { Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineContent, TimelineDot } from '@mui/lab';
import { timelineItemClasses } from '@mui/lab/TimelineItem';
import axios from "axios";
import { useEffect, useState } from "react";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import { useNavigate } from "react-router-dom";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../../hooks/useGetToken";
import ModalTemplate from "../../../components/ModalTemplate";

const TShowMoreHistory = ({ id, isModalOpen, callbackFunction }) => {
    const { formatDateToReadable } = useDateFormat();
    const [histories, setHistories] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();

    const handleClose = () => {
        $(`#show_more_history_${id}`).modal('hide');
        callbackFunction(false);
        setLoading(false);
        setHistories([]);
    }

    useEffect(() => {
        if(isModalOpen){
            GetDormitoryHistories(true);
        }
    }, [isModalOpen]);
    
    const GetDormitoryHistories = async (isInitialLoad) => {
        try {
            setLoading(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/dormitories/applied_dormitories/view/getAllHistories/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            
            if(response.status === 200) {
                setHistories(response.data.histories);
            } 
        } catch (error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }
    
    return (
        <>
            <ModalTemplate 
                id={`show_more_history_${id}`}
                header={<div className="modal-title text-bold">Dormitory History</div>}
                size={'md'}
                body={
                    <>
                        {
                            loading
                                ? <SkeletonLoader onViewMode="update" />
                                : <Timeline sx={{[`& .${timelineItemClasses.root}:before`]: {
                                    flex: 0, 
                                    padding: 0, 
                                    fontSize: '12px'
                                }}}>
                                    {
                                        histories.map((history, index) => (
                                            <TimelineItem key={index} sx={{ minHeight: 'auto' }}>
                                                <TimelineSeparator>
                                                    <TimelineDot color={index === 0 ? 'primary' : 'grey'} sx={{ margin: 0, marginTop: '4px', padding: 0.5 }} />
                                                    <TimelineConnector sx={{ margin: 0, backgroundColor: index === 0 ? 'darkblue' : 'rgba(0, 0, 0, 0.3)' }} />
                                                </TimelineSeparator>

                                                <TimelineContent sx={{ margin: 0, paddingTop: 0 }}>
                                                    <div className={`text-${ index === 0 ? 'bold' : 'normal text-muted' }`} style={{ fontSize: '13px' }}>
                                                        { formatDateToReadable(history.created_at, true) }
                                                    </div>
                                                    <div className={index !== 0 && 'text-muted'} style={{ fontSize: '13px' }}>{ history.history_reason }</div>
                                                </TimelineContent>
                                            </TimelineItem>
                                        ))
                                    }
                                </Timeline>
                        }
                    </>
                }
                footer={
                    <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                        <i className='fas fa-times text-danger mr-1'></i> Close
                    </button>
                }
            />
        </>
    )
}

export default TShowMoreHistory;