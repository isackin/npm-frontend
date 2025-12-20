/* global $ */
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { IconButton, Menu, MenuItem } from "@mui/material";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import useDateFormat from "../../../../hooks/useDateFormat";
import useGetToken from "../../../../hooks/useGetToken";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import NoDataFound from "../../components/NoDataFound";
import SkeletonLoader from "../../components/SkeletonLoader/SkeletonLoader";
import ConfirmationModal from "../component/ConfirmationModal";

const TDormitoryRequests = ({ type, callbackFunction }) => {
    const navigate = useNavigate();
    const { url } = useSystemURLCon();
    const { getToken, removeToken } = useGetToken();
    const { formatDateToReadable } = useDateFormat();

    const [dormitories, setDormitories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    const [selectedDorm, setSelectedDorm] = useState(null);
    const [confirmDorm, setConfirmDorm] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const GetDormitories = async (isInitialLoad) => {
        try {
            callbackFunction && callbackFunction(true);
            setLoading(isInitialLoad);
            const token = getToken("csrf-token");
            const response = await axios.post(`${url}/dormitories/applied_dormitories`, {
                'type': type
            }, {
                Authorization: `Bearer ${token}`,
            },
            );

            if (response.status === 200) {
                setDormitories(response.data.dormitories || []);
            }

        } catch (error) {
            return console.log(error);

            if (error.response?.status === 500) {
                removeToken("csrf-token");
                navigate("/access-denied");
            }
        } finally {
            setLoading(false);
            callbackFunction && callbackFunction(false);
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
        if (!Array.isArray(dormitories)) return [];
        if (!type) return dormitories;

        return dormitories.filter((d) => (d.status || "").toUpperCase() === type.toUpperCase());
    }, [dormitories, type]);

    return (
        <>
            <section className="content border-0 p-0">
                <div className="container-fluid border-0 p-0">
                    {loading ? (
                        <SkeletonLoader onViewMode="update" />
                    ) : filteredDormitories.length === 0 ? (
                        <NoDataFound message="No dormitory request yet." />
                    ) : (
                        <div className="row g-3 mt-3">
                            {filteredDormitories.map((dorm) => {
                                const statusClass =
                                    dorm.status === "ACTIVE"
                                        ? "bg-primary"
                                        : dorm.status === "EXTENDING"
                                            ? "bg-warning"
                                            : dorm.status === "FOR PAYMENT"
                                                ? "bg-info"
                                                : dorm.status === "CANCELLED"
                                                    ? "bg-danger"
                                                    : dorm.status === "PENDING"
                                                        ? "bg-warning"
                                                        : "bg-secondary";

                                return (
                                    <div
                                        key={dorm.id}
                                        className="col-xl-6 col-lg-6 col-md-12 col-sm-12 pb-2 p-1"
                                    >
                                        <div
                                            className="border rounded bg-white h-100"
                                            style={{ cursor: "pointer" }}
                                            onClick={() => navigate(`/welcome/trainee/dormitory/view/${dorm.id}`)}
                                        >
                                            <div className="card-body pt-3 pb-3">
                                                <div className="d-flex align-items-start justify-content-between">
                                                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                                                        <div className="h6 mb-1 fw-semibold text-truncate">
                                                            {dorm.name}
                                                        </div>
                                                        <div className="text-muted small text-truncate">
                                                            {dorm.building} • Room {dorm.room} • {dorm.bed_space}
                                                        </div>
                                                        <small className="text-muted small d-block mt-1">
                                                            <span className="pr-2">
                                                                {formatDateToReadable(dorm.from_date)} -{" "}
                                                                {formatDateToReadable(dorm.to_date)}
                                                            </span>
                                                            <span
                                                                className={`badge pb-1 ms-2 ${statusClass}`}
                                                                style={{ fontSize: "10px" }}
                                                            >
                                                                {dorm.status}
                                                            </span>
                                                        </small>
                                                    </div>
                                                    <div>
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleOpenMenu(e, dorm);
                                                            }}
                                                        >
                                                            <MoreVertIcon fontSize="small" />
                                                        </IconButton>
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
                            data-target={selectedDorm ? `#ConfirmationModal_${selectedDorm.id}` : undefined}
                            onClick={() => {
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

                    {/* {confirmDorm && ( */}
                    <ConfirmationModal
                        id={selectedDorm?.id}
                        title="Cancel Dormitory Request"
                        message="Are you sure you want to cancel this dormitory request?"
                        type="delete"
                        callbackFunction={() => {
                            setConfirmDorm(null);
                            setIsModalOpen(false);
                        }}
                    />
                    {/* )} */}
                </div>
            </section>
        </>
    );
};

export default TDormitoryRequests;
