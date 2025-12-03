const WelcomeGreeting = ({ name }) => {
    const currentHour = new Date().getHours();
    let greeting = "";
    if (currentHour < 12) { greeting = "GOOD MORNING"; } 
    else if (currentHour < 18) { greeting = "GOOD AFTERNOON"; } 
    else { greeting = "GOOD EVENING"; }

    return (
        <>
            <span className="greeting">{ greeting },</span> { name }!
        </>
    )
}

export default WelcomeGreeting;