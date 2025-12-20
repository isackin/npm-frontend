import { Autocomplete, Box, Button, Checkbox, Divider, FormControl, FormControlLabel, FormLabel, MenuItem, Paper, Radio, RadioGroup, Step, StepButton, Stepper, TextField, Typography } from '@mui/material';
import axios from 'axios';
import { MuiTelInput } from 'mui-tel-input';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useGetToken from '../../../../hooks/useGetToken';
import useSystemURLCon from '../../../../hooks/useSystemURLCon';
import DragDropFileInput from '../../components/DragDropFileInput';
import { dateFieldProps, menuItemProps, radioGroupLabelProps, radioLabelProps, radioProps, textFieldProps } from '../../components/inputStyles';
import '../../components/stepperCustom.css';
import { validateStep } from './formValidation';
import PhilippinesAddressDropdown from './PhilippinesAddressDropdown';
const steps = ['Basic Info', 'Contact Info', 'Contact Person', 'Education', 'Shipboard Exp.', 'Documents'];

// Reusable Section Header Component
const SectionHeader = ({ icon, title, subtitle }) => (
    <Box sx={{ mb: 2.5 }}>
        <Typography sx={{ fontSize: '15px', fontWeight: 600, color: '#323130', display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <i className={`${icon} text-primary`} style={{ fontSize: '16px' }}></i>
            {title}
        </Typography>
        {subtitle && (
            <Typography sx={{ fontSize: '11px', color: '#605E5C', pl: 3 }}>
                {subtitle}
            </Typography>
        )}
        <Divider sx={{ mt: 1.5, borderColor: '#E1DFDD' }} />
    </Box>
);

// Info Card Wrapper
const InfoCard = ({ children, elevation = 0 }) => (
    <Paper elevation={elevation} className="info-card-transition" sx={{ p: { xs: 2, md: 2.5 }, mb: 2, border: '1px solid #E1DFDD', borderRadius: '4px', backgroundColor: '#FAFAFA' }}>
        {children}
    </Paper>
);

const courses = [];
const schools = [];
const years = [];

const PersonalInfoStepper = ({ logic, onSubmit }) => {
    const [isTermsAccepted, setIsTermsAccepted] = useState(false);
    const [activeStep, setActiveStep] = useState(0);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const { getToken } = useGetToken();
    const { url } = useSystemURLCon();
    const [yearGraduated, setYearGraduated] = useState('');
    const [isLoading, setIsLoading] = useState(false);


    const handleFormSubmit = (e) => {
        e.preventDefault();
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        // if (activeStep !== steps.length - 1) {
        //     console.log(`Blocked form submission - Currently on step ${activeStep + 1}, not on final step`);
        //     return; 
        // }

        // const stepErrors = validateStep(activeStep, logic);

        // if (Object.keys(stepErrors).length > 0) {
        //     setErrors(stepErrors);
        //     return;
        // }

        // setErrors({});
        // setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
        // console.log("Form validation passed - proceeding with submission");

        logic.SubmitFormPersonal(e);
    };

    const handleNext = () => {
        // Validate current step
        const stepErrors = validateStep(activeStep, logic);

        // If there are errors, show them and prevent navigation
        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);
            console.log("qwerty: ", stepErrors);
            // No alert - user sees red borders and error messages on fields
            return;
        }

        // Clear errors and proceed to next step
        setErrors({});
        setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
    };

    const handleBack = () => {
        setErrors({});
        setActiveStep((prev) => Math.max(prev - 1, 0));
    };

    const handleFieldTouch = (fieldName) => {
        setTouched(prev => ({ ...prev, [fieldName]: true }));
    };

    const Educational_attainment = async () => {
        try {
            setIsLoading(true);
            const token = getToken("csrf-token");
            const response = await axios.get(`${url}/my-account/get_all_courses_and_schools`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                    'Content-Type': 'application/json'
                }
            });
            if (response.status === 200) {
                courses.push(...response.data.courses);
                schools.push(...response.data.schools);
            }
        } catch (error) {
            console.error("Error fetching educational attainment:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        Educational_attainment();

        for (let index = new Date().getFullYear(); index > 1995; index--) {
            years.push(index);
        }
    }, []);


    const clearErrorIfValid = (fieldName) => {
        setTimeout(() => {
            const stepErrors = validateStep(activeStep, logic);

            if (!stepErrors[fieldName] && errors[fieldName]) {
                setErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[fieldName];
                    return newErrors;
                });
            }
        }, 100);
    };

    const renderStepContent = (step) => {
        switch (step) {
            case 0:
                return <BasicInfoStep logic={logic} errors={errors} onFieldTouch={handleFieldTouch} clearErrorIfValid={clearErrorIfValid} />;
            case 1:
                return <ContactInfoStep logic={logic} errors={errors} onFieldTouch={handleFieldTouch} clearErrorIfValid={clearErrorIfValid} />;
            case 2:
                return <ContactPersonStep logic={logic} errors={errors} onFieldTouch={handleFieldTouch} clearErrorIfValid={clearErrorIfValid} />;
            case 3:
                return <EducationStep logic={logic} errors={errors} onFieldTouch={handleFieldTouch} clearErrorIfValid={clearErrorIfValid} />;
            case 4:
                return <ShipboardStep logic={logic} errors={errors} onFieldTouch={handleFieldTouch} clearErrorIfValid={clearErrorIfValid} />;
            case 5:
                return <DocumentsStep loading={isLoading} logic={logic} errors={errors} onFieldTouch={handleFieldTouch} clearErrorIfValid={clearErrorIfValid} />;
            default:
                return null;
        }
    };

    return (
        <form onSubmit={handleFormSubmit} method="POST" encType="multipart/form-data">
            <Box>
                <Stepper
                    activeStep={activeStep}
                    alternativeLabel
                    nonLinear
                    sx={{
                        mb: { xs: 2, md: 3 },
                        '& .MuiStepLabel-label': {
                            fontSize: { xs: '0.65rem', sm: '0.75rem' }
                        },
                        '& .MuiStepIcon-root': {
                            fontSize: { xs: '1.2rem', sm: '1.5rem' }
                        }
                    }}
                >
                    {steps.map((label, index) => (
                        <Step key={label}>
                            <StepButton onClick={() => setActiveStep(index)}>
                                {label}
                            </StepButton>
                        </Step>
                    ))}
                </Stepper>

                <Box className="stepper-content-scroll">
                    {renderStepContent(activeStep)}
                    <FormControlLabel control={<Checkbox onChange={() => setIsTermsAccepted(!isTermsAccepted)} />}
                        label={<span>By using this service, you understood and agree to the <Link to="https://reserve.nmp.gov.ph/termsofservice" target='_blank'>NMP Terms of Service</Link> and <Link to="http://reserve.nmp.gov.ph/privacypolicy" target='_blank'>Privacy policy. <span className='text-bold text-danger'>*</span></Link></span>} />
                </Box>

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'flex-end',
                        gap: 2,
                        mt: 3,
                        pt: 2,
                        borderTop: '1px solid #E1DFDD',
                    }}
                >
                    {activeStep !== steps.length - 1 && (
                        <Button
                            variant="contained"
                            color="primary"
                            type="submit"
                            size="medium"
                            endIcon={<i className="fas fa-save" style={{ fontSize: '12px' }}></i>}
                            sx={{
                                width: { xs: '100%', sm: 'auto' },
                                minWidth: { sm: '140px' },
                                fontSize: '13px',
                                fontWeight: 600,
                                py: 1,
                                px: 3,
                                textTransform: 'none',
                                backgroundColor: '#0078D4',
                                boxShadow: '0 2px 4px rgba(0,120,212,0.2)',
                                '&:hover': {
                                    backgroundColor: '#106EBE',
                                    boxShadow: '0 4px 8px rgba(0,120,212,0.3)'
                                }
                            }}
                            disabled={!isTermsAccepted}
                        >
                            Save Changes
                        </Button>
                    )}
                    <Button
                        type="button"
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        variant="outlined"
                        size="medium"
                        startIcon={<i className="fas fa-arrow-left" style={{ fontSize: '12px' }}></i>}
                        sx={{
                            width: { xs: '100%', sm: 'auto' },
                            minWidth: { sm: '120px' },
                            fontSize: '13px',
                            fontWeight: 500,
                            py: 1,
                            px: 3,
                            textTransform: 'none',
                            borderColor: '#D1D1D1',
                            color: '#323130',
                            '&:hover': {
                                borderColor: '#0078D4',
                                backgroundColor: '#F3F2F1'
                            },
                            '&.Mui-disabled': {
                                borderColor: '#E1DFDD',
                                color: '#A19F9D'
                            }
                        }}
                    >
                        Back
                    </Button>
                    {activeStep === steps.length - 1 ? (
                        <>

                            <Button
                                variant="contained"
                                color="primary"
                                type="submit"
                                size="medium"
                                endIcon={<i className="fas fa-save" style={{ fontSize: '12px' }}></i>}
                                sx={{
                                    width: { xs: '100%', sm: 'auto' },
                                    minWidth: { sm: '140px' },
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    py: 1,
                                    px: 3,
                                    textTransform: 'none',
                                    backgroundColor: '#0078D4',
                                    boxShadow: '0 2px 4px rgba(0,120,212,0.2)',
                                    '&:hover': {
                                        backgroundColor: '#106EBE',
                                        boxShadow: '0 4px 8px rgba(0,120,212,0.3)'
                                    }
                                }}
                                disabled={!isTermsAccepted}
                            >
                                Save Changes
                            </Button>

                        </>
                    ) : (
                        <>

                            <Button
                                type="button"
                                variant="contained"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleNext();
                                }}
                                size="medium"
                                endIcon={<i className="fas fa-arrow-right" style={{ fontSize: '12px' }}></i>}
                                sx={{
                                    width: { xs: '100%', sm: 'auto' },
                                    minWidth: { sm: '120px' },
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    py: 1,
                                    px: 3,
                                    textTransform: 'none',
                                    backgroundColor: '#0078D4',
                                    boxShadow: '0 2px 4px rgba(0,120,212,0.2)',
                                    '&:hover': {
                                        backgroundColor: '#106EBE',
                                        boxShadow: '0 4px 8px rgba(0,120,212,0.3)'
                                    }
                                }}
                            >
                                Next
                            </Button>
                        </>
                    )}
                </Box>
            </Box>
        </form>
    );


};

// Step 1: Basic Information
const BasicInfoStep = ({ logic, errors, onFieldTouch, clearErrorIfValid }) => (

    <Box>
        <SectionHeader icon="fas fa-user-circle" title="Personal Information" subtitle="Provide your basic personal details" />

        <InfoCard>
            {/* Name Fields - Auto-fit with minimum 150px */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 2,
                mb: 2
            }}>
                <TextField
                    label="First Name"
                    value={logic.firstName}
                    onChange={(e) => {
                        logic.setFirstName(e.target.value.toLocaleUpperCase());
                        clearErrorIfValid('firstName', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('firstName')}
                    error={!!errors.firstName}
                    helperText={errors.firstName}

                    fullWidth
                    {...textFieldProps}
                />
                <TextField
                    label="Middle Name"
                    value={logic.middlename}
                    onChange={(e) => logic.setMiddlename(e.target.value.toLocaleUpperCase())}
                    fullWidth
                    {...textFieldProps}
                />
                <TextField
                    label="Last Name"
                    value={logic.lastName}
                    onChange={(e) => {
                        logic.setLastName(e.target.value.toLocaleUpperCase());
                        clearErrorIfValid('lastName', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('lastName')}
                    error={!!errors.lastName}
                    helperText={errors.lastName}

                    fullWidth
                    {...textFieldProps}
                />

                <TextField
                    select
                    label="Suffix"
                    value={logic.suffix}
                    onChange={(e) => {
                        logic.setSuffix(e.target.value);
                        clearErrorIfValid('suffix', e.target.value);
                    }}
                    fullWidth
                    {...textFieldProps}
                    InputProps={{
                        // startAdornment: <i className="fas fa-user-tag mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                >
                    <MenuItem value="" {...menuItemProps}>None</MenuItem>
                    <MenuItem value="Jr" {...menuItemProps}>Jr. (Junior)</MenuItem>
                    <MenuItem value="Sr." {...menuItemProps}>Sr. (Senior)</MenuItem>
                    <MenuItem value="I" {...menuItemProps}>I (The First)</MenuItem>
                    <MenuItem value="II" {...menuItemProps}>II (The Second)</MenuItem>
                    <MenuItem value="III" {...menuItemProps}>III (The Third)</MenuItem>
                    <MenuItem value="IV" {...menuItemProps}>IV (The Fourth)</MenuItem>
                    <MenuItem value="V" {...menuItemProps}>V(The Fifth)</MenuItem>
                </TextField>
            </Box>

            {/* Email and SRN - 2 columns */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 2
            }}>
                <TextField
                    label="Email"
                    type="email"
                    value={logic.email}
                    onChange={(e) => {
                        logic.setEmail(e.target.value);
                        clearErrorIfValid('email', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('email')}
                    error={!!errors.email}
                    helperText={errors.email}

                    fullWidth
                    {...textFieldProps}
                />
                <TextField
                    label="SRN Number"
                    value={logic.srn}
                    onChange={(e) => {
                        if (e.target.value.length > 10) return;
                        const value = e.target.value.replace(/[^0-9]/g, '');
                        logic.setsrn(value);
                        clearErrorIfValid('srn', value);

                    }}
                    onBlur={() => onFieldTouch('srn')}
                    error={!!errors.srn}
                    helperText={errors.srn}

                    fullWidth
                    {...textFieldProps}
                    inputProps={{
                        inputMode: 'numeric',
                    }}
                    InputProps={{
                        startAdornment: <i className="fas fa-id-badge mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                />
            </Box>
        </InfoCard>

        <SectionHeader icon="fas fa-id-card" title="Demographics" subtitle="Date of birth and identification details" />

        <InfoCard>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 2,
                mb: 2
            }}>
                <TextField
                    select
                    label="User Type"
                    value={logic.userType}
                    onChange={(e) => {
                        logic.setUserType(e.target.value);
                        clearErrorIfValid('userType', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('userType')}
                    error={!!errors.userType}
                    helperText={errors.userType}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{
                        startAdornment: <i className="fas fa-user-tag mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                >
                    <MenuItem value="NEW" {...menuItemProps}>NEW</MenuItem>
                    <MenuItem value="RETURNEE" {...menuItemProps}>RETURNEE</MenuItem>
                </TextField>
                <TextField
                    select
                    label="Sex"
                    value={logic.sex}
                    onChange={(e) => {
                        logic.setSex(e.target.value);
                        clearErrorIfValid('sex', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('sex')}
                    error={!!errors.sex}
                    helperText={errors.sex}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{
                        // startAdornment: <i className="fas fa-venus-mars mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                >
                    <MenuItem value="MALE" {...menuItemProps}>Male</MenuItem>
                    <MenuItem value="FEMALE" {...menuItemProps}>Female</MenuItem>
                </TextField>
                <TextField
                    type='date'
                    label="birthdate"
                    value={logic.birthdate}
                    onChange={(e) => {
                        logic.setBirthdate(e.target.value);
                        clearErrorIfValid('birthdate', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('birthdate')}
                    error={!!errors.birthdate}
                    helperText={errors.birthdate}
                    fullWidth
                    {...dateFieldProps}
                    InputProps={{
                        startAdornment: <i className="fas fa-calendar mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                />
            </Box>

            {/* Civil Status and Nationality - 2 columns */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 2
            }}>
                <TextField
                    select
                    label="Civil Status"
                    value={logic.civilStatus}
                    onChange={(e) => {
                        logic.setCivilStatus(e.target.value);
                        clearErrorIfValid('civilStatus', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('civilStatus')}
                    error={!!errors.civilStatus}
                    helperText={errors.civilStatus}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{
                        // startAdornment: <i className="fas fa-ring mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                >
                    <MenuItem value="SINGLE" {...menuItemProps}>Single</MenuItem>
                    <MenuItem value="MARRIED" {...menuItemProps}>Married</MenuItem>
                    <MenuItem value="WIDOWED" {...menuItemProps}>Widowed</MenuItem>
                    <MenuItem value="DIVORCED" {...menuItemProps}>Divorced</MenuItem>
                    <MenuItem value="SEPARATED" {...menuItemProps}>Separated</MenuItem>
                </TextField>
                <TextField
                    select
                    label="Nationality"
                    value={logic.nationality}
                    onChange={(e) => {
                        logic.setNationality(e.target.value);
                        clearErrorIfValid('nationality', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('nationality')}
                    error={!!errors.nationality}
                    helperText={errors.nationality}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{
                        // startAdornment: <i className="fas fa-flag mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                    }}
                >
                    <MenuItem value="Filipino" {...menuItemProps}>Filipino</MenuItem>
                    <MenuItem value="Others" {...menuItemProps}>Others</MenuItem>
                </TextField>
                {logic.nationality === 'Others' && (
                    <TextField
                        label="Specify Nationality"
                        value={logic.nationalityOther}
                        onChange={(e) => {
                            logic.setNationalityOther(e.target.value.toLocaleUpperCase());
                            clearErrorIfValid('nationalityOther', e.target.value);
                        }}
                        onBlur={() => onFieldTouch('nationalityOther')}
                        error={!!errors.nationalityOther}
                        helperText={errors.nationalityOther}

                        fullWidth
                        {...textFieldProps}
                        InputProps={{
                            startAdornment: <i className="fas fa-globe mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                        }}
                    />
                )}
            </Box>
        </InfoCard>
    </Box>
);
// const handlebabygurl = (baby)=> {
//     alert(validator.isURL(baby));
// }
// Step 2: Contact Information
const ContactInfoStep = ({ logic, errors, onFieldTouch, clearErrorIfValid }) => (

    <Box>
        <SectionHeader icon="fas fa-phone-alt" title="Contact Numbers" subtitle="How can we reach you?" />

        <InfoCard>
            {/* Mobile Numbers - 2 columns */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 2,
                mb: 2
            }}>
                <MuiTelInput
                    label="Mobile Number 1"
                    value={logic.mobileNumber1}
                    onChange={(value) => {
                        const digits = value.replace(/\D/g, '');
                        if (digits.length === 13) return;
                        logic.setMobileNumber1(value);
                        clearErrorIfValid('mobileNumber1', value);
                    }}
                    onBlur={() => onFieldTouch('mobileNumber1')}
                    error={!!errors.mobileNumber1}
                    helperText={errors.mobileNumber1 || 'Max 10 digits'}
                    defaultCountry="PH"
                    forceCallingCode
                    fullWidth
                    slots={{
                        countrySelect: TextField,
                    }}
                    slotProps={{
                        countrySelect: {
                            variant: "outlined",
                            sx: {
                                minWidth: 110,
                                background: "#fff",
                                borderRight: "1px solid #ccc",

                                "& .MuiInputBase-root": {
                                    borderRadius: "8px 0 0 8px",
                                    paddingLeft: 1.5,
                                    height: "100%",
                                },
                            },
                        },
                    }}
                    sx={{
                        "& .MuiInputBase-root": {
                            borderRadius: "0 8px 8px 0",
                        }
                    }}
                    {...textFieldProps}
                />


                <MuiTelInput
                    label="Mobile Number 2"
                    value={logic.mobileNumber2}
                    onChange={(value, info) => {
                        const digits = value.replace(/\D/g, '');
                        if (digits.length === 13) return;
                        logic.setMobileNumber2(value);
                        clearErrorIfValid('mobileNumber2', value);
                    }}
                    onBlur={() => onFieldTouch('mobileNumber2')}
                    error={!!errors.mobileNumber2}
                    helperText={errors.mobileNumber2 || 'Max 10 digits'}
                    defaultCountry="PH"
                    forceCallingCode
                    fullWidth
                    slots={{
                        countrySelect: TextField,     // separate box for country code
                    }}
                    slotProps={{
                        countrySelect: {
                            variant: "outlined",
                            sx: {
                                minWidth: 110,
                                background: "#fff",
                                borderRight: "1px solid #ccc",
                                "& .MuiInputBase-root": {
                                    borderRadius: "8px 0 0 8px",  // left box rounded
                                    paddingLeft: 1.5,
                                    height: "100%",
                                },
                            },
                        },
                    }}
                    sx={{
                        "& .MuiInputBase-root": {
                            borderRadius: "0 8px 8px 0",       // right box rounded
                        }
                    }}
                    {...textFieldProps}
                />

            </Box>

            {/* Area Code, Landline, Facebook - Auto-fit 3 columns */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 2
            }}>
                <TextField
                    type='number'
                    label="Landline"
                    value={logic.landline}
                    onChange={(e) => logic.setLandline(e.target.value.toLocaleUpperCase())}
                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fas fa-phone mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                />
                <TextField
                    label="Facebook Account"
                    type='url'
                    value={logic.facebookAccount}
                    onChange={(e) => {
                        logic.setFacebookAccount(e.target.value);
                        clearErrorIfValid('facebookAccount', e.target.value);
                        // handlebabygurl(e.target.value);
                    }}
                    onBlur={() => onFieldTouch('facebookAccount')}
                    error={!!errors.facebookAccount}
                    helperText={errors.facebookAccount}
                    required
                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fab fa-facebook mr-2" style={{ fontSize: '12px', color: '#1877F2' }}></i> }}
                />
            </Box>
        </InfoCard>

        <SectionHeader icon="fas fa-map-marker-alt" title="Current Address" subtitle="Where do you currently reside?" />

        <InfoCard>
            {(errors.region || errors.province || errors.municipality || errors.barangay || errors.postalCode) && (
                <Box sx={{ mb: 2, p: 1.5, backgroundColor: '#ffebee', borderRadius: 1, border: '1px solid #f44336' }}>
                    <Typography sx={{ fontSize: '13px', color: '#d32f2f', fontWeight: 500 }}>
                        <i className="fas fa-exclamation-circle mr-2"></i>
                        Please complete all  address fields
                    </Typography>
                </Box>
            )}
            <PhilippinesAddressDropdown
                addressData={logic.addressData}
                setAddressData={logic.setAddressData}
                errors={errors}
                onFieldTouch={onFieldTouch}
            />
        </InfoCard>

        <SectionHeader icon="fas fa-birthdate-cake" title="Birthplace" subtitle="Where were you born?" />

        <InfoCard>
            {/* Checkbox to use same as current address */}
            <Box sx={{ mb: 2, p: 1.5, backgroundColor: '#f8f9fa', borderRadius: 1, border: '1px solid #dee2e6' }}>
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={logic.useSameAsCurrentAddress}
                            onChange={(e) => logic.handleUseSameAsCurrentAddress(e.target.checked)}
                            color="primary"
                            sx={{
                                '&.Mui-checked': { color: '#0078D4' },
                                '& .MuiSvgIcon-root': { fontSize: 20 }
                            }}
                        />
                    }
                    label={
                        <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#323130' }}>
                            <i className="fas fa-copy mr-2 text-primary"></i>
                            Use same address as current address
                        </Typography>
                    }
                />
            </Box>
            {!logic.useSameAsCurrentAddress && (errors.birthplaceRegion || errors.birthplaceProvince || errors.birthplaceMunicipality || errors.birthplaceBarangay) && (
                <Box sx={{ mb: 2, p: 1.5, backgroundColor: '#ffebee', borderRadius: 1, border: '1px solid #f44336' }}>
                    <Typography sx={{ fontSize: '13px', color: '#d32f2f', fontWeight: 500 }}>
                        <i className="fas fa-exclamation-circle mr-2"></i>
                        Please complete all  birthplace fields
                    </Typography>
                </Box>
            )}
            {!logic.useSameAsCurrentAddress && (
                <PhilippinesAddressDropdown
                    addressData={logic.birthplaceAddress}
                    setAddressData={logic.setBirthplaceAddress}
                    showHouseAndPostal={false}
                    showPostalCode={false}
                    errors={errors}
                    onFieldTouch={onFieldTouch}
                    fieldPrefix="birthplace"
                />
            )}
            {logic.useSameAsCurrentAddress && (
                <Box sx={{ p: 1.5, backgroundColor: '#e7f3ff', borderRadius: 1, border: '1px solid #0078d4' }}>
                    <Typography sx={{ fontSize: '13px', color: '#0078d4', fontWeight: 500, display: 'flex', alignItems: 'center' }}>
                        <i className="fas fa-info-circle mr-2"></i>
                        Birthplace will use the same address as your current address
                    </Typography>
                    <Typography sx={{ fontSize: '12px', color: '#323130', mt: 1, fontStyle: 'italic' }}>
                        Current address: {logic.addressData?.barangay}, {logic.addressData?.municipality}, {logic.addressData?.province}, {logic.addressData?.region}
                    </Typography>
                </Box>
            )}
        </InfoCard>
    </Box>
);

// Step 3: Contact Person
const ContactPersonStep = ({ logic, errors, onFieldTouch, clearErrorIfValid }) => (
    <Box>
        <SectionHeader icon="fas fa-user-friends" title="Emergency Contact Person" subtitle="Who should we contact in case of emergency?" />

        <InfoCard>
            {/* Name, Relationship, Address - 3 columns responsive */}
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 2,
                mb: 2
            }}>
                <TextField
                    label="Contact Person Name"
                    value={logic.CPname}
                    onChange={(e) => {
                        logic.setCPname(e.target.value.toLocaleUpperCase());
                        clearErrorIfValid('CPname', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('CPname')}
                    error={!!errors.CPname}
                    helperText={errors.CPname}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fas fa-user mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                />
                <TextField
                    select
                    label="Relationship"
                    value={logic.CPrelationship}
                    onChange={(e) => {
                        logic.setCPrelationship(e.target.value.toLocaleUpperCase());
                        clearErrorIfValid('CPrelationship', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('CPrelationship')}
                    error={!!errors.CPrelationship}
                    helperText={errors.CPrelationship}
                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fas fa-heart mr-2 text-danger" style={{ fontSize: '12px' }}></i> }}
                >
                    <MenuItem value=''>None</MenuItem>
                    <MenuItem value='PARENT'>Parent</MenuItem>
                    <MenuItem value='SON_DAUGHTER'>Son/Daughter</MenuItem>
                    <MenuItem value='SIBLING'>Sibling</MenuItem>
                    <MenuItem value='SPOUSE'>Spouse</MenuItem>
                </TextField>

                <TextField
                    label="Address"
                    value={logic.CPaddress}
                    onChange={(e) => {
                        logic.setCPaddress(e.target.value.toLocaleUpperCase());
                        clearErrorIfValid('CPaddress', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('CPaddress')}
                    error={!!errors.CPaddress}
                    helperText={errors.CPaddress}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fas fa-home mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                />
            </Box>
        </InfoCard>

        <SectionHeader icon="fas fa-address-book" title="Contact Person Details" subtitle="How can we reach them?" />

        <InfoCard>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 2,
                mb: 2
            }}>

                <MuiTelInput
                    label="Contact Person Mobile Number 1"
                    value={logic.CPmobileNumber1}
                    onChange={(value) => {
                        const digits = value.replace(/\D/g, '');
                        if (digits.length === 13) return;
                        logic.setCPmobileNumber1(value);
                        clearErrorIfValid('CPmobileNumber1', digits);
                    }}
                    onBlur={() => onFieldTouch('CPmobileNumber1')}
                    error={!!errors.CPmobileNumber1}
                    helperText={errors.CPmobileNumber1 || 'Max 10 digits'}
                    defaultCountry="PH"
                    forceCallingCode
                    fullWidth
                    slots={{
                        countrySelect: TextField,   // separate box
                    }}
                    slotProps={{
                        countrySelect: {
                            variant: "outlined",
                            sx: {
                                minWidth: 110,
                                background: "#fff",
                                borderRight: "1px solid #ccc",
                                "& .MuiInputBase-root": {
                                    borderRadius: "8px 0 0 8px",
                                    paddingLeft: 1.5,
                                    height: "100%",
                                },
                            },
                        },
                    }}
                    sx={{
                        "& .MuiInputBase-root": {
                            borderRadius: "0 8px 8px 0",
                        }
                    }}
                    {...textFieldProps}
                    inputProps={{
                        inputMode: "numeric",
                    }}
                />

                <MuiTelInput
                    label="Contact Person Mobile Number 2"
                    value={logic.CPmobileNumber2}
                    onChange={(value) => {
                        const digits = value.replace(/\D/g, '');
                        if (digits.length === 13) return;
                        logic.setCPmobileNumber2(value);
                        clearErrorIfValid('CPmobileNumber2', digits);
                    }}
                    onBlur={() => onFieldTouch('CPmobileNumber2')}
                    error={!!errors.CPmobileNumber2}
                    helperText={errors.CPmobileNumber2 || 'Max 10 digits'}
                    defaultCountry="PH"
                    forceCallingCode
                    fullWidth
                    slots={{
                        countrySelect: TextField,
                    }}
                    slotProps={{
                        countrySelect: {
                            variant: "outlined",
                            sx: {
                                minWidth: 110,
                                background: "#fff",
                                borderRight: "1px solid #ccc",
                                "& .MuiInputBase-root": {
                                    borderRadius: "8px 0 0 8px",
                                    paddingLeft: 1.5,
                                    height: "100%",
                                },
                            },
                        },
                    }}
                    sx={{
                        "& .MuiInputBase-root": {
                            borderRadius: "0 8px 8px 0",
                        }
                    }}
                    {...textFieldProps}
                    inputProps={{
                        inputMode: "numeric",
                        pattern: "[0-9]*",
                    }}
                />

            </Box>

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 2
            }}>
                <TextField
                    label="Email"
                    type="email"
                    value={logic.CPemail}
                    onChange={(e) => {
                        logic.setCPemail(e.target.value);
                        clearErrorIfValid('CPemail', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('CPemail')}
                    error={!!errors.CPemail}
                    helperText={errors.CPemail}

                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fas fa-envelope mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                />
                <TextField
                    type='number'
                    label="Telephone Number"
                    value={logic.CPtelephoneNumber}
                    onChange={(e) => logic.setCPtelephoneNumber(e.target.value)}
                    fullWidth
                    {...textFieldProps}
                    InputProps={{ startAdornment: <i className="fas fa-phone mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                />
            </Box>
        </InfoCard>
    </Box>
);

// Step 4: Educational Attainment
const EducationStep = ({ logic, errors, onFieldTouch, clearErrorIfValid }) => (
    <Box>
        <SectionHeader icon="fas fa-graduation-cap" title="Educational Background" subtitle="Tell us about your educational qualifications" />

        <InfoCard>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: {
                    xs: '1fr',
                    sm: '1fr',
                    md: '4fr',
                    lg: '4fr 4fr 4fr',
                    xl: '6fr 2fr 2fr',
                },
                gap: 2
            }}>
                <Autocomplete
                    options={schools}
                    getOptionLabel={(school) => `${school.school_name} - ${school.school_address}`}
                    value={schools.find(school => school.id === logic.SchoolName) || null}
                    onChange={(event, newValue) => {
                        const schoolId = newValue ? newValue.id : '';
                        logic.setSchoolName(schoolId);
                        clearErrorIfValid('SchoolName', schoolId);
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            size='small'
                            label="Search School"
                            error={!!errors.SchoolName}
                            helperText={errors.SchoolName}

                        />
                    )}
                />
                <Autocomplete
                    options={courses}
                    getOptionLabel={(course) => course.course_name}
                    value={courses.find(course => course.id === logic.CourseTaken) || null}
                    onChange={(event, newValue) => {
                        const courseId = newValue ? newValue.id : '';
                        logic.setCourseTaken(courseId);
                        clearErrorIfValid('CourseTaken', courseId);
                    }}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            size='small'
                            label="Search Courses"
                            error={!!errors.CourseTaken}
                            helperText={errors.CourseTaken}

                        />
                    )}
                />

                <TextField
                    size='small'
                    select
                    label="Year Graduated"
                    value={logic.YearGraduated}
                    onChange={(e) => {
                        logic.setYearGraduated(e.target.value);
                        clearErrorIfValid('YearGraduated', e.target.value);
                    }}
                    onBlur={() => onFieldTouch('YearGraduated')}
                    error={!!errors.YearGraduated}
                    helperText={errors.YearGraduated ? errors.YearGraduated : ''}

                    fullWidth
                >
                    {years.map((year) => (
                        <MenuItem key={year} value={year}>
                            {year}
                        </MenuItem>
                    ))}

                </TextField>
            </Box>
        </InfoCard>
    </Box>
);

// Step 5: Shipboard Experience
const ShipboardStep = ({ logic, errors, onFieldTouch, clearErrorIfValid }) => (
    <Box>
        <SectionHeader icon="fas fa-ship" title="Shipboard Experience" subtitle="Do you have any previous maritime work experience?" />

        <InfoCard>
            <FormControl component="fieldset" fullWidth>
                <FormLabel {...radioGroupLabelProps} sx={{ mb: 1.5 }}>
                    <i className="fas fa-anchor mr-2 text-primary"></i>
                    Experience Status
                </FormLabel>
                <RadioGroup value={logic.shipboardExperience} onChange={(e) => logic.setShipboardExperience(e.target.value)} sx={{ pl: 3 }}>
                    <FormControlLabel value="WithShipboardExperience" control={<Radio {...radioProps} />} label={<span style={radioLabelProps.sx}><i className="fas fa-check-circle text-success mr-1"></i> With Shipboard Experience</span>} />
                    <FormControlLabel value="NoShipboardExperience" control={<Radio {...radioProps} />} label={<span style={radioLabelProps.sx}><i className="fas fa-times-circle text-muted mr-1"></i> No Shipboard Experience</span>} />
                </RadioGroup>
            </FormControl>
        </InfoCard>

        {logic.shipboardExperience === 'WithShipboardExperience' && (
            <>
                <SectionHeader icon="fas fa-certificate" title="Latest Shipboard Details" subtitle="Provide information about your most recent maritime experience" />

                <InfoCard>
                    {/* License, Rank, Disembarkation - flexible 2-3 columns */}
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                        gap: 2,
                        mb: 2
                    }}>
                        <TextField
                            label="License"
                            value={logic.license}
                            onChange={(e) => {
                                logic.setLicense(e.target.value.toLocaleUpperCase());
                                clearErrorIfValid('license', e.target.value);
                            }}
                            onBlur={() => onFieldTouch('license')}
                            error={!!errors.license}
                            helperText={errors.license}

                            fullWidth
                            {...textFieldProps}
                            InputProps={{ startAdornment: <i className="fas fa-id-card mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                        />
                        <TextField
                            label="Rank"
                            value={logic.rank}
                            onChange={(e) => {
                                logic.setRank(e.target.value.toLocaleUpperCase());
                                clearErrorIfValid('rank', e.target.value);
                            }}
                            onBlur={() => onFieldTouch('rank')}
                            error={!!errors.rank}
                            helperText={errors.rank}

                            fullWidth
                            {...textFieldProps}
                            InputProps={{ startAdornment: <i className="fas fa-user-tie mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                        />
                        <TextField
                            type='date'
                            label="Date of Disembarkation"
                            value={logic.disembarkation}
                            onChange={(e) => {
                                logic.setDisembarkation(e.target.value);
                                clearErrorIfValid('disembarkation', e.target.value);
                            }}
                            onBlur={() => onFieldTouch('disembarkation')}
                            error={!!errors.disembarkation}
                            helperText={errors.disembarkation}
                            fullWidth
                            {...dateFieldProps}
                            InputProps={{

                                startAdornment: <i className="fas fa-calendar mr-2 text-muted" style={{ fontSize: '12px' }}></i>
                            }}
                        />
                    </Box>

                    {/* Shipping Principal and Manning Company - 2 columns */}
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: 2,
                        mb: 2
                    }}>
                        <TextField
                            label="Shipping Principal"
                            value={logic.ShippingPrincipal}
                            onChange={(e) => {
                                logic.setShippingPrincipal(e.target.value.toLocaleUpperCase());
                                clearErrorIfValid('ShippingPrincipal', e.target.value);
                            }}
                            onBlur={() => onFieldTouch('ShippingPrincipal')}
                            error={!!errors.ShippingPrincipal}
                            helperText={errors.ShippingPrincipal}

                            fullWidth
                            {...textFieldProps}
                            InputProps={{ startAdornment: <i className="fas fa-building mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                        />
                        <TextField
                            label="Manning Company"
                            value={logic.ManningCompany}
                            onChange={(e) => {
                                logic.setManningCompany(e.target.value.toLocaleUpperCase());
                                clearErrorIfValid('ManningCompany', e.target.value);
                            }}
                            onBlur={() => onFieldTouch('ManningCompany')}
                            error={!!errors.ManningCompany}
                            helperText={errors.ManningCompany}

                            fullWidth
                            {...textFieldProps}
                            InputProps={{ startAdornment: <i className="fas fa-briefcase mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                        />
                    </Box>

                    {/* Optional Fields - 2 columns */}
                    <Box sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                        gap: 2
                    }}>
                        <TextField
                            type='number'
                            label="Landline Number (Optional)"
                            value={logic.LandlineNumber}
                            onChange={(e) => logic.setLandlineNumber(e.target.value)}
                            fullWidth
                            {...textFieldProps}
                            InputProps={{ startAdornment: <i className="fas fa-phone mr-2 text-muted" style={{ fontSize: '12px' }}></i> }}
                        />
                        <MuiTelInput
                            label="Mobile Number"
                            value={logic.LSEMobileNumber}
                            onChange={(value) => {
                                const digits = value.replace(/\D/g, '');
                                if (digits.length === 13) return;
                                logic.setLSEMobileNumber(value);
                            }}
                            helperText={errors.CPmobileNumber1 || 'Max 10 digits'}
                            defaultCountry="PH"
                            forceCallingCode
                            fullWidth
                            slots={{
                                countrySelect: TextField,   // separate box
                            }}
                            slotProps={{
                                countrySelect: {
                                    variant: "outlined",
                                    sx: {
                                        minWidth: 110,
                                        background: "#fff",
                                        borderRight: "1px solid #ccc",
                                        "& .MuiInputBase-root": {
                                            borderRadius: "8px 0 0 8px",
                                            paddingLeft: 1.5,
                                            height: "100%",
                                        },
                                    },
                                },
                            }}
                            sx={{
                                "& .MuiInputBase-root": {
                                    borderRadius: "0 8px 8px 0",
                                }
                            }}
                            {...textFieldProps}
                            inputProps={{
                                inputMode: "numeric",
                            }}
                        />
                    </Box>
                </InfoCard>
            </>
        )}
    </Box>
);

// Step 6: Documents
const DocumentsStep = ({ logic, errors, onFieldTouch, clearErrorIfValid, isLoading }) => (
    <Box>
        <SectionHeader icon="fas fa-folder-open" title=" Documents" subtitle="Upload all necessary documents for your registration" />

        <InfoCard>
            <Box sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                gap: 2
            }}>
                {Array.isArray(logic.req) && logic.req.map((data, index) => (
                    <DragDropFileInput
                        key={data.id}
                        id={data.id}
                        label={
                            <>
                                <span>
                                    {data.name}{' '}
                                    {logic.req[index].isRequired === 'YES' ? (
                                        <span className="text-danger">*</span>
                                    ) : (
                                        <span className="text-primary">(optional)</span>
                                    )}
                                </span>
                                <br />

                            </>
                        }
                        description={`${ logic.req[index].description }`}
                        onChange={(e) => {
                            logic.CheckUploadedAvatar(e, data.id);
                        }}
                        fileName={logic.requirementFileName?.[data.id] || ''}
                        filePreviewUrl={logic.requirementURL?.[data.id] || ''}
                    />
                ))}
            </Box>
        </InfoCard>
    </Box>
);

export default PersonalInfoStepper;