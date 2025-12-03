import ReactPasswordChecklist from 'react-password-checklist';
import { FormControl, InputLabel, OutlinedInput } from '@mui/material';
import PageName from '../../components/PageName';
import { AlertBox } from './MyAccountFormSections';
import { passwordInputProps, passwordLabelProps, passwordFieldProps } from '../../components/inputStyles';
import useMyAccountLogic from './useMyAccountLogic';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useGetToken from '../../../../hooks/useGetToken';

const ChangePassword = () => {
    const { removeToken } = useGetToken();
    const logic = useMyAccountLogic();
    const navigate = useNavigate();

    useEffect(() => logic.initializeUserData(true), [logic]);

    return (
        <>
            <PageName pageName={[
                { 'name': 'My Account', 
                    'last': false,  

                },
                {
                    'name': 'Change Password',
                    'url': '/welcome/trainee/my-account/change-password',
                    'last': true,
                }
            ]} />
            
            <logic.SubmitLoadingAnim cls="loader" />
            <logic.Toast callbackFunction={() => {
                removeToken('csrf-token');
                navigate('/');
            }} />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-5">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    <AlertBox type="warning" icon="shield-alt" title="Security Reminder" message='Make sure your new password is strong and unique. After changing your password, you may be logged out and need to sign in again with your new credentials. If you currently use a social login, your email will be unlinked from that account.' color="#ff8c00" bgColor="#fff4e5" />
                                    
                                    <form onSubmit={logic.SubmitFormChangePassword}>
                                        <div className="row">
                                            <div className='col-xl-12'>
                                                <ReactPasswordChecklist
                                                    rules={["minLength", "specialChar", "number", "capital"]}
                                                    minLength={6}
                                                    value={logic.password}
                                                    iconSize={10}
                                                    onChange={(isValid) => {
                                                        logic.setIsPasswordRuleValid(isValid);
                                                    }}
                                                    style={{ marginBottom: '8px', height: '125px' }}
                                                    className="alert alert-light px-3 pt-1 text-dark"
                                                />
                                            </div>

                                            <div className='col-xl-12'>
                                                {
                                                    logic.userData?.isSocial === "NO" && <FormControl {...passwordInputProps}>
                                                        <InputLabel {...passwordLabelProps}>Current Password *</InputLabel>
                                                        <OutlinedInput 
                                                            value={logic.currentPassword} 
                                                            onChange={(e) => logic.setCurrentPassword(e.target.value)} 
                                                            type={logic.inputType} endAdornment={<logic.EndAdornment />} 
                                                            label="Current Password *" {...passwordFieldProps} 
                                                        />
                                                    </FormControl>
                                                }

                                                <FormControl {...passwordInputProps}>
                                                    <InputLabel {...passwordLabelProps}>New Password *</InputLabel>
                                                    <OutlinedInput 
                                                        value={logic.password} 
                                                        onChange={(e) => logic.setPassword(e.target.value)} 
                                                        type={logic.inputType} 
                                                        endAdornment={<logic.EndAdornment />} 
                                                        label="New Password *" 
                                                        {...passwordFieldProps} 
                                                    />
                                                </FormControl>

                                                <FormControl {...passwordInputProps}>
                                                    <InputLabel {...passwordLabelProps}>Confirm Password *</InputLabel>
                                                    <OutlinedInput
                                                        value={logic.confirmPassword} 
                                                        onChange={(e) => logic.setConfirmPassword(e.target.value)} 
                                                        type={logic.inputType} 
                                                        endAdornment={<logic.EndAdornment />} 
                                                        label="Confirm Password *" 
                                                        {...passwordFieldProps} 
                                                    />
                                                </FormControl>
                                            </div>
                                            
                                            <div className="col-xl-12 mt-2">
                                                <button type="submit" disabled={logic.isSubmitting || (logic.userData?.isSocial === "NO" && !logic.currentPassword) || !logic.password || !logic.confirmPassword || logic.password !== logic.confirmPassword || !logic.isPasswordRuleValid} className="btn btn-primary shadow-sm elevation-1">
                                                    <i className="fas fa-lock mr-2"></i>{logic.isSubmitting ? 'Updating...' : 'Update Password'}
                                                </button>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default ChangePassword;