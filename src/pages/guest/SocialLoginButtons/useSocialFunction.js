import React, { useState } from 'react'
import useGetToken from '../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useSystemURLCon from '../../../hooks/useSystemURLCon';
import useShowSubmitLoader from '../../../hooks/useShowSubmitLoader';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const useSocialFunction = () => {
    const { url } = useSystemURLCon();
    const { setToken } = useGetToken();
    const navigate = useNavigate();
    const { SubmitLoadingAnim, setShowLoader } = useShowSubmitLoader();
    const [isSubmittingSocialLogin, setIsSubmittingSocialLogin] = useState(false);

    const RegisterUser = async (res) => {
        try {
            setIsSubmittingSocialLogin(true);
            setShowLoader(true);

            const decodedToken = res.credential ? jwtDecode(res.credential) : res;
            const formData = new FormData();

            formData.append('fname', decodedToken.given_name ?? decodedToken.first_name);
            formData.append('mname', decodedToken.middle_name ?? '');
            formData.append('lname', decodedToken.family_name ?? decodedToken.last_name);
            formData.append('email', decodedToken.email);
            formData.append('avatar', decodedToken.picture.data ?? decodedToken.picture);
            formData.append('is_from_social_login', 'YES');

            const response = await axios.post(`${url}/register`, formData);
            console.log(response);
            setToken('csrf-token', response.data.token);
            navigate("/welcome/trainee/dashboard");
        } catch(error) {
            alert(error.response.data.message);
        } finally {
            setIsSubmittingSocialLogin(false);
            setShowLoader(false);
        }
    }

    return { RegisterUser, SubmitLoadingAnim, isSubmittingSocialLogin };
}

export default useSocialFunction;