import axios from "axios";
import { useEffect, useState } from "react";
import { useMediaQuery } from "react-responsive";
import { useNavigate } from "react-router-dom";
import useDateFormat from "../../../../../hooks/useDateFormat";
import useGetToken from "../../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";

const ViewPenalty = () => {

    const [loading, setLoading] = useState(true);
    const { formatDateToReadable, countDays } = useDateFormat();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const navigate = useNavigate();
    const { url, urlWithoutToken } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const [data, setData] = useState([]);

    useEffect(() => {
        GetRequests(true);
    }, []);

    const GetRequests = async (isInitialLoad) => {
        try {

            setLoading(isInitialLoad);
            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/invoices/view/penalties`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });

            if (response.status === 200) {
                setData(response.data.data || []);
                console.log("response", response.data.data);

            }

            // if (onCountUpdate && typeof onCountUpdate === 'function') {
            //     onCountUpdate(response.data.data.length);
            // }

        } catch (error) {

            return console.log(error);
            setData([]);


            if (error?.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            }
        } finally {
            setLoading(false);
        }
    }
    const isMobile = useMediaQuery({ maxWidth: 768 });
    return (
        <div>
            hellow woerlddpjasdoihef
        </div>
    )
}

export default ViewPenalty