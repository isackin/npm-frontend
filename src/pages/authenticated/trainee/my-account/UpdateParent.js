import SkeletonLoader from '../../components/SkeletonLoader/SkeletonLoader';
import PageName from '../../components/PageName';
import PersonalInfoStepper from './PersonalInfoStepper';
import { ProfilePictureSection, AlertBox } from './MyAccountFormSections';
import useMyAccountLogic from './useMyAccountLogic';
import { useEffect } from 'react';

const UpdateParent = () => {
    const logic = useMyAccountLogic();

    useEffect(() => logic.initializeUserData(false), [logic]);

    return (
        <>
            <PageName pageName={[
                { 'name': 'My Account', 
                    'last': false,  

                },
                {
                    'name': 'Update',
                    'url': '/welcome/trainee/my-account/update',
                    'last': true,
                }
                ]} />
            
            <logic.SubmitLoadingAnim cls="loader" />
            <logic.Toast />

            <section className="content">
                <div className="container-fluid">
                    <div className="row fade-up">
                        <div className="col-xl-12">
                            <div className="card border shadow-sm rounded-0">
                                <div className="card-body">
                                    {
                                        logic.isFetching ? <>
                                            <SkeletonLoader onViewMode='update' />
                                        </> : <>
                                            <AlertBox type="info" icon="info-circle" title="Important Information" message="Once you change your email, the system will generate a temporary password and send it to the new email address you provided to ensure account protection. You will then be logged out and need to log in again with the temporary password." />
                                            <ProfilePictureSection avatarPreview={logic.avatarPreview} fileInputRef={logic.fileInputRef} CheckUploadedAvatar={logic.CheckUploadedAvatar} setAvatarPreview={logic.setAvatarPreview} />
                                            <PersonalInfoStepper logic={logic} />
                                        </>
                                    }
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
};

export default UpdateParent;