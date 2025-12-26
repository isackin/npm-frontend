/* global $ */
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Button, IconButton, Menu, MenuItem } from "@mui/material";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useDateFormat from "../../../../hooks/useDateFormat";
import useGetToken from "../../../../hooks/useGetToken";
import useShowSubmitLoader from "../../../../hooks/useShowSubmitLoader";
import useShowToaster from "../../../../hooks/useShowToaster";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import ConfirmationModal from "../component/ConfirmationModal";
import TModalRequestNewDorm from "./components/TModalRequestNewDorm";

const TDormitoryRequests = ({ type, callbackFunction }) => {
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();

    const [dormitories, setDormitories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    const [selectedDorm, setSelectedDorm] = useState(null);
    const [dorm_id, setDorm_id] = useState(null);
    const [confirmDorm, setConfirmDorm] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { setOpenToast, Toast, setToastMessage, setToastStatus } = useShowToaster();
    const { setShowLoader, SubmitLoadingAnim, setProgress, setMethod } = useShowSubmitLoader();


    const GetDormitories = async (isInitialLoad) => {
        try {
            callbackFunction && callbackFunction(true);
            setLoading(isInitialLoad);
            const token = getToken("csrf-token");
            const response = await axios.post(`${url}/dormitories/applied_dormitories`, {
                'type': type
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            },
            );

            if (response.status === 200) {
                setDormitories(response.data.data || []);
                // console.log(response.data.data);

            }

        } catch (error) {
            return console.log(error);

            if (error.response?.status === 500) {
                removeToken("csrf-token");
                navigate("/access-denied");
            }
        } finally {
            setLoading(false);
            // callbackFunction && callbackFunction(false);
        }
    };

    useEffect(() => {
        GetDormitories(true);
        return () => { };
    }, []);

    const handleOpenMenu = (event, dorm) => {
        setMenuAnchorEl(event.currentTarget);
        setSelectedDorm(dorm);
    };

    const handleCloseMenu = () => {
        setMenuAnchorEl(null);
        setSelectedDorm(null);
    };

    const filteredDormitories = useMemo(() => {
        if (!dormitories) return [];
        if (!type) return dormitories;

        if (Array.isArray(type)) {
            return dormitories.filter((d) => type.includes(d?.app_tenant_status?.toUpperCase()));
        } else if (typeof type === 'string') {
            return dormitories.filter((d) => (d?.app_tenant_status?.toUpperCase()) === type.toUpperCase());
        }

        return dormitories;
    }, [dormitories, type]);


    const Cancel_request = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setMethod('PROCESSING...');
            setToastMessage("");
            const token = getToken('csrf-token');
            const formData = new FormData();
            formData.append('dormitory_id', dorm_id);
            const response = await axios.post(`${url}/dormitories/remove_applied_dormitories/${dorm_id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch (error) {
            return console.log(error);
            if (error.response?.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response?.data?.message || error.message || "An error occurred");
            }
        } finally {
            setShowLoader(false);

        }
    }
    return (
        <>
            <Toast callbackFunction={() => {
                if (callbackFunction) callbackFunction(
                    GetDormitories(false));
            }} />
            <SubmitLoadingAnim cls='loader' />
            <section className="content border-0 p-1">
                <div className="container-fluid border-0">
                    {filteredDormitories.length === 0 &&
                        // dorm.app_tenant_status == 'PENDING'
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <Button
                                data-toggle="modal"
                                data-target={"#request_new_dorm"}
                                onClick={() => { }}
                                variant="contained"
                                size="small"
                            >
                                Apply for dormitory
                            </Button>
                            <TModalRequestNewDorm
                                callbackFunction={() => GetDormitories(false)}
                            />
                        </div>
                    }
                    {
                        // loading ? (
                        //     <SkeletonLoader onViewMode="update" />
                        // ) : filteredDormitories.length === 0 ? (
                        //     <NoDataFound message="No dormitory request yet." />
                        // ) : 
                        (
                            <div className="row g-3 mt-3">
                                {filteredDormitories.map((dorm) => {
                                    // console.log("dorm", dorm);

                                    const statusClass =
                                        dorm.app_tenant_status === "ACTIVE"
                                            ? "bg-primary"
                                            : dorm.app_tenant_status === "EXTENDING"
                                                ? "bg-warning"
                                                : dorm.app_tenant_status === "FOR PAYMENT"
                                                    ? "bg-info"
                                                    : dorm.app_tenant_status === "CANCELLED"
                                                        ? "bg-danger"
                                                        : dorm.app_tenant_status === "PENDING"
                                                            ? "bg-warning"
                                                            : "bg-secondary";

                                    return (
                                        <div
                                            key={dorm.app_id}
                                            className="col-xl-6 col-lg-6 col-md-12 col-sm-12 pb-2 p-1"
                                        >
                                            <div
                                                className="border rounded bg-white h-100"
                                                style={{ cursor: "pointer" }}
                                                onClick={() => {
                                                    if (dorm.app_tenant_status !== 'PENDING') {
                                                        navigate(`/welcome/trainee/dormitory/view/${dorm.app_trace_number}`);
                                                    }
                                                }}
                                            >
                                                <div className="card-body pt-3 pb-3">
                                                    <div className="d-flex align-items-start justify-content-between">
                                                        <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                            <div className="h6 mb-1 fw-semibold text-truncate">
                                                                <span className="mr-2">{dorm.app_trace_number}</span>
                                                                <span className='material-icons-outlined text-primary' style={{ fontSize: '14px' }}>
                                                                    {dorm?.app_tenant_process === "ONLINE" ? 'wifi' : 'directions_walk'}</span>
                                                            </div>

                                                            <div className="text-muted small text-truncate">
                                                                For:<span className="pl-1 pr-1 text-bold"> {dorm.app_room_for_type}</span>
                                                                <span className="pl-2 pr-2">•</span>
                                                                Room Type:<span className="pl-1 pr-1 text-bold">
                                                                    {dorm.app_is_air_conditioned === "YES"
                                                                        ? 'AIR-CONDITIONED'
                                                                        : 'NON AIR-CONDITION'
                                                                    }
                                                                </span>
                                                            </div>
                                                            <small className="text-muted small d-block mt-1">
                                                                <span className="pr-2">
                                                                    {formatDateToReadable(dorm.app_tenant_from_date)} -{" "}
                                                                    {formatDateToReadable(dorm.app_tenant_to_date)}
                                                                </span>
                                                                <span
                                                                    className={`badge pb-1 ms-2 ${statusClass}`}
                                                                    style={{ fontSize: "10px" }}
                                                                >
                                                                    {dorm.app_tenant_status}
                                                                </span>
                                                            </small>
                                                        </div>
                                                        <div>
                                                            {dorm.app_tenant_status == 'PENDING' &&
                                                                <IconButton
                                                                    size="small"
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleOpenMenu(e, dorm);
                                                                    }}
                                                                >
                                                                    <MoreVertIcon fontSize="small" />
                                                                </IconButton>
                                                            }
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                    <Menu
                        anchorEl={menuAnchorEl}
                        open={Boolean(menuAnchorEl)}
                        onClose={handleCloseMenu}
                        anchorOrigin={{
                            vertical: "bottom",
                            horizontal: "right",
                        }}
                        transformOrigin={{
                            vertical: "top",
                            horizontal: "right",
                        }}
                    >
                        <MenuItem
                            data-toggle="modal"
                            data-target={`#ConfirmationModal_${selectedDorm?.app_id}`}
                            onClick={() => {
                                setDorm_id(selectedDorm?.app_id);
                                if (selectedDorm) {
                                    setConfirmDorm(selectedDorm);
                                    setIsModalOpen(true);
                                }
                                handleCloseMenu();
                            }}
                        >
                            Cancel
                        </MenuItem>
                    </Menu>

                    {confirmDorm && (
                        <ConfirmationModal
                            id={selectedDorm?.app_id}
                            title="Cancel Dormitory Request"
                            message="Are you sure you want to cancel this dormitory request?"
                            type="delete"
                            callbackFunction={() => {
                                Cancel_request();
                                setConfirmDorm(null);
                                setIsModalOpen(false);
                            }}
                        />
                    )}
                </div>
            </section >
        </>
    );
};

export default TDormitoryRequests;
