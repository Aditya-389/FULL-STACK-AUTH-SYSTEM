import { useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";
import { useContext, useRef, useState } from "react";
import {Eye, EyeOff} from "lucide-react"
import AppContext from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";



export default function ResetPassword() {
    
    const {backendUrl} = useContext(AppContext);
    axios.defaults.withCredentials = true;

    const navigate = useNavigate();
    const inputRefs = useRef([]);
    const[email, setEmail] = useState('');
    const[newPassword, setNewPassword] = useState('');
    const[showPassword, setShowPassword] = useState(false);
    const[isEmailSent, setIsEmailSent] = useState(false);
    const[otp, setOTP] = useState(0);
    const[isOTPSubmitted, setIsOTPSubmitted] = useState(false);

    function handleEmail(event) {
        setEmail(event.target.value);
    }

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

    function handlePassword(event) {
        setNewPassword(event.target.value);
    }

    async function onSubmitEmail(event) {
        try{
            event.preventDefault();
            const {data} = await axios.post(backendUrl + '/send-reset-otp', {email});
            data.success ? toast.success(data.message) : toast.error(data.message);
            data.success && setIsEmailSent(true);

        }catch(error) {
            toast.error("Some error occure while submiting email form");
        }
    }

    async function onSunbmitOTP(event) {
        try{
            event.preventDefault(event);
            const OtpArray = inputRefs.current.map((event) => event.value)
            setOTP(OtpArray.join(''));
            setIsOTPSubmitted(true);

        }catch(error) {
            toast.error("Some error occure while submiting OTP form");
        }
    }

    async function onSubmitNewPassword(event) {
        try {
            event.preventDefault();
            const {data} = await axios.post(backendUrl + '/reset-password', {email, otp, newPassword});
            data.success ? toast.success(data.message) : toast.error(data.message);
            data.success && navigate('/login');
        }catch(error) {
            toast.error(error.message);
        }
    }


    return (
        <div className="flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-200 to-purple-400">
            <img 
                onClick={()=>navigate('/')}
                className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
                src={assets.logo} alt="" 
            />

            {
                !isEmailSent 
                    &&
                <form className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm" onSubmit={onSubmitEmail}>

                    <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset Password</h1>
                    <p className="text-center mb-6 text-indigo-300">Enter your registered email address</p>

                    <div className="mb-4 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                        <img 
                            src={assets.mail_icon} alt="" 
                        />
                        <input 
                            className="bg-transparent outline-none text-white"
                            type="email" 
                            placeholder="Email id"
                            onChange={handleEmail}
                            value={email}
                            required
                        />
                    </div>

                    <button className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full hover:from-indigo-400 hover:to-indigo-700">
                        Submit
                    </button>
                </form> 
            }
            

            {/* New form for addding the OTP */}

            {
                !isOTPSubmitted && isEmailSent
                    &&
                <form className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm" onSubmit={onSunbmitOTP}>
                    <h1 className="text-white text-2xl font-semibold text-center mb-4">Reset Password OTP</h1>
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
                        Submit
                    </button>
                </form>
            }
            

            {/* New password form */}

            {
                isOTPSubmitted && isEmailSent &&
                <form className="bg-slate-900 p-8 rounded-lg shadow-lg w-96 text-sm" onSubmit={onSubmitNewPassword}>

                    <h1 className="text-white text-2xl font-semibold text-center mb-4">New Password</h1>
                    <p className="text-center mb-6 text-indigo-300">Enter the new password.</p>

                    <div className="mb-4 flex items-center justify-between gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                        <img 
                            src={assets.lock_icon} alt="" 
                        />
                        <input 
                            className="bg-transparent outline-none text-white"
                            type={showPassword ? "text" : "password"} 
                            placeholder="Enter Password"
                            onChange={handlePassword}
                            value={newPassword}
                            required
                        />
                        {
                            showPassword ? (
                                <EyeOff 
                                    className="text-white cursor-pointer"
                                    size={20}
                                    onClick={()=>setShowPassword(!showPassword)}
                                />
                                ) : (
                                    <Eye 
                                        className="text-white cursor-pointer"
                                        size={20}
                                        onClick={()=>setShowPassword(!showPassword)}
                                    />
                                )
                            }
                    </div>

                    <button className="w-full py-3 bg-gradient-to-r from-indigo-500 to-indigo-900 text-white rounded-full hover:from-indigo-400 hover:to-indigo-700">
                        Submit
                    </button>
                </form>
            }
            
        </div>
    )
}