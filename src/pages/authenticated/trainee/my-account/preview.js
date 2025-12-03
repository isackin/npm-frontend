import { Accordion, accordionClasses, AccordionDetails, accordionDetailsClasses, AccordionSummary, Box, Divider, Fade, Paper, TextField, Typography } from "@mui/material";
import PageName from "../../components/PageName";
import { useEffect, useState } from "react";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import axios from "axios";
import useSystemURLCon from "../../../../hooks/useSystemURLCon";
import useGetToken from "../../../../hooks/useGetToken";
import PhilippinesAddressDropdown from "./PhilippinesAddressDropdown";
import PersonIcon from '@mui/icons-material/Person';
import DragDropFileInput from "../../components/DragDropFileInput";
import EmailIcon from '@mui/icons-material/Email';
import ContactPageIcon from '@mui/icons-material/ContactPage';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import AnchorIcon from '@mui/icons-material/Anchor';
import FolderIcon from '@mui/icons-material/Folder';



// Reusable Section Header Component
const SectionHeader = ({ icon, title, subtitle }) => (
    <Box sx={{ mb: 1.5 }}>
        <Typography sx={{ fontSize: '15px', fontWeight: 600, color: '#323130', display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <i className={`${icon} text-primary`} style={{ fontSize: '16px' }}></i>
            {title}
        </Typography>
        {subtitle && (
            <Typography sx={{ fontSize: '12px', color: '#605E5C', pl: 3 }}>
                {subtitle}
            </Typography>
        )}
        {/* <Divider sx={{ mt: 1.5, borderColor: '#E1DFDD' }} /> */}
    </Box>
);
// Info Card Wrapper
const InfoCard = ({ children, elevation = 0 }) => (
    <Paper elevation={elevation} className="info-card-transition" sx={{ p: { xs: 2, md: 2.5 }, mb: 1, border: '1px solid #E1DFDD', borderRadius: '4px', backgroundColor: '#FAFAFA' }}>
        {children}
    </Paper>
);
const Preview = ({logic}) => {
    const [expanded, setExpanded] = useState('1');
    const {} = useSystemURLCon();

    return (
        <>
        <div>
            <Accordion
                disableGutters
                expanded={expanded === '1'}
                onClick={() => setExpanded('1')}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.25rem' }} />}
                    aria-controls="panel1-content"
                    id="panel1-header"
                    className="border-bottom"
                    >
                    <Typography 
                        component="span" 
                        sx={{ 
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        fontWeight: 700,
                        fontSize: '1.05rem',
                        color: 'grey.900',
                        transition: 'color 0.3s ease'
                        }}
                    >
                        <PersonIcon 
                        sx={{ 
                            fontSize: '1.25rem'
                        }} 
                        />
                        Personal Information
                    </Typography>
                </AccordionSummary>
                
                <AccordionDetails>
                    <Typography>
                        <SectionHeader icon="fas fa-user-circle" title="Personal Information" subtitle="Your basic personal details" />
                            <InfoCard>
                                <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                    gap: 2,
                                    mb: 2
                                }}>
                                    <TextField 
                                        value={logic.firstName} 
                                        label="First Name"
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Middle Name" 
                                        size="small"
                                        value={logic.middlename} 
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Last Name"
                                        size="small"
                                        value={logic.lastName} 
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Suffix"
                                        size="small"
                                        value={logic.suffix} 
                                        fullWidth
                                        readOnly
                                    />
                                </Box>
                                <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                                    gap: 2
                                }}>
                                    <TextField 
                                        label="Email"
                                        size="small"
                                        value={logic.email} 
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="SRN Number"
                                        size="small"
                                        value={logic.srn} 
                                        fullWidth
                                        readOnly
                                    />
                                </Box>
                            </InfoCard>
                        <SectionHeader icon="fas fa-id-card" title="Demographics" subtitle="Date of birth and identification details" />
                        <InfoCard>
                            <Box sx={{ 
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: 2,
                                mb: 2
                            }}>
                                <TextField 
                                    label="User Type"
                                    size="small"
                                    value={logic.userType} 
                                    fullWidth
                                    readOnly
                                />
                                <TextField 
                                    label="Gender"
                                    size="small"
                                    value={logic.sex} 
                                    fullWidth
                                    readOnly
                                />
                                <TextField 
                                    label="Date of Birth"
                                    size="small"
                                    value={logic.birthdate} 
                                    fullWidth
                                    readOnly
                                />
                            </Box>
                            <Box sx={{ 
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                gap: 2
                            }}>
                                <TextField 
                                    label="Civil Status"
                                    size="small"
                                    value={logic.civilStatus} 
                                    fullWidth
                                    readOnly
                                />
{logic.nationality === "Filipino" &&
                                <TextField 
                                    label="Nationality"
                                    size="small"
                                    value={logic.nationality} 
                                    fullWidth
                                    readOnly
                                />
}
                                <TextField 
                                    label="Nationality"
                                    size="small"
                                    value={logic.nationalityOther} 
                                    fullWidth
                                    readOnly
                                />
                            </Box>
                        </InfoCard>
                    </Typography>
                </AccordionDetails>
            </Accordion>

            <Accordion 
                disableGutters
                expanded={expanded === '2'}
                onClick={() => setExpanded('2')}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.25rem' }} />}
                    aria-controls="panel2-content"
                    id="panel2-header"
                    className="border-bottom"
                    >
                    <Typography 
                        component="span" 
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: 'grey.900',
                            transition: 'color 0.3s ease'
                        }}
                    >
                        <EmailIcon sx={{ fontSize: '1.25rem' }} />
                        Contact Information
                    </Typography>
                </AccordionSummary>

                <AccordionDetails>
                    <Typography>
                        <SectionHeader icon="fas fa-phone-alt" title="Contact Numbers" subtitle="How can we reach you?" />
                            <InfoCard>
                            <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                    gap: 2,
                                    mb: 2
                                }}>
                                    <TextField 
                                        label="Mobile Number 1"
                                        size="small"
                                        value={logic.mobileNumber1} 
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Mobile Number 2"
                                        size="small"
                                        value={logic.mobileNumber2} 
                                        fullWidth
                                        readOnly
                                    />
                            </Box>
                            <Box sx={{ 
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                gap: 2
                            }}>
                                <TextField 
                                    label="Area Code" 
                                    value={logic.areaCode}
                                    size="small"
                                    fullWidth
                                    readOnly
                                />
                                <TextField 
                                    label="Landline" 
                                    value={logic.landline} 
                                    size="small"
                                    fullWidth
                                    readOnly
                                />
                                <TextField 
                                    label="Facebook Account" 
                                    value={logic.facebookAccount} 
                                    size="small"
                                    fullWidth
                                    readOnly
                                />
                            </Box>
                            </InfoCard>
                        <SectionHeader icon="fas fa-map-marker-alt" title="Current Address" subtitle="Where do you currently reside?" />
                            <InfoCard>
                                <Box sx={{ 
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                        gap: 2,
                                        mb: 2
                                    }}>
                                        <TextField 
                                            label="House No."
                                            size="small"
                                            value={logic.addressData?.houseNo} 
                                            fullWidth
                                            readOnly
                                        />
                                </Box>
                                <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                    gap: 2,
                                    mb: 2
                                }}>
                                    <TextField 
                                        label="Region" 
                                        value={logic.addressData?.region} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Province" 
                                        value={logic.addressData?.province} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Municipality" 
                                        value={logic.addressData?.municipality}  
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                </Box>
                                <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                    gap: 2
                                }}>
                                    <TextField 
                                        label="Barangay" 
                                        value={logic.addressData?.barangay}
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Zip Code" 
                                        value={logic.addressData?.postalCode} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                </Box>
                            </InfoCard>
                        <SectionHeader icon="fas fa-birthdate-cake" title="Birthplace" subtitle="Where were you born?" />
                        <InfoCard>
                                <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                    gap: 2,
                                    mb: 2
                                }}>
                                    <TextField 
                                        label="Region" 
                                        value={logic.birthplaceAddress?.region} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Province" 
                                        value={logic.birthplaceAddress?.province} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Municipality" 
                                        value={logic.birthplaceAddress?.municipality}  
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    
                                    <TextField 
                                        label="Barangay" 
                                        value={logic.birthplaceAddress?.barangay}
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                </Box>
                            </InfoCard>
                    </Typography>
                </AccordionDetails>
            </Accordion>

            <Accordion 
                disableGutters
                expanded={expanded === '3'}
                onClick={() => setExpanded("3")}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.25rem' }} />}
                    aria-controls="panel3-content"
                    id="panel3-header"
                    className="border-bottom"         
                    >
                    <Typography 
                        component="span" 
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: 'grey.900',
                            transition: 'color 0.3s ease'
                        }}
                    >
                        <ContactPageIcon 
                            sx={{ 
                                fontSize: '1.25rem'
                            }} 
                        />
                        Contact Person
                    </Typography>
                </AccordionSummary>
                
                <AccordionDetails>
                    <Typography>
                        <SectionHeader icon="fas fa-user-friends" title="Emergency Contact Person" subtitle="Who should we contact in case of emergency?" />
                            <InfoCard>
                                <Box sx={{ 
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                                    gap: 2
                                }}>
                                    <TextField 
                                        label="Contact Person Name" 
                                        value={logic.CPname} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Relationship" 
                                        value={logic.CPrelationship} 
                                        size="small"
                                        fullWidth
                                        readOnly
                                    />
                                    <TextField 
                                        label="Address" 
                                        value={logic.CPaddress} 
                                        size="small"
                                        fullWidth
                                        readOnly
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
                                <TextField 
                                    label="Contact Person Mobile Number 1" 
                                    value={logic.CPmobileNumber1}  
                                    size="small"
                                    fullWidth
                                    readOnly
                                />
                                <TextField 
                                    label="Contact Person Mobile Number 2" 
                                    value={logic.CPmobileNumber2} 
                                    size="small"
                                    fullWidth
                                    readOnly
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
                                    size="small"
                                    readOnly
                                />
                                <TextField 
                                    size="small"
                                    label="Telephone Number" 
                                    value={logic.CPtelephoneNumber}  
                                    readOnly
                                />
                            </Box>
                        </InfoCard>
                    </Typography>
                </AccordionDetails>
            </Accordion>

            <Accordion 
                disableGutters
                expanded={expanded === '4'}
                onClick={() => setExpanded("4")}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.25rem' }} />}
                    aria-controls="panel4-content"
                    id="panel4-header"    
                    className="border-bottom"               
                >
                    <Typography 
                        component="span" 
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: 'grey.900',
                            transition: 'color 0.3s ease'
                        }}
                    >
                        <MenuBookIcon 
                            sx={{ 
                                fontSize: '1.25rem'
                            }} 
                        />
                        Educational Attainment
                    </Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Typography>
                        <InfoCard>
                            <SectionHeader icon="fas fa-graduation-cap" title="Educational Background" subtitle="Tell us about your educational qualifications" />
                            <Box sx={{ 
                                display: 'grid',
                                gridTemplateColumns: '8fr 4fr 2fr',
                                gap: 2,
                                mb: 2
                            }}>
                                <TextField 
                                    size="small"
                                    label="School Attended"
                                    value={logic.SchoolandAddress}
                                    readOnly
                                />
                                <TextField 
                                    size="small"
                                    label="Course Taken"
                                    value={logic.CourseName}
                                    readOnly
                                />
                                <TextField 
                                    size="small"
                                    label="Year Graduated"
                                    value={logic.YearGraduated}
                                    readOnly
                                />
                            </Box>
                        </InfoCard>
                    </Typography>
                </AccordionDetails>
            </Accordion>

            <Accordion 
                disableGutters
                expanded={expanded === '5'}
                onClick={() => setExpanded("5")}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.25rem' }} />}
                    aria-controls="panel5-content"
                    id="panel5-header"   
                    className="border-bottom"              
                >
                    <Typography 
                        component="span" 
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: 'grey.900',
                            transition: 'color 0.3s ease'
                        }}
                    >
                        <AnchorIcon 
                            sx={{ 
                                fontSize: '1.25rem'
                            }} 
                        />
                        Shipboard Experience
                    </Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Typography>
                        <InfoCard>
{logic.shipboardExperience === 'With Shipboard Experience' && 
<>
                            <SectionHeader icon="fas fa-ship" title="Shipboard Experience" subtitle="Do you have any previous maritime work experience?" />
                                <InfoCard>
                                    <Box sx={{ 
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: 2,
                                        mb: 2
                                    }}> 
                                        <TextField 
                                            size="small"
                                            label="License" 
                                            value={logic.license}
                                            readOnly
                                        />
                                        <TextField 
                                            size="small"
                                            label="Rank" 
                                            value={logic.rank} 
                                            readOnly
                                        />
                                        <TextField 
                                            size="small"
                                            label="Date of Disembarkation" 
                                            value={logic.disembarkation} 
                                            readOnly
                                        />
                                    </Box>
                                </InfoCard>
                            <SectionHeader icon="fas fa-certificate" title="Latest Shipboard Details" subtitle="Provide information about your most recent maritime experience" />
                                <InfoCard>
                                    <Box sx={{ 
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                        gap: 2,
                                        mb: 2
                                    }}> 
                                        <TextField 
                                            size="small"
                                            label="Shipping Principal" 
                                            value={logic.ShippingPrincipal}
                                            readOnly
                                        />
                                        <TextField 
                                            size="small"
                                            label="Manning Company" 
                                            value={logic.ManningCompany} 
                                            readOnly
                                        />
                                        <TextField 
                                            size="small"
                                            label="Date of Disembarkation" 
                                            value={logic.disembarkation} 
                                            readOnly
                                        />
                                    </Box>
                                    <Box sx={{ 
                                        display: 'grid',
                                        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                                        gap: 2
                                    }}>
                                        <TextField 
                                            size="small"
                                            label="Landline Number (Optional)" 
                                            value={logic.LandlineNumber} 
                                            readOnly
                                        />
                                        <TextField 
                                            size="small"
                                            label="Mobile Number (Optional)" 
                                            value={logic.LSEMobileNumber}
                                            readOnly
                                        />
                                    </Box>
                                </InfoCard>
</> 
}<strong>No Shipboard Experience</strong>
                        </InfoCard>
                    </Typography>
                </AccordionDetails>
            </Accordion>

            <Accordion 
                disableGutters
                expanded={expanded === '6'}
                onClick={() => setExpanded("6")}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon sx={{ fontSize: '1.25rem' }} />}
                    aria-controls="panel6-content"
                    id="panel6-header"
                    className="border-bottom"  
                >
                    <Typography 
                        component="span" 
                        sx={{ 
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            fontWeight: 700,
                            fontSize: '1.05rem',
                            color: 'grey.900',
                            transition: 'color 0.3s ease'
                        }}
                    >
                        <FolderIcon 
                            sx={{
                                fontSize: '1.25rem'
                            }} 
                        />
                        Documents
                    </Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <SectionHeader icon="fas fa-folder-open" title="Required Documents" subtitle="Upload all necessary documents for your registration" />
                        <InfoCard>
                            <Box sx={{ 
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                                gap: 2
                            }}>
                                <DragDropFileInput
                                    label="Signature *"
                                    value={logic.signatureFile}
                                    size="small"
                                    disabled
                                    fileName={logic.signatureFileName}
                                    filePreviewUrl={logic.signatureFileUrl}
                                />
                                <DragDropFileInput 
                                    label="1.5x1.5 ID Picture *" 
                                    value={logic.IDPicture}
                                    size="small"
                                    disabled
                                    fileName={logic.IDPictureFileName}
                                    filePreviewUrl={logic.IDPictureFileUrl}
                                />
                                <DragDropFileInput 
                                    label="SRN Screenshot *"
                                    value={logic.SRNFile}
                                    size="small"
                                    disabled
                                    fileName={logic.SRNFileName}
                                    filePreviewUrl={logic.SRNFileUrl}
                                />
                                <DragDropFileInput 
                                    label="Sea Service Book *"
                                    value={logic.seamansBook}
                                    size="small"
                                    disabled
                                    fileName={logic.seamansBookFileName}
                                    filePreviewUrl={logic.seamansBookFileUrl}
                                />
                            </Box>
                        </InfoCard>
                    <SectionHeader icon="fas fa-file-alt" title="Other Documents" subtitle="Additional supporting documents" />
                        <InfoCard>
                            <Box sx={{ 
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                                gap: 2
                            }}>
                                <DragDropFileInput
                                    label="Last Disembarkation"
                                    value={logic.lastDisembarkation}
                                    size="small"
                                    disabled
                                    fileName={logic.lastDisembarkationFileName}
                                    filePreviewUrl={logic.lastDisembarkationFileUrl}
                                />
                                <DragDropFileInput 
                                    value={logic.marinaLicense}
                                    accept=".png, .jpg, .jpeg, .pdf"
                                    label="Marina License"
                                    size="small"
                                    disabled
                                    fileName={logic.licenseFileName}
                                    filePreviewUrl={logic.licenseFileUrl}
                                />
                            </Box>
                        </InfoCard>
                </AccordionDetails>
            </Accordion>
        </div>
        </>
    )
}

export default Preview;