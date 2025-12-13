/* global $ */
import { useEffect, useState } from 'react'
import useGetToken from '../../../../../../hooks/useGetToken';
import { useNavigate } from 'react-router-dom';
import useShowToaster from '../../../../../../hooks/useShowToaster';
import useShowSubmitLoader from '../../../../../../hooks/useShowSubmitLoader';
import useSystemURLCon from '../../../../../../hooks/useSystemURLCon';
import useToggleShowHidePass from '../../../../../../hooks/useToggleShowHidePass';
import axios from 'axios';
import { FormControl, InputLabel, MenuItem, OutlinedInput, Select } from '@mui/material';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import ReactPasswordChecklist from 'react-password-checklist';
import ModalTemplate from '../../../../components/ModalTemplate';

const ACreateOrUpdateUserForm = ({ data, httpMethod, id, callbackFunction, modalTitle }) => {
    const { getToken, removeToken } = useGetToken();
    const navigate = useNavigate();
    const { setOpenToast, Toast, setToastMessage, setToastStatus, setToastId } = useShowToaster();
    const { SubmitLoadingAnim, setShowLoader, setProgress, setMethod } = useShowSubmitLoader();
    const { url } = useSystemURLCon();
    const { EndAdornment, inputType } = useToggleShowHidePass();

    const [fname, setFname] = useState("");
    const [mname, setMname] = useState("");
    const [lname, setLname] = useState("");
    const [suffix, setSuffix] = useState("");
    const [role, setRole] = useState("");
    const [birthday, setBirthday] = useState(null);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirm_password, setConfirmPassword] = useState("");
    const [isPasswordRuleValid, setIsPasswordRuleValid] = useState(false);

    useEffect(() => {
        if(data){
            setFname(data.fname);
            setMname(data.mname);
            setLname(data.lname);
            setBirthday(dayjs(data.birthdate));
            setSuffix(data.suffix ?? '');
            setRole(data.role);
            setEmail(data.email);
        }
        return () => {};
    }, [data]);

    const handleClose = () => {
        callbackFunction(false);
        $(`#user_${id}`).modal('hide');
    }

    const ProcessModalFunc = async () => {
        try {
            setShowLoader(true);
            setProgress(0);
            setOpenToast(false);
            setToastMessage("");
            setMethod(httpMethod === "POST" ? 'POSTING...' : 'UPDATING...');

            const formData = new FormData();
            const token = getToken('csrf-token');
            formData.append('fname', fname);
            formData.append('mname', mname);
            formData.append('lname', lname);
            formData.append('suffix', suffix);
            formData.append('email', email);
            formData.append('birthdate', birthday.format('YYYY-MM-DD'));
            formData.append('password', password);
            formData.append('role', role);
            formData.append('password_confirmation', confirm_password);
            formData.append('httpMethod', httpMethod);
            if(data) formData.append('documentId', id);

            const response = await axios.post(`${url}/admin/masterlist/user/create_or_update_user`, formData, {
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setProgress(percent);
                    }
                },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setOpenToast(true);
            setToastStatus('success');
            setToastMessage(response.data.message);
        } catch(error) {
            if(error.response.status === 500) {
                removeToken('csrf-token');
                navigate('/access-denied');
            } else {
                setOpenToast(true);
                setToastStatus('danger');
                setToastMessage(error.response.data.message);
            }
        } finally {
            setShowLoader(false);
            $(`#user_${id}`).modal('hide');
        }
    }

    return (
        <>
            <Toast callbackFunction={() => callbackFunction()} />
            <SubmitLoadingAnim cls="loader" />

            <ModalTemplate 
                id={`user_${id}`}
                size={'xl'}
                header={
                    <span className="modal-title">
                        <strong>{ modalTitle }</strong>
                    </span>
                }
                bodyClassName={'pt-2 px-4'}
                body={
                    <>
                        <div className='row'>
                            <div className='col-xl-6 mb-2'>
                                <FormControl className='form-control form-control-sm' style={{ marginBottom: '35px' }} variant="outlined">
                                    <InputLabel htmlFor={`fname_${id}`}>First name <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required
                                        value={fname}
                                        onChange={(e) => setFname(e.target.value.toLocaleUpperCase())}
                                        id={`fname_${id}`}
                                        type="text"
                                        label="First name"
                                    />
                                </FormControl>

                                <FormControl className='form-control form-control-sm' style={{ marginBottom: '35px' }} variant="outlined">
                                    <InputLabel htmlFor={`mname_${id}`}>Middle name</InputLabel>
                                    <OutlinedInput
                                        value={mname}
                                        onChange={(e) => setMname(e.target.value.toLocaleUpperCase())}
                                        id={`mname_${id}`}
                                        type="text"
                                        label="Middle name"
                                    />
                                </FormControl>

                                <FormControl className='form-control form-control-sm' style={{ marginBottom: '35px' }} variant="outlined">
                                    <InputLabel htmlFor={`lname_${id}`}>Last name <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required
                                        value={lname}
                                        onChange={(e) => setLname(e.target.value.toLocaleUpperCase())}
                                        id={`lname_${id}`}
                                        type="text"
                                        label="Last name"
                                    />
                                </FormControl>

                                <FormControl fullWidth>
                                    <InputLabel id={`demo-simple-select-label_${id}`}>Suffix</InputLabel>
                                    <Select
                                        labelId={`demo-simple-select-label_${id}`}
                                        id="demo-simple-select"
                                        value={suffix}
                                        label="Suffix"
                                        onChange={(e) => setSuffix(e.target.value)}
                                    >
                                        <MenuItem value="">Not Applicable</MenuItem>
                                        <MenuItem value="JR.">JR.</MenuItem>
                                        <MenuItem value="SR.">SR.</MenuItem>
                                        <MenuItem value="I">I</MenuItem>
                                        <MenuItem value="II">II</MenuItem>
                                        <MenuItem value="III">III</MenuItem>
                                        <MenuItem value="IV">IV</MenuItem>
                                        <MenuItem value="V">V</MenuItem>
                                    </Select>
                                </FormControl>

                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DemoContainer components={['DatePicker']}>
                                        <DatePicker 
                                            maxDate={dayjs()}
                                            value={birthday} 
                                            onChange={(e) => setBirthday(e)} 
                                            label={<p>Birthdate <span className='text-danger'>*</span></p>} sx={{ width: '100%' }} 
                                        />
                                    </DemoContainer>
                                </LocalizationProvider>

                                <FormControl fullWidth margin='dense'>
                                    <InputLabel id={`demo-simple-role_${id}`}>Role</InputLabel>
                                    <Select
                                        disabled={ httpMethod !== "POST" }
                                        labelId={`demo-simple-role_${id}`}
                                        id="demo-simple-select"
                                        value={role}
                                        label="Role"
                                        onChange={(e) => setRole(e.target.value)}
                                    >
                                        <MenuItem value="TRAINEE">TRAINEE</MenuItem>
                                        <MenuItem value="ADMIN-ENROLLMENT">ADMIN-ENROLLMENT</MenuItem>
                                        <MenuItem value="ADMIN-DORMITORY">ADMIN-DORMITORY</MenuItem>
                                        <MenuItem value="ADMIN-LIBRARY">ADMIN-LIBRARY</MenuItem>
                                        <MenuItem value="TRAINER">TRAINER</MenuItem>
                                    </Select>
                                </FormControl>
                            </div>

                            <div className='col-xl-6'>
                                <FormControl className='form-control form-control-sm' style={{ marginBottom: '33px' }} variant="outlined">
                                    <InputLabel htmlFor={`outlined-adornment-email_${id}`}>Email <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        id={`outlined-adornment-email_${id}`}
                                        type='email'
                                        label="Email"
                                    />
                                </FormControl>

                                <ReactPasswordChecklist
                                    rules={["minLength", "specialChar", "number", "capital"]}
                                    minLength={6}
                                    value={password}
                                    iconSize={10}
                                    onChange={(isValid) => {
                                        setIsPasswordRuleValid(isValid);
                                    }}
                                    style={{ marginBottom: '8px', height: '125px' }}
                                    className="alert alert-light px-3 pt-1 text-dark"
                                />

                                <FormControl className='form-control form-control-sm' style={{ marginBottom: '33px' }} variant="outlined">
                                    <InputLabel htmlFor={`outlined-adornment-password_${id}`}>Password <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required={httpMethod === "POST"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        id={`outlined-adornment-password_${id}`}
                                        type={inputType}
                                        endAdornment={<EndAdornment />}
                                        label="Password"
                                    />
                                </FormControl>

                                <FormControl className='form-control form-control-sm' style={{ marginBottom: '35px' }} variant="outlined">
                                    <InputLabel htmlFor={`outlined-adornment-confirm-password_${id}`}>Confirm Password <span className='text-danger'>*</span></InputLabel>
                                    <OutlinedInput
                                        required={httpMethod === "POST" || password}
                                        value={confirm_password}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        id={`outlined-adornment-confirm-password_${id}`}
                                        type={inputType}
                                        endAdornment={<EndAdornment />}
                                        label="Confirm Password"
                                    />
                                </FormControl>
                            </div>
                        </div>
                    </>
                }
                footer={
                    <>
                        <div className='text-right mt-3'>
                            {
                                httpMethod === 'POST' && <button type='button' className='btn btn-default elevation-1 mr-1' onClick={() => handleClose()}>
                                    <i className='fas fa-times text-danger mr-2'></i> Close
                                </button>      
                            }      
                            
                            <button type="button" onClick={() => ProcessModalFunc()} disabled={
                                !fname || 
                                !lname || 
                                !birthday ||
                                !email ||
                                (httpMethod === "POST" && (!password ||
                                !confirm_password || 
                                !isPasswordRuleValid))
                            } className={`btn btn-${ httpMethod === 'POST' ? 'primary' : 'warning' } elevation-1`}>
                                <i className='fas fa-save mr-2'></i> { httpMethod === 'POST' ? 'Submit' : 'Save Changes' }
                            </button>
                        </div>
                    </>
                }
            />
        </>
    )
}

export default ACreateOrUpdateUserForm;