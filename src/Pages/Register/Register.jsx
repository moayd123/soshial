import { Eye, Refresh } from "iconsax-reactjs";
import { EyeOff } from "lucide-react";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import axios from "axios";

export default function Register() {
  const [isPassword, setIsPassword] = useState(true);
  const [serverMessage, setServerMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // 👈 loading state

  function handleShowpassword() {
    setIsPassword(!isPassword);
  }

  const {
    handleSubmit,
    register,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      rePassword: "",
      dateOfBirth: "",
      gender: "",
    },
  });

  const password = watch("password");

  function handleFieldChange() {
    if (serverMessage) {
      setServerMessage("");
    }
  }

  async function sendDataToRegister(values) {
    console.log("Sending Data:", values);

    try {
      setIsLoading(true);
      setServerMessage("");

      const response = await axios.post(
        "https://route-posts.routemisr.com/users/signup",
        {
          name: values.name,
          email: values.email,
          password: values.password,
          rePassword: values.rePassword,
          dateOfBirth: values.dateOfBirth,
          gender: values.gender,
        }
      );

      console.log("Success:", response.data);
      setIsSuccess(true);
      setServerMessage("Success 🎉 Account created successfully");
    } catch (error) {
      console.log("Server Message:", error.response?.data);
      setIsSuccess(false);

      if (error.response?.data?.message) {
        setServerMessage(error.response.data.message);
      } else {
        setServerMessage("User already exists ❌");
      }
    } finally {
      setIsLoading(false); // 👈 يقفل اللودينج في كل الحالات
    }
  }

  return (
    <div className="min-h-screen flex justify-center items-center">
      <div className="bg-white w-xl p-8 shadow-xl rounded-2xl">
        <h2 className="text-4xl font-bold text-center text-blue-600">
          Create Account
        </h2>
        <p className="font-semibold text-center text-gray-500">
          Join the community and start sharing 🚀
        </p>

        <form onSubmit={handleSubmit(sendDataToRegister)} className="space-y-3">

          {/* username */}
          <div>
            <label className="text-xl font-semibold">Username</label>
            <input
              {...register("name", { required: "Name is required" })}
              type="text"
              className="input"
              placeholder="Name"
              onChange={handleFieldChange}
            />
            {errors.name && (
              <p className="text-red-500 text-sm">{errors.name.message}</p>
            )}
          </div>

          {/* email */}
          <div>
            <label className="text-xl font-semibold">Email</label>
            <input
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email format",
                },
              })}
              type="text"
              className="input"
              placeholder="Email"
              onChange={handleFieldChange}
            />
            {errors.email && (
              <p className="text-red-500 text-sm">{errors.email.message}</p>
            )}
          </div>

          {/* password */}
          <div>
            <label className="text-xl font-semibold">Password</label>
            <div className="relative">
              <input
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Minimum 6 characters",
                  },
                })}
                type={isPassword ? "password" : "text"}
                className="input"
                placeholder="Password"
                onChange={handleFieldChange}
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
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          {/* confirm password */}
          <div>
            <label className="text-xl font-semibold">Confirm Password</label>
            <input
              {...register("rePassword", {
                required: "Confirm password is required",
                validate: (value) =>
                  value === password || "Passwords do not match",
              })}
              type="password"
              className="input"
              placeholder="Confirm Password"
              onChange={handleFieldChange}
            />
            {errors.rePassword && (
              <p className="text-red-500 text-sm">{errors.rePassword.message}</p>
            )}
          </div>

          {/* birthdate */}
          <div>
            <label className="text-xl font-semibold">Birth Date</label>
            <input
              {...register("dateOfBirth", {
                required: "Birth date is required",
              })}
              type="date"
              className="input"
              onChange={handleFieldChange}
            />
            {errors.dateOfBirth && (
              <p className="text-red-500 text-sm">{errors.dateOfBirth.message}</p>
            )}
          </div>

          {/* gender */}
          <div>
            <h3 className="text-xl font-semibold">Gender</h3>
            <input
              {...register("gender", { required: "Gender is required" })}
              type="radio"
              value="male"
              className="me-1"
              onChange={handleFieldChange}
            />
            <label className="me-3">Male</label>

            <input
              {...register("gender")}
              type="radio"
              value="female"
              className="me-1"
              onChange={handleFieldChange}
            />
            <label>Female</label>

            {errors.gender && (
              <p className="text-red-500 text-sm">{errors.gender.message}</p>
            )}
          </div>

          {/* button */}
          <button
            disabled={isLoading}
            className="btn w-full flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <>
                <Refresh size="20" className="animate-spin" />
                Creating...
              </>
            ) : (
              "Create an account"
            )}
          </button>

          {/* Server message */}
          {serverMessage && (
            <p
              className={`text-center mt-3 font-semibold ${
                isSuccess ? "text-green-600" : "text-red-500"
              }`}
            >
              {serverMessage}
            </p>
          )}

          <p className="text-center">
            Already have an account?{" "}
            <Link className="text-blue-600 font-bold" to="/login">
              Login Now
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
