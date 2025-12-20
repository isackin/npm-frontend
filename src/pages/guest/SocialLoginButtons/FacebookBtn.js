import { useEffect } from 'react';
import useSocialFunction from './useSocialFunction';

const FacebookBtn = ({ textShown }) => {
    const { RegisterUser, SubmitLoadingAnim, isSubmittingSocialLogin } = useSocialFunction();

    useEffect(() => {
        window.fbAsyncInit = function() {
            window.FB.init({
                appId: '1615876379391297',
                cookie: true,
                xfbml: true,
                version: 'v13.0'
            });
        };

        (function(d, s, id) {
            var js, fjs = d.getElementsByTagName(s)[0];
            if (d.getElementById(id)) {return;}
            js = d.createElement(s); js.id = id;
            js.src = "https://connect.facebook.net/en_US/sdk.js";
            fjs.parentNode.insertBefore(js, fjs);
        }(document, 'script', 'facebook-jssdk'));
    }, []);

    const responseFacebook = (response) => {
        RegisterUser(response, 'facebook');
    };

    const handleFacebookLogin = () => {
        window.FB.login(function(response) {
            if (response.authResponse) {
                window.FB.api('/me', { fields: 'first_name,middle_name,last_name,email,picture' }, responseFacebook);
            } else {
                console.log('User cancelled login or did not fully authorize.');
            }
        }, { scope: 'email' });
    };

    return (
        <>
            { isSubmittingSocialLogin && <SubmitLoadingAnim cls="loader2" /> }

            <button style={{ paddingTop: '7px', paddingBottom: '7px' }} className="text--fontPos13--xW8hS btn btn-default btn-block bg-white" onClick={handleFacebookLogin}>
                <div className='d-flex align-items-center justify-content-center'>
                    <i className='fab fa-facebook text-primary mr-2' style={{ fontSize: '20px' }}></i>{ textShown } Facebook
                </div>
            </button>
        </>
    );
};

export default FacebookBtn;