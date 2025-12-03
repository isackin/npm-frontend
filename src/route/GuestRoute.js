import useGetToken from '../hooks/useGetToken';
import { Outlet, Navigate } from 'react-router-dom';
import { Interpolator } from 'react-apply-darkmode';

const GuestRoute = () => {
    const { getToken } = useGetToken();
    const isGuest = getToken('csrf-token');

    return !isGuest ? 
        <Interpolator
            appearance={'light'}
            watchSystem={false}
            filter={{
                brightness: 100, 
                contrast: 90, 
                sepia: 10
            }}
        >
            <Outlet />
        </Interpolator> : <Navigate to="/access-denied" />
}

export default GuestRoute;
