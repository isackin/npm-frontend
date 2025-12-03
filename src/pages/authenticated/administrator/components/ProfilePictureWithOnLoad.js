import { CircularProgress } from "@mui/material";
import { useState } from "react";

const ProfilePictureWithOnLoad = ({ src, alt, height = '30' }) => {
    const [isProfilePictureLoaded, setIsProfilePictureLoaded] = useState(false);
    
    return (
        <>
            <a href={src} className={!isProfilePictureLoaded ? 'sr-only' : ''} target="_blank">
                <img src={src} loading='lazy' alt={alt} onLoad={() => setIsProfilePictureLoaded(true)} className="rounded-circle elevation-1" height={height} />
            </a>
            { !isProfilePictureLoaded && <CircularProgress size="20px" /> }
        </>
    )
}

export default ProfilePictureWithOnLoad;