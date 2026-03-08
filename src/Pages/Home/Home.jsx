import React, { useContext, useEffect, useRef, useState } from 'react'
import {Card, CardHeader, CardBody, CardFooter, Avatar, Button, Image, User} from "@heroui/react";
import { Skeleton} from "@heroui/react";
import axios from 'axios'
import { data, Link } from 'react-router-dom';
import { authContext } from '../../context/AuthContextProvider';
import { AiFillLike } from 'react-icons/ai';
import { FaComment, FaFileImage, FaShare } from 'react-icons/fa';
import PostCard from '../../post/PostCard';
import PostLoading from '../../post/PostLoading';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import NotFound from '../../assets/Components/NotFound/NotFound';
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/react";
import imgUrl from "../../assets/react.svg"
import { toast } from 'react-toastify';

export default function Home() {


  const {token} = useContext(authContext)
const queryClient = useQueryClient();

  async function getAllPosts() {
  
      return axios.get("https://route-posts.routemisr.com/posts?limit=50" , {
  headers : {
    token : token
  }
})
   
}

const {isOpen, onOpen, onOpenChange} = useDisclosure();


 const {data , isLoading , isFetching , isError , refetch} = useQuery({
  queryFn :getAllPosts ,
  queryKey : "allPosts",

  gcTime : 1000 * 30
});

const imageRef = useRef(null)
const postContentRef = useRef(null)

console.log("data" , data);
console.log("isLoading" , isLoading);
console.log("isFetching" , isFetching);
console.log("isError" , isError);
const [imageUrlState, setimageUrlState] = useState(null)
function imagePreview () {

const imageValue = imageRef.current.files[0]
console.log(imageValue);
  const imageAsUrl = URL.createObjectURL(imageValue)
console.log(imageAsUrl);
setimageUrlState(imageAsUrl)
}

function clearImage() {
  setimageUrlState(null)
  imageRef.current.value=""
}

function createPost() {
  const postImage = imageRef.current.files[0]
  const postBody = postContentRef.current.value
  const formData = new FormData()
  if( postBody ) {
    formData.append("body" , postBody)
  }
   if( postImage ) {
    formData.append("image" , postImage)
  }

 return axios.post("https://route-posts.routemisr.com/posts", formData ,{
  headers : {
    token : token
  }
})

}

const {isPending ,mutate} = useMutation({
  
  mutationFn : createPost,
  onSuccess : function(data) {
    console.log(data);

    clearImage()
    postContentRef.current.value=""
    onOpenChange(false)
   
    queryClient.invalidateQueries({ queryKey: ["allPosts"] });
    
  
    queryClient.invalidateQueries({ queryKey: ["userPosts"] });
    toast.success("Post Created!");
refetch()
toast.success("post created" , {
  position : "top-center"
})

  },
  onError : function(error){
    console.log(error);
  }
})

if(isLoading) {
  return <PostLoading/>
}

if(isError) {
  return <NotFound/>
}

  return (
  <div className="flex justify-center">
 <div className="flex flex-col items-center justify-center gap-4">

<Button  className="w-1/2 mx-auto block" onPress={onOpen}>what is in your mind</Button>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-col gap-1">create post</ModalHeader>
              <ModalBody>
               <textarea ref={postContentRef} name="" className="p-3 rounded-2xl border" rows={3} id=""></textarea>

               <input onChange={imagePreview} ref={imageRef} type="file"  className="hidden" id="fileInput"/>
<label htmlFor="fileInput" className="bg-gray-300 p-2 rounded-xl flex gap-2 items-center w-fit"><FaFileImage /> upload photo </label>
{ imageUrlState &&<div className="relative">
 


<img   className="w-full" src={imageUrlState} alt="test"/>

<Button onClick={clearImage } className="bg-red-500 absolute text-white top-3 right-3">x</Button>
</div>}
              </ModalBody>
              <ModalFooter>
                <Button color="danger" variant="light" onPress={onClose}>
                  Close
                </Button>
                <Button color="primary"  disabled={isPending} onClick={mutate}>
                  {isPending ? "loading" : " creat post "}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
  

{  data.data.data.posts.map(   (post)=> <PostCard key={post.id} post={post} isHome={true}/> )
}

</div></div>
  );
    
  
}
