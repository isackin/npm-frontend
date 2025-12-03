const useSystemURLCon = () => {
    const url = "http://192.168.110.44:8000/api";
    const urlWithoutToken = "http://192.168.110.44:8000";
    
    return { url, urlWithoutToken };
}

export default useSystemURLCon;