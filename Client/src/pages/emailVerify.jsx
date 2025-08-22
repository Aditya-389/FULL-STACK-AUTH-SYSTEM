import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { useContext, useEffect, useRef } from "react";
import axios from "axios";
import AppContext from "../context/AppContext";
import { toast } from "react-toastify";


export default function EmailVerify() {
    axios.defaults.withCredentials = true;

    const navigate = useNavigate();
    const inputRefs = useRef([]);
    const {backendUrl, isLoggedin, userData, getUserData} = useContext(AppContext);

    function setInputRef(index, number) {
        inputRefs.current[index] = number;
    }

    function handleInput(index, event) {
        if(event.target.value.length > 0 && index < inputRefs.current.length-1) {
            inputRefs.current[index+1].focus();
        }
    }

    function handleKeyDown(index, event) {
        if(event.key === 'Backspace' && event.target.value === '' && index > 0) {
            inputRefs.current[index-1].focus();
        }
    }

    function handlePaste(event) {
        const paste = event.clipboardData.getData('text');
        const pasteArray = paste.split('');
        pasteArray.forEach((char, index) => {
            if(inputRefs.current[index]) {
                inputRefs.current[index].value = char;
            }
        });
    }

    async function onSubmitHandler(event) {
        try {
            event.preventDefault();
            const otpArray = inputRefs.current.map((event) => event.value);
            const OTP = otpArray.join('');

            const {data} = await axios.post(backendUrl + '/verify-account', {OTP});

            if(data.success) {
                toast.success(data.message);
                getUserData();
                navigate('/');
            }
            else {
                toast.error(data.message);
            }
        }catch(error) {
            toast.error("Some error occured while submiting form")
        }
    }
    

    useEffect(() => {
        isLoggedin && userData && userData.isAccountVerified && navigate('/');
    },[isLoggedin, userData]);
    
    return (
        <div className="flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-200 to-purple-400">
            <img 
                onClick={()=>navigate('/')}
                className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
                src={assets.logo} alt="" 
            />

            <form className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm" onSubmit={onSubmitHandler}>
                <h1 className="text-white text-2xl font-semibold text-center mb-4">Email Verify OTP</h1>
                <p className="text-center mb-6 text-indigo-300">Enter the 6-digit code sent to your email id.</p>

                <div className="flex justify-between mb-8" onPaste={handlePaste}>
                    {
                        Array(6).fill(0).map((_, index) => (
                            <input 
                            className="w-12 h-12 bg-[#333A5C] text-white text-center text-xl rounded-md"
                            type="text" 
                            maxLength={1} 
                            key={index} 
                            ref={number => setInputRef(index, number)}
                            onInput={(event)=>handleInput(index, event)}
                            onKeyDown={(event)=>handleKeyDown(index, event)}
                            required
                            
                            />
                        ))
                    }
                </div>
                <button className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full hover:from-indigo-400 hover:to-indigo-700">
                    Verify Email
                </button>
            </form>
        </div>
    )
}