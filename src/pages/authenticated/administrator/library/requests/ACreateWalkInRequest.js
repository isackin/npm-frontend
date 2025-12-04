import dayjs from "dayjs";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import NMPDataTable from "../../../components/NMPDataTable/NMPDataTable";
import NoDataFound from "../../../components/NoDataFound";
import { Autocomplete, Box, Chip, FormControl, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import axios from "axios";
import useSystemURLCon from "../../../../../hooks/useSystemURLCon";
import { useNavigate } from "react-router-dom";
import useGetToken from "../../../../../hooks/useGetToken";
import TraineeInfo from "../../components/TraineeInfo";
import AViewBorrower from "./view-request/AViewBorrower";

const ACreateWalkInRequest = () => {
    const { getToken, removeToken } = useGetToken();
    const [borrower, setBorrower] = useState(null);
    const [fromDate, setFromDate] = useState(null);
    const [toDate, setToDate] = useState(null);
    const [borrowers, setBorrowers] = useState([]);
    const { url, urlWithoutToken } = useSystemURLCon();
    const [isFetching, setIsFetching] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        GetUsers(true);
        return () => {};
    }, []);

    const GetUsers = async (isInitialLoad) => {
        try {
            setIsFetching(isInitialLoad);

            const token = getToken('csrf-token');
            const response = await axios.get(`${url}/admin/masterlist/user/get_users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBorrowers(response.data.users);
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
                isFetching
                    ? <SkeletonLoader onViewMode="update" />
                    : <div className="row">
                        <div className="col-xl-6">
                            <FormControl fullWidth margin='dense' variant="outlined">
                                <Autocomplete
                                    disablePortal
                                    options={borrowers}
                                    getOptionLabel={(option) => option.fname + ' ' + (option.mname ?? '') + ' ' + (option.lname ?? '') + ' ' + (option.suffix ?? '')}
                                    onChange={(e, value) => {
                                        setBorrower(value ? value.id : null);
                                    }}
                                    fullWidth
                                    renderInput={(params) => <TextField {...params} label="Borrower" />}
                                />
                            </FormControl>
                        </div>
                        <div className="col-xl-3">
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DemoContainer components={['DatePicker']}>
                                    <DatePicker 
                                        minDate={dayjs().add(1, 'day')}
                                        value={fromDate} 
                                        onChange={(e) => setFromDate(e)} 
                                        label={<p>From <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                    />
                                </DemoContainer>
                            </LocalizationProvider>
                        </div>
                        <div className="col-xl-3">
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                                <DemoContainer components={['DatePicker']}>
                                    <DatePicker 
                                        minDate={fromDate}
                                        value={toDate} 
                                        onChange={(e) => setToDate(e)} 
                                        label={<p>To <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                    />
                                </DemoContainer>
                            </LocalizationProvider>
                        </div>

                        {
                            borrower &&
                            <div className="col-xl-12 mt-2">
                                <label className="text-bold">Borrower Details:</label>
                                <AViewBorrower userId={borrower} />
                            </div>
                        }
                    </div>
            }
        </>
    )
}

export default ACreateWalkInRequest;