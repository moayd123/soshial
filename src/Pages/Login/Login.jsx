import { Eye, Refresh } from "iconsax-reactjs";
import { EyeOff } from "lucide-react";
import React, { useContext, useState } from "react";
import { useForm } from "react-hook-form";
import { data, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { authContext } from "../../context/AuthContextProvider";


 






export default function Login() {



const { setToken } = useContext(authContext);
  const [isPassword, setIsPassword] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [isLoading, setIsLoading] = useState(false); // 👈 loading state
  const navigate = useNavigate();


  function handleShowpassword() {
    setIsPassword(!isPassword);
  }

  const { handleSubmit, register } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function handleLogin(values) {
    try {
      setIsLoading(true);
      setLoginError("");

      const response = await axios.post(
        "https://route-posts.routemisr.com/users/signin",values,
        {
          email: values.email,
          password: values.password,
        }
        
      );
     

      localStorage.setItem("token", response.data.data.token);
      setToken(response.data.data.token);
      navigate("/home");
      

    } catch (error) {
      setLoginError("Incorrect email or password");
    } finally {
      setIsLoading(false); // 👈 يقفل اللودينج
    }
    
  }

  return (
    <div className="min-h-screen flex justify-center items-center">
      <div className="bg-white w-xl p-8 shadow-xl rounded-2xl">
        <h2 className="text-4xl font-bold text-center text-blue-600">
          Welcome Back 👋
        </h2>

        <form onSubmit={handleSubmit(handleLogin)} className="space-y-3">

          {/* Email */}
          <div>
            <label className="text-xl font-semibold">Email</label>
            <input
              {...register("email")}
              type="text"
              className="input"
              placeholder="Enter your email"
            />
          </div>

          {/* Password */}
          <div>
            <label className="text-xl font-semibold">Password</label>
            <div className="relative">
              <input
                {...register("password")}
                type={isPassword ? "password" : "text"}
                className="input"
                placeholder="Enter your password"
              />

              {isPassword ? (
                <Eye
                  className="absolute top-[50%] end-2 translate-y-[-50%] cursor-pointer"
                  onClick={handleShowpassword}
                />
              ) : (
                <EyeOff
                  className="absolute top-[50%] end-2 translate-y-[-50%] cursor-pointer"
                  onClick={handleShowpassword}
                />
              )}
            </div>

            {loginError && (
              <p className="text-red-600 text-sm mt-1">
                {loginError}
              </p>
            )}
          </div>

          {/* Button */}
          <button
            disabled={isLoading}
            className="btn w-full flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <>
                <Refresh size="20" className="animate-spin" />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </button>

          <p className="text-center">
            Don’t have an account?{" "}
            <Link className="text-blue-600 font-bold" to="/register">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
