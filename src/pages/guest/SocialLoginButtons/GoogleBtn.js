import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import useSocialFunction from './useSocialFunction';

const GoogleBtn = ({ text }) => {
    const { RegisterUser, SubmitLoadingAnim, isSubmittingSocialLogin } = useSocialFunction();
    
    return (
        <>
            { isSubmittingSocialLogin && <SubmitLoadingAnim cls="loader2" /> }

            <GoogleOAuthProvider clientId='730778376063-6h3prea9odd284jmo5cpfdac9v8u28c6.apps.googleusercontent.com'>
                <GoogleLogin text={text} logo_alignment='center' onSuccess={(response) => RegisterUser(response, 'google')} />
            </GoogleOAuthProvider>
        </>
    )
}

export default GoogleBtn;