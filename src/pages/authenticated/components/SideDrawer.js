import { Box, ClickAwayListener, Divider, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import { useEffect, useState } from 'react';

const SideDrawer = ({ anchor, id, openDrawerId, callbackFunction, menuItems }) => {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        setIsOpen(openDrawerId === id);
    }, [openDrawerId, id]);

    const toggleClose = () => {
        callbackFunction('');
        setIsOpen(false);
    }
    
    const DrawerList = (
        <Box sx={{ width: 300 }} role="presentation">
            <List>
                {
                    menuItems.map((menu, index) => (
                        <>  
                            <ListItem key={index} disablePadding>
                                <ListItemButton data-toggle={menu['data-toggle']} data-target={menu['data-target']} onClick={() => toggleClose()}>
                                    { menu['icon'] && <ListItemIcon>
                                        <span className="material-icons-outlined">{menu['icon']}</span>
                                    </ListItemIcon> }
                                    <ListItemText 
                                        className={`text-${menu['textColor']}`}
                                        primary={menu['label']} 
                                    />
                                </ListItemButton>
                            </ListItem> 

                            { index !== menuItems.length - 1 && <Divider /> } 
                        </>
                    ))
                }
            </List>
        </Box>
    );


    return (
        <>
            <Drawer
                slotProps={{
                    backdrop: { invisible: true }
                }}
                elevation={2}
                id={id}
                anchor={anchor}
                open={isOpen}
                onClose={() => toggleClose()}
            >
                { DrawerList }
            </Drawer>
        </>
    )
}

export default SideDrawer;