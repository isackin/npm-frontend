import { useEffect, useState } from "react";
import useGetCurrentUser from "../../../../../hooks/useGetCurrentUser";
import SkeletonLoader from "../../../components/SkeletonLoader/SkeletonLoader";
import TraineeInfo from "../../components/TraineeInfo";

const ViewPersonal = () => {
    const { userData, refreshUser } = useGetCurrentUser();
    const [isFetchingPersonal, setIsFetchingPersonal] = useState(true);

    useEffect(() => {
        refreshUser();   
        if(userData) setIsFetchingPersonal(false);
        return () => {};
    }, [userData, isFetchingPersonal]);

    return (
        <>
            {
                isFetchingPersonal
                    ? <SkeletonLoader onViewMode="update" />
                    : <>
                        <div className="card elevation-0 border-0 p-0 m-0 rounded-0">
                            <div className='card-body p-0'>
                                <TraineeInfo trainee={userData} isTrainee={false} />
                            </div>
                        </div>
                    </>
            }
        </>
    )
}

export default ViewPersonal;