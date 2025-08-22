import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";


const AppContext = createContext();

axios.defaults.withCredentials = true;

export function AppContextProvider(props) {
    const backendUrl = import.meta.env.VITE_BACKEND_URL;
    const [isLoggedin, setIsLoggedin] = useState(false);
    const [userData, setUserData] = useState(false);

    const getUserData = async () => {
        try {
            const {data} = await axios.get(backendUrl + '/get-details');
            data.success ? setUserData(data.userData) : toast.error(data.message);
        }catch(error) {
            toast.error(error.message);
        }
    }

    const getAuthState = async() => {
        try {
            //axios.defaults.withCredentials = true;
            const {data} = await axios.get(backendUrl + '/is-auth');
            if(data.success) {
                setIsLoggedin(true);
                getUserData();
            }
        }catch(error) {
            toast.error("Please Login");
        }
    }

    useEffect(() => {
        getAuthState();
    }, []);


    const value = {
        backendUrl,
        isLoggedin, setIsLoggedin,
        userData, setUserData,
        getUserData
    }
    return (
        <AppContext.Provider value={value}>
            {props.children}
        </AppContext.Provider>
    )
}

export default AppContext;