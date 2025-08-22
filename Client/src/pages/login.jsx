import { useContext, useState } from "react"
import { assets } from "../assets/assets";
import {Eye, EyeOff} from "lucide-react"
import { useNavigate } from "react-router-dom"
import AppContext from "../context/AppContext";
import axios from 'axios';
import { toast } from "react-toastify";


export default function Login() {
    const navigate = useNavigate();

    const {backendUrl, setIsLoggedin, getUserData} = useContext(AppContext);

    const [state, setState] = useState('Sign Up');
    const [showPassword, setShowPassword] = useState(false);
    const [username, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');


    function handleName(event) {
        setName(event.target.value);
    }

    function handleEmail(event) {
        setEmail(event.target.value);
    }

    function handlePassword(event) {
        setPassword(event.target.value);
    }

    async function onSubmitHandler(event) {
        try {
            event.preventDefault();

            axios.defaults.withCredentials = true; // Also send cookies with request

            if(state === 'Sign Up') {
                const {data} = await axios.post(backendUrl + '/register', {username, email, password});
                if(data.success) {
                    setIsLoggedin(true);
                    getUserData();
                    navigate('/');
                }
                else {
                    // alert(data.message);
                    toast.error("try with different username or email");
                }
            }
            else {
                const {data} = await axios.post(backendUrl + '/login', {email, password});
                if(data.success) {
                    setIsLoggedin(true);
                    getUserData();
                    navigate('/');
                }
                else {
                    // alert(data.message);
                    toast.error(data.message);
                }
            }
        }catch(error) {
            toast.error("invalid username or password");
        }
    }

    return (
        <div className="flex items-center justify-center min-h-screen px-6 sm:px-0 bg-gradient-to-br from-blue-200 to-purple-400">
            <img 
                onClick={()=>navigate('/')}
                className="absolute left-5 sm:left-20 top-5 w-28 sm:w-32 cursor-pointer"
                src={assets.logo} alt="" 
            />

            <div className="bg-slate-900 p-10 rounded-lg shadow-lg w-full sm:w-96 text-indigo-300 text-sm" >
                <h2 className="text-3xl font-semibold text-white text-center mb-3">
                    {
                        state === 'Sign Up' ? 'Create Account' : 'Login'
                    }
                </h2>

                <p className="text-center text-sm mb-6">
                    {
                        state === 'Sign Up' ? 'Create your account' : 'Login to your account!'
                    }
                </p>

                <form onSubmit={onSubmitHandler}>
                    {
                        state === 'Sign Up' && (
                            <div className="mb-6 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                                <img src={assets.person_icon} alt="" />
                                <input 
                                    className="bg-transparent outline-none text-white"
                                    type="text" 
                                    placeholder="Full Name" 
                                    required 
                                    onChange={handleName}
                                    value={username}
                                />
                            </div>
                        )
                    }
                    <div className="mb-6 flex items-center gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                        <img src={assets.mail_icon} alt="" />
                        <input 
                            className="bg-transparent outline-none text-white"
                            type="email" 
                            placeholder="Email id" 
                            required 
                            onChange={handleEmail}
                            value={email}
                        />
                    </div>
                    <div className="mb-6 flex items-center justify-between gap-3 w-full px-5 py-2.5 rounded-full bg-[#333A5C]">
                        <img src={assets.lock_icon} alt="" />
                        <input 
                            className="bg-transparent outline-none text-white"
                            type= {showPassword ? "text" : "password"} 
                            placeholder="Password" 
                            required 
                            onChange={handlePassword}
                            value={password}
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

                    {
                        state === 'Login' 
                        ?   <p 
                                className="mb-4 text-right text-indigo-500 cursor-pointer hover:underline"
                                onClick={()=>navigate('/reset-password')}
                                >
                                Forgot password?
                            </p> 
                        : null
                    }

                    

                    <button className="w-full py-2.5 rounded-full bg-gradient-to-r from-indigo-500 to-indigo-900 border border-indigo-800 text-white font-md">
                        {
                            state
                        }
                    </button>
                </form>
                
                {
                    state === 'Sign Up' ? (
                        <p className="text-center text-xs text-gray-400 mt-4">
                            Already have an account? 
                            <span onClick={()=>setState('Login')} className="text-blue-400 cursor-pointer underline">
                                {" "}Login here
                            </span>
                        </p>
                    ) : (
                        <p className="text-center text-xs text-gray-400 mt-4">
                            Don't have an account? 
                            <span onClick={()=>setState('Sign Up')} className="text-blue-400 cursor-pointer underline">
                                {" "}Sign up
                            </span>
                        </p>
                    )
                }
                
            </div>
        </div>
    )
}