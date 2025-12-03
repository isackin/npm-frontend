import useGetToken from '../hooks/useGetToken';
import { Outlet, Navigate } from 'react-router-dom';
import { Interpolator } from 'react-apply-darkmode';

const PrivateRoute = ({ isDarkMode = 'dark' }) => {
    const { getToken } = useGetToken();
    const isPrivate = getToken('csrf-token');

    return isPrivate ? 
        <Interpolator
            appearance={isDarkMode}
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

export default PrivateRoute;
