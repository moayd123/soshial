import React, { useContext, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authContext } from '../../context/AuthContextProvider';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Card, CardBody, User, Button, Input, Divider, Spinner } from "@heroui/react";
import { toast } from 'react-toastify';
import { FaCamera, FaKey } from 'react-icons/fa';
import PostCard from '../../post/PostCard';
import PostLoading from '../../post/PostLoading';

export default function Profile() {
  const { token, setUserPhoto } = useContext(authContext);
  const queryClient = useQueryClient();
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const userData = token ? JSON.parse(atob(token.split(".")[1])) : null;
  const myId = userData?.user;

  // --- Profile Data ---
  const { data: profileInfo, isLoading: isProfileLoading } = useQuery({
    queryKey: ["profileData"],
    queryFn: () => axios.get(`https://route-posts.routemisr.com/users/profile-data`, { headers: { token } }),
  });

  // --- User Posts ---
  const { data: postsData, isLoading: isPostsLoading } = useQuery({
    queryKey: ["userPosts", myId],
    queryFn: () => axios.get(`https://route-posts.routemisr.com/users/${myId}/posts`, { headers: { token } }),
    enabled: !!myId,
  });

  const posts = postsData?.data?.posts || [];
  const user = profileInfo?.data?.user;

  // --- Upload Profile Photo ---
  const uploadPhotoMutation = useMutation({
    mutationFn: (formData) => 
      axios.put("https://route-posts.routemisr.com/users/upload-photo", formData, {
        headers: { token, "Content-Type": "multipart/form-data" }
      }),
    onSuccess: (res) => {
      const newPhoto = res.data.user.photo;
      setUserPhoto(newPhoto); 
      toast.success("Photo updated!");
      
      
      queryClient.invalidateQueries(["profileData"]);
      queryClient.invalidateQueries(["userPosts", myId]);
      queryClient.invalidateQueries(["posts"]);

      navigate("/");
    }
  });

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("photo", file);
    uploadPhotoMutation.mutate(formData);
  };

  // --- Update Password ---
  const [passwords, setPasswords] = useState({ password: "", newPassword: "" });
  const changePasswordMutation = useMutation({
    mutationFn: (data) => axios.patch("https://route-posts.routemisr.com/users/change-password", data, { headers: { token } }),
    onSuccess: () => {
      toast.success("Password updated!");
      setPasswords({ password: "", newPassword: "" });
    }
  });

  // --- Create New Post ---
  const [newPostBody, setNewPostBody] = useState("");
  const [newPostImage, setNewPostImage] = useState(null);

  const createPostMutation = useMutation({
    mutationFn: (formData) => axios.post("https://route-posts.routemisr.com/posts", formData, { headers: { token } }),
    onSuccess: (res) => {
      toast.success("Post uploaded!");
      setNewPostBody("");
      setNewPostImage(null);
      queryClient.invalidateQueries(["userPosts", myId]);
      queryClient.invalidateQueries(["posts"]); 
      navigate("/"); 
    },
    onError: (err) => {
      toast.error("Failed to upload post. Try again.");
      console.error(err);
    }
  });

  const handlePostSubmit = () => {
    if (!newPostBody.trim() && !newPostImage) return toast.error("Post cannot be empty.");
    const formData = new FormData();
    if (newPostBody.trim()) formData.append("body", newPostBody);
    if (newPostImage) formData.append("image", newPostImage);
    createPostMutation.mutate(formData);
  };

  if (isProfileLoading || isPostsLoading) return <PostLoading />;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* User Info */}
      <Card className="shadow-md border-none">
        <CardBody className="py-8 px-6 flex flex-col md:flex-row items-center gap-6">
          <div className="relative">
            <User
              name={user?.name || "User"}
              description={user?.email || "Member"}
              avatarProps={{
                src: user?.photo,
                className: "w-24 h-24 text-large",
                isBordered: true,
                color: "primary"
              }}
            />
            <button 
              onClick={() => fileInputRef.current.click()}
              className="absolute bottom-0 right-0 bg-primary text-white p-2 rounded-full shadow-lg"
            >
              {uploadPhotoMutation.isPending ? <Spinner size="sm" color="white" /> : <FaCamera size={14} />}
            </button>
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} accept="image/*" />
          </div>

          <Divider orientation="vertical" className="hidden md:block h-20" />

          {/* Password Form */}
          <div className="flex-1 w-full space-y-3">
            <h4 className="flex items-center gap-2 font-bold text-gray-700">
              <FaKey className="text-primary" /> Update Password
            </h4>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input 
                size="sm" type="password" label="Current Password" 
                value={passwords.password}
                onChange={(e) => setPasswords({...passwords, password: e.target.value})}
              />
              <Input 
                size="sm" type="password" label="New Password" 
                value={passwords.newPassword}
                onChange={(e) => setPasswords({...passwords, newPassword: e.target.value})}
              />
              <Button color="primary" isLoading={changePasswordMutation.isPending} onClick={() => changePasswordMutation.mutate(passwords)}>
                Update
              </Button>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* New Post Form */}
      <Card className="shadow-md border-none p-4 space-y-2">
        <Input 
          size="sm" placeholder="Write a new post..." 
          value={newPostBody}
          onChange={(e) => setNewPostBody(e.target.value)}
        />
        <Input
          size="sm"
          type="file"
          onChange={(e) => setNewPostImage(e.target.files[0])}
          accept="image/*"
        />
        <Button 
          color="primary" 
          isLoading={createPostMutation.isPending} 
          onClick={handlePostSubmit}
        >
          Post
        </Button>
      </Card>

      {/* User Posts */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-800 px-2">My Posts ({posts.length})</h3>
        {posts.length > 0 ? (
          posts.map(post => <PostCard key={post._id} post={post} isHome={false} />)
        ) : (
          <div className="text-center py-20 bg-white rounded-xl">
            <p className="text-gray-500">You haven't posted anything yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}